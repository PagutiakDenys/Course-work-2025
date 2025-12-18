const { executeQuery } = require('./db');

// --------------------------- Розклад --------------------------- //
async function viewSchedule() {
    const sql = `
SELECT s.id AS slot_id, s.start_time, s.end_time, s.is_available,
u.username AS instructor_name, v.make, v.model, v.license_plate
FROM ScheduleSlots s
JOIN Users u ON s.instructor_id = u.id
JOIN Vehicles v ON s.vehicle_id = v.id
WHERE s.is_available = TRUE
ORDER BY s.start_time`;
    return await executeQuery(sql);
}

// --------------------------- Бронювання для клієнта --------------------------- //
async function bookLesson(clientId, slotId) {
    // Перевірка доступності слоту
    const slot = await executeQuery(
        "SELECT * FROM ScheduleSlots WHERE id = ? AND is_available = TRUE",
        [slotId]
    );
    if (!slot.length) throw new Error("Слот недоступний");

    // Створення бронювання
    const insertBooking = `
INSERT INTO Bookings (slot_id, client_id, status)
VALUES (?, ?, 'Pending')`;
    const result = await executeQuery(insertBooking, [slotId, clientId]);

    // Позначимо слот як недоступний
    await executeQuery(
        "UPDATE ScheduleSlots SET is_available = FALSE WHERE id = ?",
        [slotId]
    );

    return result.insertId;
}

// --------------------------- Отримати бронювання клієнта --------------------------- //
async function getClientBookings(clientId) {
    const sql = `
SELECT b.id AS booking_id, s.start_time, s.end_time, b.status,
u.username AS instructor_name, v.make, v.model, v.license_plate
FROM Bookings b
JOIN ScheduleSlots s ON b.slot_id = s.id
JOIN Users u ON s.instructor_id = u.id
JOIN Vehicles v ON s.vehicle_id = v.id
WHERE b.client_id = ?
ORDER BY s.start_time`;
    return await executeQuery(sql, [clientId]);
}

// --------------------------- Скасування бронювання клієнтом --------------------------- //
async function cancelBooking(bookingId, clientId) {
    // Перевірка, що бронювання належить клієнту і ще не скасоване
    const booking = await executeQuery(
        "SELECT * FROM Bookings WHERE id = ? AND client_id = ? AND status != 'Canceled'",
        [bookingId, clientId]
    );
    if (!booking.length) return false;

    // Оновлення статусу бронювання
    await executeQuery("UPDATE Bookings SET status = 'Canceled' WHERE id = ?", [bookingId]);

    // Зробити слот доступним
    await executeQuery("UPDATE ScheduleSlots SET is_available = TRUE WHERE id = ?", [booking[0].slot_id]);

    return true;
}

// --------------------------- Очікуючі бронювання інструктора --------------------------- //
async function getInstructorPendingBookings(instructorId) {
    const sql = `
SELECT b.id AS booking_id, s.start_time, s.end_time, b.status,
u.username AS client_name, v.make, v.model, v.license_plate
FROM Bookings b
JOIN ScheduleSlots s ON b.slot_id = s.id
JOIN Users u ON b.client_id = u.id
JOIN Vehicles v ON s.vehicle_id = v.id
WHERE s.instructor_id = ? AND b.status = 'Pending'
ORDER BY s.start_time`;
    return await executeQuery(sql, [instructorId]);
}

// --------------------------- Видалення очікуючого бронювання інструктором ---------------------------
async function deletePendingBooking(bookingId, instructorId) {
    // 1. Перевіряємо, чи існує бронювання, чи воно 'Pending' та чи належить воно слоту цього інструктора.
    const booking = await executeQuery(
        `SELECT b.slot_id 
         FROM Bookings b
         JOIN ScheduleSlots s ON b.slot_id = s.id
         WHERE b.id = ? AND s.instructor_id = ? AND b.status = 'Pending'`,
        [bookingId, instructorId]
    );

    if (booking.length === 0) {
        throw new Error("Бронювання не знайдено, не 'Pending' або не належить цьому інструктору.");
    }
    
    const slotId = booking[0].slot_id;

    // 2. Оновлюємо статус бронювання на 'Declined'
    await executeQuery("UPDATE Bookings SET status = 'Declined' WHERE id = ?", [bookingId]);

    // 3. Робимо слот знову доступним
    await executeQuery("UPDATE ScheduleSlots SET is_available = TRUE WHERE id = ?", [slotId]);

    return true;
}

module.exports = {
    viewSchedule,
    bookLesson,
    cancelBooking,
    getClientBookings,
    getInstructorPendingBookings,
    deletePendingBooking
};