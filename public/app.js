let currentUser = null;

const statusDiv = document.getElementById('status-message');
const userInfoDiv = document.getElementById('user-info');
const scheduleList = document.getElementById('schedule-list');
const authForm = document.getElementById('auth-form');
const logoutBtn = document.getElementById('logout-btn');
const loadScheduleBtn = document.getElementById('load-schedule-btn');

const adminPanelDiv = document.getElementById('admin-panel');
const instructorPanelDiv = document.getElementById('instructor-panel');
const clientPanelDiv = document.getElementById('client-panel');

// --------------------------- Панелі та UI --------------------------- //

// Функція для виконання виходу з користувача (повний логаут)
async function handleLogout() {
    await fetch('/api/auth/logout'); 
    updateUI(null);
    scheduleList.innerHTML = '';
    statusDiv.style.color = 'green';
    statusDiv.innerText = 'Ви успішно вийшли з користувача.';
}

// Функція для повернення на основну панель (без логауту)
function handleReturnToPanel() {
    updateUI(currentUser);
    // Для клієнтів/інструкторів, повертаємось до розкладу
    if (currentUser && (currentUser.role === 'Client' || currentUser.role === 'Instructor')) {
        loadSchedule();
    }
}

// *** Хелпер для кнопок навігації в адмінці ***
function adminNavButtons() {
    return `
        <button id="btn-return-admin" class="btn-back">⬅️ Повернутися до панелі Адміна</button>
        <button id="btn-logout-full" class="btn-back">🚪 Вийти з користувача</button>
        <hr>
    `;
}

// *** Хелпер для кнопок навігації у Клієнті/Інструкторі ***
function userNavButtons() {
    return `
        <button id="btn-return-user" class="btn-back">⬅️ Повернутися до розкладу</button>
        <button id="btn-logout-full" class="btn-back">🚪 Вийти з користувача</button>
        <hr>
    `;
}


function renderAdminPanel() {
    adminPanelDiv.innerHTML = `
        <h3>⚙️ Панель Адміністратора (CRUD)</h3>
        <button id="btn-create-instructor">1. Додати Інструктора (Користувач)</button>
        <button id="btn-create-vehicle">2. Додати Автомобіль (Ресурс)</button>
        <button id="btn-assign-vehicle">3. Прив'язати/Редагувати Авто</button>
        <button id="btn-create-slot">4. Створити Слот</button>
        <button id="btn-users">5. Керування Користувачами</button>
        <button id="btn-view-vehicles">6. Переглянути Автопарк</button> <hr>
        <div id="admin-details"></div>
    `;
    adminPanelDiv.style.display = 'block';

    document.getElementById('btn-create-instructor').addEventListener('click', showCreateInstructorOnlyForm);
    document.getElementById('btn-create-vehicle').addEventListener('click', showCreateVehicleForm);
    document.getElementById('btn-assign-vehicle').addEventListener('click', showAssignVehicleForm);
    document.getElementById('btn-create-slot').addEventListener('click', showScheduleCreationForm);
    document.getElementById('btn-users').addEventListener('click', loadAllUsers);
    document.getElementById('btn-view-vehicles').addEventListener('click', loadVehicles); // ОБРОБНИК
}

function renderInstructorPanel() {
    instructorPanelDiv.innerHTML = `
        <h3>📝 Панель Інструктора</h3>
        <button id="btn-pending-bookings">Переглянути Мої Очікуючі Бронювання</button>
        <button id="btn-logout-instructor" class="btn-back">🚪 Вийти з користувача</button>
        <hr>
        <div id="instructor-details"></div>
    `;
    instructorPanelDiv.style.display = 'block';

    document.getElementById('btn-pending-bookings').addEventListener('click', loadPendingBookings);
    document.getElementById('btn-logout-instructor').addEventListener('click', handleLogout);
}

function renderClientPanel() {
    clientPanelDiv.innerHTML = `
        <h3>👤 Панель Клієнта</h3>
        <button id="btn-client-bookings">Огляд Моїх Бронювань</button>
        <button id="btn-logout-client" class="btn-back">🚪 Вийти з користувача</button>
        <hr>
        <div id="client-details"></div>
    `;
    clientPanelDiv.style.display = 'block';

    document.getElementById('btn-client-bookings').addEventListener('click', loadClientBookings);
    document.getElementById('btn-logout-client').addEventListener('click', handleLogout);
}

