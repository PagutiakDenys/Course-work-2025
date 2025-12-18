// routes/adminRoutes.js
const express = require('express');
const router = express.Router(); 

const { isAdmin } = require('../middleware/authMiddleware'); 
const { 
    getVehicles, 
    getInstructors, 
    createSlot, 
    getAllUsers,
    createInstructor,         
    createVehicle,            
    assignVehicleToInstructor,
    deleteSlot 
} = require('../admin'); 


// --------------------------- Хелпер для обробки помилок ---------------------------
const handleRouteError = (res, error, defaultMessage) => {
    // 1062 - типовий код помилки MySQL для DUPLICATE ENTRY
    if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).send({ message: 'Схожий запис вже існує (дублікат ключа, перевірте номерний знак або логін).' });
    }
    
    console.error(`Route Error (${defaultMessage}):`, error);
    res.status(error.status || 500).send({ message: error.message || defaultMessage });
};


// --------------------------- CRUD МАРШРУТИ ---------------------------

// 1. Створення Інструктора
router.post('/instructors/create', isAdmin, async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).send({ message: "Логін і пароль є обов'язковими." });
        }
        const newInstructor = await createInstructor({ username, password });
        res.status(201).send({ message: `Інструктора ${newInstructor.username} успішно додано.`, user: newInstructor });
    } catch (error) {
        handleRouteError(res, error, 'Помилка при створенні інструктора.');
    }
});

// 2. Створення Автомобіля
router.post('/vehicles/create', isAdmin, async (req, res) => {
    try {
        const { make, model, license_plate } = req.body;
        const newVehicle = await createVehicle({ make, model, license_plate });
        res.status(201).send({ message: `Автомобіль ${newVehicle.license_plate} успішно додано.`, vehicle: newVehicle });
    } catch (error) {
        handleRouteError(res, error, 'Помилка при створенні автомобіля.');
    }
});

// 3. Прив'язка/Редагування Авто
router.put('/instructors/:id/assign_vehicle', isAdmin, async (req, res) => {
    try {
        const instructorId = parseInt(req.params.id);
        const { vehicle_id } = req.body;
        if (isNaN(instructorId)) return res.status(400).send({ message: 'Неправильний ID інструктора.' });

        await assignVehicleToInstructor(instructorId, vehicle_id);
        res.status(200).send({ message: 'Прив\'язка автомобіля оновлена.' });
    } catch (error) {
        handleRouteError(res, error, 'Помилка оновлення прив\'язки.');
    }
});


// 4. Створення Слоту
router.post('/schedule/create', isAdmin, async (req, res) => {
    try {
        const { instructor_id, vehicle_id, start_time, duration } = req.body;
        if (!instructor_id || !vehicle_id || !start_time || !duration) {
            return res.status(400).send({ message: 'Заповніть всі поля.' });
        }
        const newSlot = await createSlot({ instructor_id, vehicle_id, start_time, duration });
        res.status(200).send({ message: 'Слот створено', slot: newSlot });
    } catch (error) {
        handleRouteError(res, error, 'Помилка створення слоту.');
    }
});

// 5. Видалення Слоту
router.delete('/schedule/delete/:id', isAdmin, async (req, res) => {
    const slotId = parseInt(req.params.id);
    if (isNaN(slotId)) {
        return res.status(400).send({ message: 'Неправильний ID слоту.' });
    }
    
    try {
        await deleteSlot(slotId);
        res.status(200).send({ message: `Слот ID:${slotId} успішно видалено.` });
    } catch (error) {
        // Обробка спеціальних помилок
        if (error.status === 409 || error.status === 404) {
            return res.status(error.status).send({ message: error.message });
        }
        handleRouteError(res, error, 'Помилка видалення слоту.');
    }
});


// 6. Отримання даних про автомобілі
router.get('/vehicles', isAdmin, async (req, res) => {
    try {
        const vehicles = await getVehicles();
        res.status(200).send(vehicles);
    } catch (error) {
        handleRouteError(res, error, 'Помилка завантаження автомобілів.');
    }
});

// 7. Отримання даних про інструкторів
router.get('/instructors', isAdmin, async (req, res) => {
    try {
        const instructors = await getInstructors();
        res.status(200).send(instructors);
    } catch (error) {
        handleRouteError(res, error, 'Помилка завантаження інструкторів.');
    }
});

// 8. Отримання всіх користувачів
router.get('/users', isAdmin, async (req, res) => {
    try {
        const users = await getAllUsers();
        res.status(200).send(users);
    } catch (error) {
        handleRouteError(res, error, 'Помилка завантаження користувачів.');
    }
});


module.exports = router;