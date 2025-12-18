// routes/bookingRoutes.js
const express = require('express');
const router = express.Router();

const {
    isAuthenticated,
    isClient,
    isInstructor
} = require('../middleware/authMiddleware');

const {
    viewSchedule,
    bookLesson,
    cancelBooking,
    getClientBookings,
    getInstructorPendingBookings,
    deletePendingBooking
} = require('../schedule');


// -------------------- РОЗКЛАД --------------------

router.get('/schedule', async (req, res) => {
    try {
        const schedule = await viewSchedule();
        res.status(200).send(schedule);
    } catch (error) {
        console.error('Schedule Load Error:', error);
        res.status(500).send({ message: 'Помилка завантаження розкладу.' });
    }
});


// -------------------- БРОНЮВАННЯ (КЛІЄНТ) --------------------

router.post('/book', isClient, async (req, res) => {
    const { slot_id } = req.body;
    const clientId = req.session.user.id;

    try {
        const bookingId = await bookLesson(clientId, slot_id);
        res.status(201).send({
            message: `Бронювання успішно створено. ID: ${bookingId}`
        });
    } catch (error) {
        console.error('Booking Error:', error);
        res.status(400).send({
            message: 'Помилка бронювання.',
            details: error.message
        });
    }
});

router.get('/my_bookings', isClient, async (req, res) => {
    try {
        const bookings = await getClientBookings(req.session.user.id);
        res.status(200).send(bookings);
    } catch (error) {
        console.error('My Bookings Error:', error);
        res.status(500).send({
            message: 'Помилка отримання бронювань.'
        });
    }
});

router.put('/cancel/:id', isClient, async (req, res) => {
    const bookingId = parseInt(req.params.id);
    const clientId = req.session.user.id;

    try {
        const success = await cancelBooking(bookingId, clientId);

        if (success) {
            return res.status(200).send({
                message: `Запис ID:${bookingId} скасовано.`
            });
        }

        res.status(403).send({
            message: 'Неможливо скасувати. Перевірте статус або права власності.'
        });

    } catch (error) {
        console.error('Cancellation Error:', error);
        res.status(500).send({
            message: 'Помилка скасування (збій сервера).'
        });
    }
});


// -------------------- ІНСТРУКТОР --------------------

router.get('/instructor/pending', isInstructor, async (req, res) => {
    try {
        const bookings = await getInstructorPendingBookings(req.session.user.id);
        res.status(200).send(bookings);
    } catch (error) {
        console.error('Pending Bookings Error:', error);
        res.status(500).send({
            message: 'Помилка отримання очікуючих бронювань.'
        });
    }
});

router.put('/instructor/decline/:id', isInstructor, async (req, res) => {
    const bookingId = parseInt(req.params.id);
    const instructorId = req.session.user.id;

    try {
        await deletePendingBooking(bookingId, instructorId);
        res.status(200).send({
            message: `Бронювання ID:${bookingId} успішно відхилено.`
        });
    } catch (error) {
        console.error('Decline Booking Error:', error);
        res.status(400).send({
            message: 'Помилка відхилення бронювання.',
            details: error.message
        });
    }
});

module.exports = router;