function updateUI(user) {
    currentUser = user;
    [adminPanelDiv, instructorPanelDiv, clientPanelDiv].forEach(div => {
        div.innerHTML = '';
        div.style.display = 'none';
    });

    if (user) {
        userInfoDiv.innerText = `Авторизовано: ${user.username} (${user.role})`;
        statusDiv.innerText = '';
        authForm.style.display = 'none';
        logoutBtn.style.display = 'inline-block';

        if (user.role === 'Admin') renderAdminPanel();
        else if (user.role === 'Instructor') renderInstructorPanel();
        else if (user.role === 'Client') renderClientPanel();
    } else {
        userInfoDiv.innerText = 'Неавторизовано.';
        authForm.style.display = 'block';
        logoutBtn.style.display = 'none';
    }
}

// --------------------------- АВТЕНТИФІКАЦІЯ ---------------------------

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const action = e.submitter.dataset.action;
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const roleSelect = document.getElementById('role');
    const role = roleSelect ? roleSelect.value : 'Client';
    const url = `/api/auth/${action}`;
    const data = { username, password };
    if (action === 'register') data.role = role;

    try {
        const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        const result = await response.json();

        if (response.ok) {
            statusDiv.style.color = 'green';
            statusDiv.innerText = result.message;
            if (action === 'login') {
                updateUI(result.user);
                loadSchedule();
            }
        } else {
            statusDiv.style.color = 'red';
            statusDiv.innerText = `Помилка: ${result.message}`;
        }
    } catch {
        statusDiv.style.color = 'red';
        statusDiv.innerText = 'Помилка підключення до сервера.';
    }
});

logoutBtn.addEventListener('click', handleLogout);
loadScheduleBtn.addEventListener('click', loadSchedule);

// --------------------------- РОЗКЛАД, БРОНЮВАННЯ (Клієнт/Інструктор/Адмін) ---------------------------

async function loadSchedule() {
    scheduleList.innerHTML = 'Завантаження...';
    try {
        const response = await fetch('/api/bookings/schedule');
        const slots = await response.json();
        if (!response.ok) throw new Error('Помилка завантаження розкладу');
        if (slots.length === 0) { scheduleList.innerHTML = '<p>Немає доступного розкладу.</p>'; return; }

        // Визначаємо, чи користувач є Адміном або Інструктором
        const isAdminOrInstructor = currentUser && (currentUser.role === 'Admin' || currentUser.role === 'Instructor');

        let html = '<ul>';
        slots.forEach(slot => {
            const datetime = new Date(slot.start_time).toLocaleString('uk-UA');
            html += `
                <li>
                    [ID: ${slot.slot_id}] ${datetime} — Інструктор: ${slot.instructor_name} — Авто: ${slot.make} ${slot.license_plate}
                    
                    ${currentUser?.role === 'Client' ? `<button class="book-btn" data-id="${slot.slot_id}">Забронювати</button>` : ''}
                    
                    ${isAdminOrInstructor ? `<button class="delete-slot-btn" data-id="${slot.slot_id}" style="margin-left: 10px; background-color: #ffcccc;">Видалити</button>` : ''} </li>
            `;
        });
        html += '</ul>';
        scheduleList.innerHTML = html;
        
        document.querySelectorAll('.book-btn').forEach(btn => {
            btn.addEventListener('click', () => bookLesson(btn.dataset.id));
        });
        
        // Обробник для кнопки видалення слоту
        if (isAdminOrInstructor) {
            document.querySelectorAll('.delete-slot-btn').forEach(btn => {
                btn.addEventListener('click', () => deleteLesson(btn.dataset.id));
            });
        }

    } catch { scheduleList.innerHTML = '<p style="color:red;">Помилка завантаження розкладу.</p>'; }
}

