const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    // Використовуємо DB_DATABASE або DB_NAME, залежно від вашого .env
    database: process.env.DB_DATABASE || process.env.DB_NAME || 'driving_school_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function executeQuery(sql, params = []) {
    let connection;
    try {
        connection = await pool.getConnection();
        const [results] = await connection.execute(sql, params);
        return results;
    } catch (error) {
        console.error("❌ Помилка SQL:", error.message);
        throw error;
    } finally {
        if (connection) connection.release(); 
    }
}

module.exports = { executeQuery };