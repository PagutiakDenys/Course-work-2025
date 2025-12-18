const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session'); 
const path = require('path');
require('dotenv').config(); 

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware ---
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET || 'SuperSecretKeyForDrivingSchoolApp123',
    resave: false,
    saveUninitialized: false,   // важливо
    cookie: { 
        maxAge: 24 * 60 * 60 * 1000, // 24 години
        httpOnly: true,
        sameSite: 'lax'
    }
}));

// --- Маршрути ---
const authRoutes = require('./routes/authRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const adminRoutes = require('./routes/adminRoutes'); 

app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);

// --- Статичні файли ---
app.use(express.static(path.join(__dirname, 'public')));

// --- Головна сторінка ---
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// --- Запуск сервера ---
app.listen(PORT, () => {
    console.log(`🎉 Онлайн-сервіс запущено! http://localhost:${PORT}`);
});