async function bookLesson(slotId) {
    if (!currentUser || currentUser.role !== 'Client') { statusDiv.style.color = 'red'; statusDiv.innerText = 'Увійдіть як Клієнт.'; return; }
    const response = await fetch('/api/bookings/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slot_id: slotId }) });
    const result = await response.json();

    if (response.ok) {
        statusDiv.style.color = 'green';
        statusDiv.innerText = result.message;
        // ОНОВЛЕННЯ: актуалізуємо обидва списки
        loadSchedule(); 
        loadClientBookings(); 
    } else {
        statusDiv.style.color = 'red';
        statusDiv.innerText = `Помилка: ${result.message}`;
    }
}

// Функція видалення слоту (Адмін/Інструктор)
async function deleteLesson(slotId) {
    if (!confirm(`Ви впевнені, що хочете видалити слот ID:${slotId}? Це неможливо, якщо є активні бронювання.`)) return;
    
    statusDiv.innerText = 'Видалення...';
    
    try {
        const response = await fetch(`/api/admin/schedule/delete/${slotId}`, { 
            method: 'DELETE'
        });
        const result = await response.json();

        if (response.ok) {
            statusDiv.style.color = 'green';
            statusDiv.innerText = result.message;
            // ОНОВЛЕННЯ: актуалізуємо розклад
            loadSchedule(); 
        } else {
            statusDiv.style.color = 'red';
            statusDiv.innerText = `Помилка: ${result.message}`;
        }
    } catch {
        statusDiv.style.color = 'red';
        statusDiv.innerText = 'Помилка мережі або сервера при видаленні.';
    }
}

async function loadClientBookings() {
    const clientDetails = document.getElementById('client-details');
    clientDetails.innerHTML = userNavButtons() + `
        <h4>Мої Бронювання:</h4>
        <p>Завантаження...</p>
    `;

    document.getElementById('btn-return-user').addEventListener('click', handleReturnToPanel);
    document.getElementById('btn-logout-full').addEventListener('click', handleLogout);

    try {
        const response = await fetch('/api/bookings/my_bookings');
        if (!response.ok) throw new Error('Помилка завантаження');

        const bookings = await response.json();
        
        let content;
        if (bookings.length === 0) { 
            content = '<p>Немає бронювань.</p>'; 
        } else {
            let html = '<ul>';
            bookings.forEach(b => {
                const datetime = new Date(b.start_time).toLocaleString('uk-UA');
                html += `
                    <li>
                        [ID: ${b.booking_id}] ${datetime} — Статус: ${b.status}
                        ${(b.status === 'Pending' || b.status === 'Confirmed') ? `<button class="cancel-btn" data-id="${b.booking_id}">Скасувати</button>` : ''}
                    </li>
                `;
            });
            html += '</ul>';
            content = html;
        }

        clientDetails.querySelector('p').remove(); 
        clientDetails.querySelector('h4').insertAdjacentHTML('afterend', content);

        // Потрібно повторно прив'язати обробник для кнопки "Скасувати", оскільки DOM оновився
        document.querySelectorAll('.cancel-btn').forEach(btn => {
            btn.addEventListener('click', () => cancelBooking(btn.dataset.id));
        });
    } catch (error) { 
        clientDetails.innerHTML += `<p style="color:red;">${error.message}</p>`; 
    }
}

async function cancelBooking(id) {
    if (!confirm('Скасувати бронювання?')) return;
    const response = await fetch(`/api/bookings/cancel/${id}`, { method: 'PUT' });
    const result = await response.json();

    if (response.ok) {
        statusDiv.style.color = 'green';
        statusDiv.innerText = result.message;
        // ОНОВЛЕННЯ: актуалізуємо обидва списки
        loadClientBookings();
        loadSchedule();
    } else {
        statusDiv.style.color = 'red';
        statusDiv.innerText = result.message;
    }
}

// --------------------------- АДМІН ФУНКЦІОНАЛ (CRUD) ---------------------------

// *** 1. Створити лише Інструктора ***
async function showCreateInstructorOnlyForm() {
    const adminDetails = document.getElementById('admin-details');
    adminDetails.innerHTML = adminNavButtons() + `
        <h4>Додати Нового Інструктора</h4>
        <form id="instructor-only-form">
            <label>Ім'я користувача (логін):</label>
            <input type="text" name="username" required><br>
            <label>Пароль:</label>
            <input type="password" name="password" required><br>
            
            <button type="submit">Створити Інструктора</button>
        </form>
        <div id="instructor-status"></div>
    `;

    document.getElementById('btn-return-admin').addEventListener('click', handleReturnToPanel);
    document.getElementById('btn-logout-full').addEventListener('click', handleLogout);

    document.getElementById('instructor-only-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        const statusField = document.getElementById('instructor-status');
        statusField.innerText = 'Відправка...';

        try {
            const res = await fetch('/api/admin/instructors/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
            const result = await res.json();
            
            statusField.style.color = res.ok ? 'green' : 'red';
            statusField.innerText = res.ok ? (result.message || 'Інструктора успішно додано!') : (result.message || 'Помилка при створенні інструктора.');
        } catch {
            statusField.style.color = 'red';
            statusField.innerText = 'Помилка мережі або сервера.';
        }
    });
}

// *** 2. Створити лише Автомобіль ***
async function showCreateVehicleForm() {
    const adminDetails = document.getElementById('admin-details');
    adminDetails.innerHTML = adminNavButtons() + `
        <h4>Додати Новий Автомобіль</h4>
        <form id="vehicle-form">
            <label>Марка Авто:</label>
            <input type="text" name="make" required><br>
            <label>Номерний знак:</label>
            <input type="text" name="license_plate" required><br>
            
            <button type="submit">Створити Автомобіль</button>
        </form>
        <div id="vehicle-status"></div>
    `;
    document.getElementById('btn-return-admin').addEventListener('click', handleReturnToPanel);
    document.getElementById('btn-logout-full').addEventListener('click', handleLogout);

    document.getElementById('vehicle-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        const statusField = document.getElementById('vehicle-status');
        statusField.innerText = 'Відправка...';

        try {
            const res = await fetch('/api/admin/vehicles/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
            const result = await res.json();
            
            statusField.style.color = res.ok ? 'green' : 'red';
            statusField.innerText = res.ok ? (result.message || 'Автомобіль успішно додано!') : (result.message || 'Помилка при створенні автомобіля.');
        } catch {
            statusDiv.style.color = 'red';
            statusDiv.innerText = 'Помилка мережі або сервера.';
        }
    });
}

// *** 3. Прив'язати/Редагувати Авто Інструктора ***
async function showAssignVehicleForm() {
    const adminDetails = document.getElementById('admin-details');
    adminDetails.innerHTML = 'Завантаження даних...';

    const [instrRes, vehRes] = await Promise.all([
        fetch('/api/admin/instructors'),
        fetch('/api/admin/vehicles')
    ]);

    const instructors = instrRes.ok ? await instrRes.json() : [];
    const vehicles = vehRes.ok ? await vehRes.json() : [];

    adminDetails.innerHTML = adminNavButtons() + `
        <h4>Прив'язати/Відв'язати Автомобіль до Інструктора</h4>
        <form id="assign-form">
            <label>Інструктор:</label>
            <select name="instructor_id" required>
                ${instructors.map(i => `<option value="${i.id}">[ID: ${i.id}] ${i.username} (Авто: ${i.vehicle_id || 'Немає'})</option>`).join('')}
            </select><br>
            
            <label>Автомобіль (для прив'язки):</label>
            <select name="vehicle_id" required>
                <option value="">-- Відв'язати авто --</option>
                ${vehicles.map(v => `<option value="${v.id}">[${v.license_plate}] ${v.make}</option>`).join('')}
            </select><br>
            
            <button type="submit">Прив'язати/Оновити Авто</button>
        </form>
        <div id="assign-status"></div>
    `;
    document.getElementById('btn-return-admin').addEventListener('click', handleReturnToPanel);
    document.getElementById('btn-logout-full').addEventListener('click', handleLogout);

    document.getElementById('assign-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const { instructor_id, vehicle_id } = Object.fromEntries(formData);
        const statusField = document.getElementById('assign-status');
        statusField.innerText = 'Відправка...';

        try {
            const res = await fetch(`/api/admin/instructors/${instructor_id}/assign_vehicle`, { 
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ vehicle_id: vehicle_id || null })
            });
            const result = await res.json();
            
            statusField.style.color = res.ok ? 'green' : 'red';
            statusField.innerText = res.ok ? (result.message || 'Прив\'язка успішно оновлена!') : (result.message || 'Помилка при прив\'язці.');
        } catch {
            statusField.style.color = 'red';
            statusField.innerText = 'Помилка мережі або сервера.';
        }
    });
}

