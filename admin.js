// admin.js
const { executeQuery } = require('./db');
const bcrypt = require('bcryptjs'); 

// Хелпер для створення помилки з HTTP-статусом
const createError = (message, status = 500) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

// --------------------------- 1. Створення Інструктора ---------------------------
async function createInstructor({ username, password }) {
    if (!username || !password) {
        throw createError("Логін і пароль є обов'язковими.", 400);
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const sql = `
INSERT INTO Users (username, password, role)
VALUES (?, ?, 'Instructor')`;
    
    const result = await executeQuery(sql, [username, hashedPassword]);
    
    return { id: result.insertId, username, role: 'Instructor' };
}


// --------------------------- 2. Створення Автомобіля ---------------------------
async function createVehicle({ make, license_plate, model = '' }) {
    if (!make || !license_plate) {
        throw createError("Марка та номерний знак є обов'язковими.", 400);
    }
    
    const sql = `
INSERT INTO Vehicles (make, model, license_plate)
VALUES (?, ?, ?)`;
    
    const result = await executeQuery(sql, [make, model, license_plate]);
    
    return { id: result.insertId, make, model, license_plate };
}


// --------------------------- 3. Прив'язка/Відв'язка Авто ---------------------------
async function assignVehicleToInstructor(instructorId, vehicleId) {
    const updateVehicleId = vehicleId || null; 

    const sql = `
UPDATE Users SET vehicle_id = ? 
WHERE id = ? AND role = 'Instructor'`;
    
    const result = await executeQuery(sql, [updateVehicleId, instructorId]);
    
    if (result.affectedRows === 0) {
        throw createError("Інструктора з таким ID не знайдено.", 404);
    }

    return { instructorId, vehicleId: updateVehicleId };
}

// --------------------------- 4. Створення Слоту ---------------------------
async function createSlot({ instructor_id, vehicle_id, start_time, duration }) {
    const durationMinutes = parseInt(duration);

    const checkSql = `
SELECT * FROM ScheduleSlots
WHERE instructor_id = ? AND
(start_time < DATE_ADD(?, INTERVAL ? MINUTE) AND
 end_time > ?)`;
    const conflicts = await executeQuery(checkSql, [instructor_id, start_time, durationMinutes, start_time]);
    if (conflicts.length > 0) throw createError('Інструктор зайнятий у цей час', 409);

    const insertSql = `
INSERT INTO ScheduleSlots (instructor_id, vehicle_id, start_time, end_time, is_available)
VALUES (?, ?, ?, DATE_ADD(?, INTERVAL ? MINUTE), TRUE)`;
    
    await executeQuery(insertSql, [instructor_id, vehicle_id, start_time, start_time, durationMinutes]);

    const [newSlot] = await executeQuery("SELECT * FROM ScheduleSlots ORDER BY id DESC LIMIT 1");
    return newSlot;
}

// --------------------------- 5. Видалення Слоту ---------------------------
async function deleteSlot(slotId) {
    if (!slotId) {
        throw createError("ID слоту є обов'язковим.", 400);
    }
    
    // Перевірка, чи є активні бронювання для цього слоту
    const bookings = await executeQuery(
        "SELECT id FROM Bookings WHERE slot_id = ? AND status != 'Canceled'", 
        [slotId]
    );
    
    if (bookings.length > 0) {
        throw createError("Неможливо видалити слот: є активні бронювання!", 409);
    }

    // Видалення слоту
    const sql = `DELETE FROM ScheduleSlots WHERE id = ?`;
    const result = await executeQuery(sql, [slotId]);

    if (result.affectedRows === 0) {
        throw createError("Слот з таким ID не знайдено.", 404);
    }
    
    return true;
}

// --------------------------- Отримання даних ---------------------------
async function getVehicles() {
    const sql = "SELECT id, make, model, license_plate, status, instructor_id FROM Vehicles";
    return await executeQuery(sql);
}

async function getInstructors() {
    const sql = "SELECT id, username, vehicle_id FROM Users WHERE role = 'Instructor'";
    return await executeQuery(sql);
}

async function getAllUsers() {
    const sql = "SELECT id, username, role, vehicle_id FROM Users";
    return await executeQuery(sql);
}


module.exports = {
    createInstructor,
    createVehicle,
    assignVehicleToInstructor,
    getVehicles,
    getInstructors,
    getAllUsers,
    createSlot,
    deleteSlot
};