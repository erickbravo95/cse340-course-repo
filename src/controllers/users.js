import bcrypt from 'bcrypt';
import {
    createUser,
    getUserByEmail,
    getAllUsers
} from '../models/users.js';
import { body, validationResult } from 'express-validator';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { getVolunteerProjects } from '../models/volunteers.js';
// User registration validation
const userRegistrationValidation = [
    body('name')
        .isString()
        .bail()
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters.'),

    body('email')
        .isString()
        .bail()
        .trim()
        .isEmail()
        .withMessage('Please enter a valid email address.')
        .isLength({ max: 100 })
        .withMessage('Email must not exceed 100 characters.'),

    body('password')
        .isString()
        .bail()
        .isLength({ min: 7 })
        .withMessage('Password must be at least 7 characters long.')
        .custom(value => Buffer.byteLength(value, 'utf8') <= 72)
        .withMessage('Password must not exceed 72 bytes.')
];

// Display the registration form
const showUserRegistrationForm = (req, res) => {
    res.render('register', { title: 'Register' });
};

// Process user registration
const processUserRegistrationForm = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });

        return res.redirect('/register');
    }
    
    const { name, email, password } = req.body;

    try {
        // Hash the password before storing it
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create the user in the database
        const userId = await createUser(name, email, passwordHash);

        // Redirect after successful registration
        req.flash('success', 'Registration successful! Please log in.');
        res.redirect('/');

    } catch (error) {
        console.error('Error code:', error.code);
        console.error('Error constraint:', error.constraint);
        console.error('Error message:', error.message);

        if (error.code === '23505') {
            req.flash('error', 'This email is already registered.');
            return res.redirect('/register');
        }

        req.flash('error', 'An error occurred during registration. Please try again.');
        res.redirect('/register');
    }
};

// Display the login form
const showLoginForm = (req, res) => {
    res.render('login', { title: 'Login' });
};

// Process user login
const processLoginForm = async (req, res) => {
    const { email, password } = req.body;

    try {
        if (typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, 'utf8') > 72) {
            req.flash('error', 'Invalid email or password.');
            return res.redirect('/login');
        }

        const user = await getUserByEmail(email.trim());

        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            req.flash('error', 'Invalid email or password.');
            return res.redirect('/login');
        }

        // Regenerate the session after authentication
        await new Promise((resolve, reject) => {
            req.session.regenerate(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        // Store user information in the session
        req.session.user = {
            user_id: user.user_id,
            name: user.name,
            email: user.email,
            role_name: user.role_name
        };

        req.flash('success', `Welcome, ${user.name}!`);
        return res.redirect('/dashboard');

    } catch (error) {
        console.error('Error logging in:', error);
        req.flash('error', 'An error occurred during login.');
        return res.redirect('/login');
    }
};

// Process user logout
const processLogout = (req, res) => {
    req.session.destroy(error => {
        if (error) {
            console.error('Error logging out:', error);
            return res.redirect('/');
        }

        res.clearCookie('connect.sid');
        return res.redirect('/login');
    });
};

// Middleware to protect routes that require login
const requireLogin = requireAuth;

// Display the user dashboard
const showDashboard = async (req, res, next) => {
    try {
        const user = req.session.user;

        const volunteerProjects = await getVolunteerProjects(
            user.user_id
        );

        res.render('dashboard', {
            title: 'Dashboard',
            name: user.name,
            email: user.email,
            volunteerProjects
        });
    } catch (error) {
        next(error);
    }
};

// Display all registered users
const showUsersPage = async (req, res) => {
    const users = await getAllUsers();

    res.render('users', {
        title: 'Registered Users',
        users
    });
};

export {
    showUserRegistrationForm,
    processUserRegistrationForm,
    userRegistrationValidation,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    showDashboard,
    requireRole,
    showUsersPage
};