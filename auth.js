// auth.js
const { executeQuery } = require('./db');
const bcrypt = require('bcrypt');
const saltRounds = 10; 

async function hashPassword(password) {
    return await bcrypt.hash(password, saltRounds);
}

async function registerUser(username, password, role) {
    if (!['Admin', 'Instructor', 'Client'].includes(role)) {
        throw new Error("Недійсна роль користувача.");
    }
    const password_hash = await hashPassword(password);
    const sql = "INSERT INTO Users (username, password_hash, role) VALUES (?, ?, ?)";
    const result = await executeQuery(sql, [username, password_hash, role]);
    return result.insertId;
}

async function loginUser(username, password) {
    const users = await executeQuery('SELECT * FROM Users WHERE username = ?', [username]);

    if (users.length === 0) {
        return null;
    }
    const user = users[0];
    const match = await bcrypt.compare(password, user.password_hash);

    if (match) {
        return { id: user.id, username: user.username, role: user.role };
    } else {
        return null;
    }
}

module.exports = {
    hashPassword,
    registerUser,
    loginUser
};