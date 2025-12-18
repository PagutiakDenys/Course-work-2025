const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { executeQuery } = require('../db');
const { isAuthenticated } = require('../middleware/authMiddleware');

// ------------------- Реєстрація ------------------- //
router.post('/register', async (req, res) => {
    try {
        const { username, password, role } = req.body;
        if (!username || !password || !role) return res.status(400).send({ message: 'Заповніть всі поля' });

        // ЗМІНЕНО: Users -> users (відповідно до дампу)
        const exists = await executeQuery("SELECT * FROM users WHERE username = ?", [username]);
        if (exists.length) return res.status(400).send({ message: 'Користувач вже існує' });

        const password_hash = await bcrypt.hash(password, 10);
        // ЗМІНЕНО: Users -> users
        const result = await executeQuery(
            "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)",
            [username, password_hash, role]
        );

        res.status(201).send({ message: 'Користувач створений', userId: result.insertId });
    } catch (error) {
        console.error("Register Error:", error);
        res.status(500).send({ message: 'Помилка реєстрації' });
    }
});

// ------------------- Вхід ------------------- //
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        // ЗМІНЕНО: Users -> users
        const users = await executeQuery("SELECT * FROM users WHERE username = ?", [username]);
        if (!users.length) return res.status(400).send({ message: 'Неправильний логін або пароль' });

        const user = users[0];
        // Тут все вірно: user.password_hash збігається з дампом
        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) return res.status(400).send({ message: 'Неправильний логін або пароль' });

        req.session.user = { id: user.id, username: user.username, role: user.role };
        res.status(200).send({ message: 'Успішний вхід', user: req.session.user });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).send({ message: 'Помилка входу' });
    }
});

// ------------------- Вихід ------------------- //
router.get('/logout', isAuthenticated, (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).send({ message: 'Помилка виходу' });
        res.clearCookie('connect.sid');
        res.status(200).send({ message: 'Вихід успішний' });
    });
});

// ------------------- Поточний користувач ------------------- //
router.get('/current', (req, res) => {
    res.status(200).send(req.session.user || null);
});

module.exports = router;