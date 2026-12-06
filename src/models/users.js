import db from './db.js';

const createUser = async (name, email, passwordHash) => {
    const default_role = 'user';

    const query = `
        INSERT INTO users (name, email, password_hash, role_id)
        VALUES ($1, $2, $3,
            (SELECT role_id FROM roles WHERE role_name = $4))
        RETURNING user_id
    `;

    const queryParams = [name, email, passwordHash, default_role];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create user');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new user with ID:', result.rows[0].user_id);
    }

    return result.rows[0].user_id;
};

// Find a user by email
const getUserByEmail = async (email) => {
    const query = `
        SELECT u.user_id, u.name, u.email,
               u.password_hash, u.role_id, r.role_name
        FROM users u
        JOIN roles r ON u.role_id = r.role_id
        WHERE u.email = $1
    `;

    const result = await db.query(query, [email]);

    return result.rows[0] || null;
};

// Get all registered users with their roles
const getAllUsers = async () => {
    const query = `
        SELECT u.user_id, u.name, u.email, r.role_name
        FROM users u
        JOIN roles r ON u.role_id = r.role_id
        ORDER BY u.name ASC
    `;

    const result = await db.query(query);
    return result.rows;
};

export {
    createUser,
    getUserByEmail,
    getAllUsers
};