// *** 6. Перегляд Автопарку (ФІНАЛЬНО ВИПРАВЛЕНО) ***
async function loadVehicles() {
    const adminDetails = document.getElementById('admin-details');
    adminDetails.innerHTML = adminNavButtons() + `
        <h4>🚗 Автопарк:</h4>
        <p>... Завантаження даних про авто...</p>
    `;
    document.getElementById('btn-return-admin').addEventListener('click', handleReturnToPanel);
    document.getElementById('btn-logout-full').addEventListener('click', handleLogout);

    try {
        const response = await fetch('/api/admin/vehicles');
        if (!response.ok) throw new Error('Помилка завантаження автопарку');
        
        const vehicles = await response.json();
        
        let html;
        if (vehicles.length === 0) {
            html = '<p>Автомобілі не знайдені.</p>';
        } else {
            html = `
                <table border="1" cellspacing="0" cellpadding="5">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Марка</th>
                            <th>Номер</th>
                            <th>Статус</th>
                            <th>ID Інструктора</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${vehicles.map(v => `
                            <tr>
                                <td>${v.id}</td>
                                <td>${v.make}</td>
                                <td>**${v.license_plate}**</td>
                                <td>${v.status}</td>
                                <td>${v.instructor_id || 'Не призначено'}</td>
                            </tr>`).join('')}
                    </tbody>
                </table>
            `;
        }
        
        adminDetails.querySelector('p').remove(); 
        adminDetails.querySelector('h4').insertAdjacentHTML('afterend', html);
        
    } catch (error) {
        adminDetails.innerHTML += `<p style="color:red;">Помилка: ${error.message}</p>`;
    }
}

