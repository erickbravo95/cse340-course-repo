// Check if the user is authenticated
const requireAuth = (req, res, next) => {
    if (!req.session.user) {
        req.flash('error', 'You must log in first.');
        return res.redirect('/login');
    }

    next();
};

// Check if the user has the required role
const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.session.user) {
            req.flash('error', 'You must log in first.');
            return res.redirect('/login');
        }

        if (!allowedRoles.includes(req.session.user.role_name)) {
            req.flash('error', 'You do not have permission to access this page.');
            return res.redirect('/dashboard');

        }

        next();
    };
};

export { requireAuth, requireRole };