async function showScheduleCreationForm() {
    const adminDetails = document.getElementById('admin-details');
    adminDetails.innerHTML = adminNavButtons() + `
        <h4>Створити новий слот</h4>
        <p>Завантаження форми...</p>
    `;
    document.getElementById('btn-return-admin').addEventListener('click', handleReturnToPanel);
    document.getElementById('btn-logout-full').addEventListener('click', handleLogout);

    const [instrRes, vehRes] = await Promise.all([
        fetch('/api/admin/instructors'),
        fetch('/api/admin/vehicles')
    ]);

    const instructors = instrRes.ok ? await instrRes.json() : [];
    const vehicles = vehRes.ok ? await vehRes.json() : [];

    let formHTML = `
        <form id="slot-form">
            <label>Інструктор:</label>
            <select name="instructor_id" required>
                ${instructors.map(i => `<option value="${i.id}">${i.username}</option>`).join('')}
            </select><br>
            <label>Автомобіль:</label>
            <select name="vehicle_id" required>
                ${vehicles.map(v => `<option value="${v.id}">${v.make} ${v.license_plate}</option>`).join('')}
            </select><br>
            <label>Дата й час початку:</label>
            <input type="datetime-local" name="start_time" required><br>
            <label>Тривалість (хв):</label>
            <input type="number" name="duration" value="60" required><br>
            <button type="submit">Створити слот</button>
        </form>
        <div id="slot-status"></div>
    `;

    adminDetails.querySelector('p').remove(); 
    adminDetails.querySelector('h4').insertAdjacentHTML('afterend', formHTML);


    document.getElementById('slot-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        const statusField = document.getElementById('slot-status');
        statusField.innerText = 'Відправка...';

        try {
            const res = await fetch('/api/admin/schedule/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            
            statusField.style.color = res.ok ? 'green' : 'red';
            statusField.innerText = res.ok ? (result.message || 'Слот створено') : (result.message || 'Помилка при створенні слоту.');
            
            // ОНОВЛЕННЯ: актуалізуємо розклад
            if (res.ok) loadSchedule(); 

        } catch {
            statusField.style.color = 'red';
            statusField.innerText = 'Помилка мережі або сервера.';
        }
    });
}

async function loadAllUsers() {
    const adminDetails = document.getElementById('admin-details');
    adminDetails.innerHTML = adminNavButtons() + `
        <h4>Користувачі:</h4>
        <p>Завантаження користувачів...</p>
    `;
    document.getElementById('btn-return-admin').addEventListener('click', handleReturnToPanel);
    document.getElementById('btn-logout-full').addEventListener('click', handleLogout);

    try {
        const response = await fetch('/api/admin/users');
        if (!response.ok) throw new Error('Помилка при завантаженні користувачів');

        const users = await response.json();
        if (users.length === 0) {
            adminDetails.innerHTML += '<p>Користувачів не знайдено.</p>';
            return;
        }

        let html = `
            <table border="1" cellspacing="0" cellpadding="5">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Username</th>
                        <th>Role</th>
                    </tr>
                </thead>
                <tbody>
                    ${users.map(u => `
                        <tr>
                            <td>${u.id}</td>
                            <td>${u.username}</td>
                            <td>${u.role}</td>
                        </tr>`).join('')}
                </tbody>
            </table>
        `;
        adminDetails.querySelector('p').remove(); 
        adminDetails.querySelector('h4').insertAdjacentHTML('afterend', html);

    } catch {
        adminDetails.innerHTML = '<p style="color:red;">Помилка завантаження користувачів.</p>';
    }
}

// --------------------------- Заглушка для Інструктора ---------------------------
async function loadPendingBookings() {
    const instructorDetails = document.getElementById('instructor-details');
    instructorDetails.innerHTML = userNavButtons() + `
        <h4>Очікуючі Бронювання:</h4>
        <p>Завантаження...</p>
    `;
    document.getElementById('btn-return-user').addEventListener('click', handleReturnToPanel);
    document.getElementById('btn-logout-full').addEventListener('click', handleLogout);

    try {
        const response = await fetch('/api/bookings/instructor/pending'); 
        if (!response.ok) {
            const errorResult = await response.json();
            throw new Error(errorResult.message || 'Помилка завантаження очікуючих бронювань (перевірте бекенд)');
        }

        const bookings = await response.json();
        
        let content;
        if (bookings.length === 0) { 
            content = '<p>Немає очікуючих бронювань.</p>'; 
        } else {
            let html = '<ul>';
            bookings.forEach(b => {
                const datetime = new Date(b.start_time).toLocaleString('uk-UA');
                html += `
                    <li>
                        [ID бронювання: ${b.booking_id}] ${datetime} | Клієнт: ${b.client_name}
                        <br>
                        Авто: ${b.make} ${b.license_plate}
                        <button class="decline-booking-btn" data-id="${b.booking_id}" style="margin-left: 10px; background-color: #ffcccc;">Відхилити</button> 
                    </li>
                `;
            });
            html += '</ul>';
            content = html;
        }

        instructorDetails.querySelector('p').remove(); 
        instructorDetails.querySelector('h4').insertAdjacentHTML('afterend', content);

        // Обробник для нової кнопки відхилення
        document.querySelectorAll('.decline-booking-btn').forEach(btn => {
            btn.addEventListener('click', () => declinePendingBooking(btn.dataset.id));
        });

    } catch (error) { 
        instructorDetails.innerHTML += `<p style="color:red;">${error.message}</p>`; 
    }
}

// НОВА ФУНКЦІЯ: Відхилення очікуючого бронювання Інструктором
async function declinePendingBooking(bookingId) {
    if (!confirm(`Ви впевнені, що хочете відхилити бронювання ID:${bookingId}?`)) return;
    
    statusDiv.innerText = 'Відхилення...';
    statusDiv.style.color = 'black'; 
    
    try {
        const response = await fetch(`/api/bookings/instructor/decline/${bookingId}`, { 
            method: 'PUT'
        });
        const result = await response.json();

        if (response.ok) {
            statusDiv.style.color = 'green';
            statusDiv.innerText = result.message;
            // ГАРАНТІЯ ОНОВЛЕННЯ СПИСКУ ОЧІКУЮЧИХ:
            loadPendingBookings(); 
            // ГАРАНТІЯ ОНОВЛЕННЯ РОЗКЛАДУ:
            loadSchedule(); 
        } else {
            statusDiv.style.color = 'red';
            statusDiv.innerText = `Помилка: ${result.message} - ${result.details || ''}`;
        }
    } catch (error) {
        statusDiv.style.color = 'red';
        statusDiv.innerText = `Помилка мережі або сервера при відхиленні: ${error.message}`;
    }
}

// --------------------------- Завантаження сторінки ---------------------------
document.addEventListener('DOMContentLoaded', () => {
    fetch('/api/auth/current')
        .then(res => res.ok ? res.json() : null)
        .then(user => {
            updateUI(user);
            if (user) loadSchedule();
        })
        .catch(() => updateUI(null));
});