// ===== ОСНОВНЫЕ ПЕРЕМЕННЫЕ =====
let currentUser = null;
let currentAccessLevel = null;
let map = null;

// ===== ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 SafeKid Bracelet инициализирован');
    initializeApp();
    setupEventListeners();
    initializeMap();
    setupNavigation();
});

// ===== ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ =====
function initializeApp() {
    console.log('🔧 Инициализация приложения...');
    
    // Проверяем сохраненного пользователя
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            console.log('👤 Пользователь найден:', currentUser.email);
            updateAuthUI();
            generateUserQRCode();
        } catch (error) {
            console.error('❌ Ошибка загрузки пользователя:', error);
            localStorage.removeItem('currentUser');
        }
    } else {
        console.log('👤 Пользователь не авторизован');
        generateDefaultQRCode();
    }
}

// ===== НАВИГАЦИЯ =====
function setupNavigation() {
    console.log('🧭 Настройка навигации...');
    
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            console.log('📱 Переход на:', targetId);
            
            // Обновляем активную ссылку
            navLinks.forEach(nl => nl.classList.remove('active'));
            this.classList.add('active');
            
            // Показываем/скрываем секции
            showSection(targetId);
            
            // Прокручиваем к секции
            scrollToSection(targetId);
        });
    });
}

function showSection(sectionId) {
    // Скрываем все основные секции
    const sections = ['home', 'buy'];
    sections.forEach(id => {
        const section = document.getElementById(id);
        const footer = document.querySelector('.main-footer');
        
        if (section) {
            if (id === sectionId) {
                section.classList.remove('hidden');
                if (footer) footer.classList.remove('hidden');
            } else {
                section.classList.add('hidden');
            }
        }
    });
}

function scrollToSection(sectionId) {
    if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
}

// ===== НАСТРОЙКА ОБРАБОТЧИКОВ СОБЫТИЙ =====
function setupEventListeners() {
    console.log('🎯 Настройка обработчиков событий...');
    
    // Авторизация
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
        loginBtn.addEventListener('click', openAuthModal);
    }
    
    const closeAuthModal = document.getElementById('closeAuthModal');
    if (closeAuthModal) {
        closeAuthModal.addEventListener('click', closeAuthModal);
    }
    
    // Формы
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    // Вкладки авторизации
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            switchAuthTab(this.dataset.tab);
        });
    });
    
    // Кнопки доступа для служб
    document.querySelectorAll('.service-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            openInfoModal(this.dataset.access);
        });
    });
    
    // Закрытие модальных окон
    const closeInfoModal = document.getElementById('closeInfoModal');
    if (closeInfoModal) {
        closeInfoModal.addEventListener('click', closeInfoModal);
    }
    
    // Закрытие по клику вне модального окна
    const authModal = document.getElementById('authModal');
    if (authModal) {
        authModal.addEventListener('click', function(e) {
            if (e.target === this) closeAuthModal();
        });
    }
    
    const infoModal = document.getElementById('infoModal');
    if (infoModal) {
        infoModal.addEventListener('click', function(e) {
            if (e.target === this) closeInfoModal();
        });
    }
    
    // Кнопки покупки
    document.querySelectorAll('.buy-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            handleBuy(this.dataset.plan);
        });
    });
    
    console.log('✅ Все обработчики настроены');
}

// ===== КАРТА =====
function initializeMap() {
    console.log('🗺️ Инициализация карты...');
    
    try {
        // Центр Новосибирска
        const novosibirskCenter = [54.9833, 82.8964];
        
        // Инициализация карты
        map = L.map('emergencyMap').setView(novosibirskCenter, 12);
        
        // Добавляем слой карты
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 18
        }).addTo(map);
        
        // Данные для больниц Новосибирска
        const hospitals = [
            { coords: [54.9783, 82.8982], name: 'Городская клиническая больница №1', type: 'hospital' },
            { coords: [54.9912, 82.9156], name: 'Детская городская клиническая больница №3', type: 'hospital' },
            { coords: [54.9618, 82.9514], name: 'Новосибирская областная больница', type: 'hospital' },
            { coords: [55.0087, 82.9375], name: 'НИИ травматологии и ортопедии', type: 'hospital' },
            { coords: [54.9854, 82.9078], name: 'Городская больница скорой помощи', type: 'hospital' }
        ];
        
        // Полицейские участки
        const policeStations = [
            { coords: [54.9854, 82.8821], name: 'Управление МВД по Новосибирску', type: 'police' },
            { coords: [54.9723, 82.9245], name: 'Отдел полиции Советского района', type: 'police' },
            { coords: [55.0021, 82.8912], name: 'Отдел полиции Центрального района', type: 'police' },
            { coords: [54.9589, 82.9773], name: 'Отдел полиции Первомайского района', type: 'police' }
        ];
        
        // Аптеки
        const pharmacies = [
            { coords: [54.9812, 82.9012], name: 'Аптека №36 круглосуточная', type: 'pharmacy' },
            { coords: [54.9898, 82.9087], name: 'Аптека "Здоровье"', type: 'pharmacy' },
            { coords: [54.9745, 82.8891], name: 'Аптека "Фармакор"', type: 'pharmacy' }
        ];
        
        // Функция для создания иконок
        function createIcon(color) {
            return L.divIcon({
                className: 'custom-marker',
                html: `<div style="
                    background-color: ${color}; 
                    width: 16px; 
                    height: 16px; 
                    border-radius: 50%; 
                    border: 3px solid white; 
                    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
                "></div>`,
                iconSize: [22, 22],
                iconAnchor: [11, 11]
            });
        }
        
        // Добавляем маркеры
        hospitals.forEach(hospital => {
            L.marker(hospital.coords, { 
                icon: createIcon('#dc2626')
            })
            .addTo(map)
            .bindPopup(`
                <div style="padding: 8px; min-width: 200px;">
                    <strong>🏥 ${hospital.name}</strong><br>
                    <small style="color: #666;">Больница</small><br>
                    <button onclick="openInfoModal('medical')" style="
                        margin-top: 8px;
                        padding: 6px 12px;
                        background: #dc2626;
                        color: white;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                        font-size: 12px;
                    ">Медицинский доступ</button>
                </div>
            `);
        });
        
        policeStations.forEach(station => {
            L.marker(station.coords, { 
                icon: createIcon('#1e40af')
            })
            .addTo(map)
            .bindPopup(`
                <div style="padding: 8px; min-width: 200px;">
                    <strong>👮 ${station.name}</strong><br>
                    <small style="color: #666;">Полицейский участок</small><br>
                    <button onclick="openInfoModal('police')" style="
                        margin-top: 8px;
                        padding: 6px 12px;
                        background: #1e40af;
                        color: white;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                        font-size: 12px;
                    ">Полицейский доступ</button>
                </div>
            `);
        });
        
        pharmacies.forEach(pharmacy => {
            L.marker(pharmacy.coords, { 
                icon: createIcon('#059669')
            })
            .addTo(map)
            .bindPopup(`
                <div style="padding: 8px; min-width: 200px;">
                    <strong>💊 ${pharmacy.name}</strong><br>
                    <small style="color: #666;">Аптека</small>
                </div>
            `);
        });
        
        console.log('✅ Карта успешно загружена');
        
    } catch (error) {
        console.error('❌ Ошибка инициализации карты:', error);
        const mapContainer = document.getElementById('emergencyMap');
        if (mapContainer) {
            mapContainer.innerHTML = `
                <div style="display: flex; align-items: center; justify-content: center; height: 100%; background: #f8f9fa; color: #666;">
                    <div style="text-align: center;">
                        <div style="font-size: 3rem;">🗺️</div>
                        <p>Карта временно недоступна</p>
                        <small>Используйте кнопки доступа ниже</small>
                    </div>
                </div>
            `;
        }
    }
}

// ===== ГЕНЕРАЦИЯ QR-КОДОВ =====
function generateDefaultQRCode() {
    console.log('🔳 Генерация демо QR-кода...');
    
    const qrContainer = document.getElementById('mainQrCode');
    if (!qrContainer) {
        console.error('❌ Контейнер QR-кода не найден');
        return;
    }
    
    // Очищаем контейнер
    qrContainer.innerHTML = '';
    
    // Создаем canvas для QR-кода
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    canvas.style.borderRadius = '12px';
    canvas.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
    
    const ctx = canvas.getContext('2d');
    
    // Рисуем фон
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(0, 0, 256, 256);
    
    // Рисуем узор QR-кода (упрощенный)
    ctx.fillStyle = 'white';
    
    // Угловые маркеры
    ctx.fillRect(20, 20, 60, 60);
    ctx.fillRect(176, 20, 60, 60);
    ctx.fillRect(20, 176, 60, 60);
    
    // Вырезы в маркерах
    ctx.clearRect(35, 35, 30, 30);
    ctx.clearRect(191, 35, 30, 30);
    ctx.clearRect(35, 191, 30, 30);
    
    // Случайные точки для имитации QR-кода
    for (let i = 0; i < 200; i++) {
        const x = Math.floor(Math.random() * 200) + 28;
        const y = Math.floor(Math.random() * 200) + 28;
        const size = Math.random() > 0.7 ? 3 : 2;
        
        if ((x < 80 && y < 80) || (x > 156 && y < 80) || (x < 80 && y > 156)) {
            continue; // Пропускаем зоны маркеров
        }
        
        ctx.fillRect(x, y, size, size);
    }
    
    qrContainer.appendChild(canvas);
    
    // Добавляем текст
    const text = document.createElement('div');
    text.style.textAlign = 'center';
    text.style.marginTop = '1rem';
    text.style.color = 'white';
    text.innerHTML = `
        <div style="font-size: 1.5rem; font-weight: bold; margin-bottom: 0.5rem;">SK</div>
        <div>SafeKid Bracelet</div>
        <small style="opacity: 0.8;">Зарегистрируйтесь для персонального кода</small>
    `;
    
    qrContainer.appendChild(text);
}

function generateUserQRCode() {
    if (!currentUser) {
        console.error('❌ Нет пользователя для генерации QR-кода');
        return;
    }
    
    console.log('🔳 Генерация персонального QR-кода для:', currentUser.email);
    
    const qrContainer = document.getElementById('mainQrCode');
    if (!qrContainer) {
        console.error('❌ Контейнер QR-кода не найден');
        return;
    }
    
    // Очищаем контейнер
    qrContainer.innerHTML = '';
    
    // Создаем уникальные данные для пользователя
    const userData = {
        type: 'safekid_user',
        userId: currentUser.id,
        userHash: generateUserHash(currentUser.id),
        timestamp: new Date().toISOString(),
        accessLevels: ['public', 'medical', 'police']
    };
    
    const dataString = JSON.stringify(userData);
    
    // Создаем canvas для QR-кода
    const canvas = document.createElement('canvas');
    const size = 256;
    canvas.width = size;
    canvas.height = size;
    canvas.style.borderRadius = '12px';
    canvas.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
    
    const ctx = canvas.getContext('2d');
    
    // Генерируем QR-код на основе хэша данных
    const dataHash = simpleHash(dataString);
    drawQRCode(ctx, dataHash, size);
    
    qrContainer.appendChild(canvas);
    
    console.log('✅ Персональный QR-код сгенерирован');
}

function simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
}

function drawQRCode(ctx, hash, size) {
    // Очищаем canvas
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, size, size);
    
    // Устанавливаем цвет
    ctx.fillStyle = '#2563eb';
    
    const moduleSize = 8;
    const modules = 25; // 25x25 модулей
    const offset = (size - modules * moduleSize) / 2;
    
    // Угловые маркеры
    drawFinderPattern(ctx, offset, offset, moduleSize);
    drawFinderPattern(ctx, offset + (modules - 7) * moduleSize, offset, moduleSize);
    drawFinderPattern(ctx, offset, offset + (modules - 7) * moduleSize, moduleSize);
    
    // Заполняем данные на основе хэша
    let hashIndex = 0;
    for (let y = 0; y < modules; y++) {
        for (let x = 0; x < modules; x++) {
            // Пропускаем угловые маркеры
            if ((x < 8 && y < 8) || (x > modules - 9 && y < 8) || (x < 8 && y > modules - 9)) {
                continue;
            }
            
            // Используем хэш для определения, закрашивать ли модуль
            if (hashIndex >= hash.length) hashIndex = 0;
            const shouldFill = parseInt(hash[hashIndex], 16) > 7;
            hashIndex++;
            
            if (shouldFill) {
                ctx.fillRect(
                    offset + x * moduleSize,
                    offset + y * moduleSize,
                    moduleSize,
                    moduleSize
                );
            }
        }
    }
}

function drawFinderPattern(ctx, x, y, moduleSize) {
    ctx.fillStyle = '#2563eb';
    
    // Внешний квадрат 7x7
    for (let i = 0; i < 7; i++) {
        for (let j = 0; j < 7; j++) {
            ctx.fillRect(x + i * moduleSize, y + j * moduleSize, moduleSize, moduleSize);
        }
    }
    
    // Внутренний вырез 3x3
    ctx.fillStyle = 'white';
    for (let i = 2; i < 5; i++) {
        for (let j = 2; j < 5; j++) {
            ctx.fillRect(x + i * moduleSize, y + j * moduleSize, moduleSize, moduleSize);
        }
    }
}

function generateUserHash(userId) {
    return btoa(userId + '_safekid_' + Date.now()).substring(0, 16).replace(/[^a-zA-Z0-9]/g, '');
}

// ===== СКАЧИВАНИЕ И ПЕЧАТЬ QR-КОДА =====
function downloadQRCode() {
    if (!currentUser) {
        showNotification('Пожалуйста, войдите в систему для скачивания QR-кода', 'error');
        openAuthModal();
        return;
    }
    
    const canvas = document.querySelector('#mainQrCode canvas');
    if (!canvas) {
        showNotification('QR-код не сгенерирован', 'error');
        return;
    }
    
    try {
        const link = document.createElement('a');
        link.download = `safekid-qr-${currentUser.id}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        showNotification('QR-код успешно скачан');
    } catch (error) {
        console.error('❌ Ошибка скачивания QR-кода:', error);
        showNotification('Ошибка при скачивании QR-кода', 'error');
    }
}

function printQRCode() {
    if (!currentUser) {
        showNotification('Пожалуйста, войдите в систему для печати QR-кода', 'error');
        openAuthModal();
        return;
    }
    
    const canvas = document.querySelector('#mainQrCode canvas');
    if (!canvas) {
        showNotification('QR-код не сгенерирован', 'error');
        return;
    }
    
    try {
        const printWindow = window.open('', '_blank');
        const qrImage = canvas.toDataURL('image/png');
        
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Печать QR-кода SafeKid</title>
                <style>
                    body { 
                        font-family: Arial, sans-serif; 
                        text-align: center; 
                        padding: 40px 20px;
                        background: white;
                    }
                    .print-container {
                        max-width: 500px;
                        margin: 0 auto;
                    }
                    .print-info { 
                        margin: 30px 0; 
                        text-align: left;
                        padding: 20px;
                        background: #f8f9fa;
                        border-radius: 12px;
                    }
                    .qr-image { 
                        max-width: 300px; 
                        height: auto;
                        border: 2px solid #e9ecef;
                        border-radius: 12px;
                        padding: 20px;
                        background: white;
                    }
                    h1 { color: #2563eb; margin-bottom: 20px; }
                    .footer { 
                        margin-top: 30px; 
                        color: #666; 
                        font-size: 14px;
                        border-top: 1px solid #ddd;
                        padding-top: 20px;
                    }
                </style>
            </head>
            <body>
                <div class="print-container">
                    <h1>🔒 SafeKid Bracelet</h1>
                    <img src="${qrImage}" alt="QR Code" class="qr-image">
                    <div class="print-info">
                        <p><strong>Владелец:</strong> ${currentUser.name}</p>
                        <p><strong>Телефон:</strong> ${currentUser.phone || 'Не указан'}</p>
                        <p><strong>Дата генерации:</strong> ${new Date().toLocaleDateString('ru-RU')}</p>
                        <p><strong>ID браслета:</strong> SK-${currentUser.id.substring(0, 8)}</p>
                        <hr style="margin: 15px 0; opacity: 0.3;">
                        <p><small><strong>Инструкция:</strong> Разместите этот QR-код в доступном месте на браслете. В экстренной ситуации его можно отсканировать для получения информации о ребенке.</small></p>
                    </div>
                    <div class="footer">
                        <p>SafeKid Bracelet System</p>
                        <p>Телефон поддержки: 8-800-123-45-67</p>
                    </div>
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(() => window.close(), 1000);
                    }
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    } catch (error) {
        console.error('❌ Ошибка печати:', error);
        showNotification('Ошибка при печати QR-кода', 'error');
    }
}

// ===== АВТОРИЗАЦИЯ =====
function openAuthModal() {
    console.log('🔑 Открытие модального окна авторизации');
    const modal = document.getElementById('authModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeAuthModal() {
    console.log('🔒 Закрытие модального окна авторизации');
    const modal = document.getElementById('authModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        
        // Очищаем формы
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        if (loginForm) loginForm.reset();
        if (registerForm) registerForm.reset();
    }
}

function switchAuthTab(tabName) {
    console.log('📑 Переключение на вкладку:', tabName);
    
    // Убираем активный класс со всех вкладок и форм
    document.querySelectorAll('.auth-tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
    
    // Активируем выбранную вкладку и форму
    const activeTab = document.querySelector(`.auth-tab[data-tab="${tabName}"]`);
    const activeForm = document.getElementById(`${tabName}Form`);
    
    if (activeTab) activeTab.classList.add('active');
    if (activeForm) activeForm.classList.add('active');
}

function handleLogin(e) {
    e.preventDefault();
    console.log('🔐 Обработка входа...');
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe')?.checked || false;
    
    if (!email || !password) {
        showNotification('Пожалуйста, заполните все поля', 'error');
        return;
    }
    
    // Имитация проверки пользователя
    const users = JSON.parse(localStorage.getItem('safekid_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
        showNotification('Неверный email или пароль', 'error');
        return;
    }
    
    currentUser = user;
    
    // Сохраняем сессию
    if (rememberMe) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        console.log('💾 Пользователь сохранен в localStorage');
    } else {
        sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
        console.log('💾 Пользователь сохранен в sessionStorage');
    }
    
    updateAuthUI();
    generateUserQRCode();
    closeAuthModal();
    showNotification(`Добро пожаловать, ${currentUser.name}!`);
}

function handleRegister(e) {
    e.preventDefault();
    console.log('📝 Обработка регистрации...');
    
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const phone = document.getElementById('regPhone').value;
    
    if (!name || !email || !password || !phone) {
        showNotification('Пожалуйста, заполните все поля', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('Пароль должен содержать не менее 6 символов', 'error');
        return;
    }
    
    // Проверяем email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Пожалуйста, введите корректный email', 'error');
        return;
    }
    
    // Сохраняем пользователя
    const users = JSON.parse(localStorage.getItem('safekid_users') || '[]');
    
    // Проверяем, нет ли уже пользователя с таким email
    if (users.find(u => u.email === email)) {
        showNotification('Пользователь с таким email уже существует', 'error');
        return;
    }
    
    const newUser = {
        id: Date.now().toString(),
        name: name,
        email: email,
        password: password,
        phone: phone,
        registrationDate: new Date().toISOString(),
        childInfo: {
            name: '',
            age: '',
            medicalInfo: '',
            allergies: ''
        }
    };
    
    users.push(newUser);
    localStorage.setItem('safekid_users', JSON.stringify(users));
    console.log('✅ Новый пользователь зарегистрирован:', email);
    
    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    updateAuthUI();
    generateUserQRCode();
    closeAuthModal();
    showNotification('Регистрация прошла успешно! Индивидуальный QR-код сгенерирован.');
}

function updateAuthUI() {
    const authSection = document.getElementById('authSection');
    if (!authSection) return;
    
    if (currentUser) {
        authSection.innerHTML = `
            <div class="user-menu" style="display: flex; align-items: center; gap: 1rem;">
                <span style="color: var(--dark); font-weight: 500;">👋 Привет, ${currentUser.name}</span>
                <button class="auth-btn logout-btn" onclick="logout()" style="padding: 8px 16px; font-size: 14px;">
                    Выйти
                </button>
            </div>
        `;
        console.log('👤 Интерфейс обновлен для авторизованного пользователя');
    } else {
        authSection.innerHTML = `<button class="auth-btn" id="loginBtn">Вход для родителей</button>`;
        
        // Перепривязываем событие
        const newLoginBtn = document.getElementById('loginBtn');
        if (newLoginBtn) {
            newLoginBtn.addEventListener('click', openAuthModal);
        }
        console.log('👤 Интерфейс обновлен для гостя');
    }
}

function logout() {
    console.log('🚪 Выход из системы...');
    currentUser = null;
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('currentUser');
    updateAuthUI();
    generateDefaultQRCode();
    showNotification('Вы вышли из системы');
}

// ===== ИНФОРМАЦИОННОЕ МОДАЛЬНОЕ ОКНО =====
function openInfoModal(accessLevel) {
    console.log('📋 Открытие информации с уровнем доступа:', accessLevel);
    
    currentAccessLevel = accessLevel;
    const modal = document.getElementById('infoModal');
    const title = document.getElementById('infoModalTitle');
    
    if (!modal || !title) {
        console.error('❌ Модальное окно не найдено');
        return;
    }
    
    // Скрываем все секции информации
    document.querySelectorAll('.info-section').forEach(section => {
        section.classList.add('hidden');
    });
    
    // Заполняем информацию в зависимости от уровня доступа
    const infoSection = document.getElementById(`${accessLevel}Info`);
    if (infoSection) {
        infoSection.classList.remove('hidden');
        
        if (currentUser) {
            fillUserInfo(infoSection, accessLevel);
        } else {
            fillDemoInfo(infoSection, accessLevel);
        }
    }
    
    // Устанавливаем заголовок
    const titles = {
        'public': '👶 Общедоступная информация',
        'medical': '🏥 Медицинская информация',
        'police': '👮 Конфиденциальная информация'
    };
    title.textContent = titles[accessLevel] || 'Информация о ребенке';
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Логируем доступ
    console.log('📊 Доступ к информации:', {
        level: accessLevel,
        user: currentUser?.email || 'anonymous',
        timestamp: new Date().toISOString()
    });
}

function closeInfoModal() {
    console.log('❌ Закрытие информационного окна');
    const modal = document.getElementById('infoModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
    currentAccessLevel = null;
}

function fillUserInfo(section, accessLevel) {
    const childInfo = currentUser.childInfo || {};
    
    if (accessLevel === 'public') {
        section.innerHTML = `
            <div class="child-info">
                <div class="child-avatar">👶</div>
                <div class="child-details">
                    <h3>${childInfo.name || 'Имя не указано'}</h3>
                    <p>${childInfo.age || 'Возраст не указан'}</p>
                </div>
            </div>
            <div class="contact-info">
                <h4>Контактные данные родителей:</h4>
                <p><strong>Родитель:</strong> ${currentUser.name}</p>
                <p><strong>Телефон:</strong> ${currentUser.phone}</p>
                <p><strong>Email:</strong> ${currentUser.email}</p>
            </div>
        `;
    } else if (accessLevel === 'medical') {
        section.innerHTML = `
            <div class="medical-alert">
                <div class="alert-icon">⚠️</div>
                <div class="alert-content">
                    <h4>Важная медицинская информация</h4>
                    <p>${childInfo.allergies || 'Аллергии не указаны'}</p>
                </div>
            </div>
            <div class="medical-details">
                <h4>Медицинские данные:</h4>
                <ul style="list-style: none; padding: 0;">
                    <li style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                        <strong>Медицинская информация:</strong> ${childInfo.medicalInfo || 'Не указана'}
                    </li>
                    <li style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                        <strong>Аллергии:</strong> ${childInfo.allergies || 'Не указаны'}
                    </li>
                    <li style="padding: 8px 0;">
                        <strong>Экстренные контакты:</strong> ${currentUser.name} - ${currentUser.phone}
                    </li>
                </ul>
            </div>
        `;
    } else if (accessLevel === 'police') {
        section.innerHTML = `
            <div class="police-alert">
                <div class="alert-icon">🔒</div>
                <div class="alert-content">
                    <h4>Конфиденциальная информация</h4>
                    <p>Доступно только уполномоченным сотрудникам полиции</p>
                </div>
            </div>
            <div class="police-details">
                <h4>Полная информация:</h4>
                <div class="info-grid">
                    <div class="info-item">
                        <label>Ребенок:</label>
                        <span>${childInfo.name || 'Не указано'}, ${childInfo.age || 'Не указан'}</span>
                    </div>
                    <div class="info-item">
                        <label>Родитель:</label>
                        <span>${currentUser.name}</span>
                    </div>
                    <div class="info-item">
                        <label>Контакты:</label>
                        <span>${currentUser.phone}, ${currentUser.email}</span>
                    </div>
                    <div class="info-item">
                        <label>ID браслета:</label>
                        <span>SK-${currentUser.id.substring(0, 8)}</span>
                    </div>
                    <div class="info-item">
                        <label>Дата регистрации:</label>
                        <span>${new Date(currentUser.registrationDate).toLocaleDateString('ru-RU')}</span>
                    </div>
                </div>
            </div>
        `;
    }
}

function fillDemoInfo(section, accessLevel) {
    if (accessLevel === 'public') {
        section.innerHTML = `
            <div class="child-info">
                <div class="child-avatar">👧</div>
                <div class="child-details">
                    <h3>София Иванова</h3>
                    <p>5 лет</p>
                </div>
            </div>
            <div class="contact-info">
                <h4>Контактные данные родителей:</h4>
                <p><strong>Мама:</strong> Анна Иванова - +7 (913) 123-45-67</p>
                <p><strong>Папа:</strong> Алексей Иванов - +7 (913) 765-43-21</p>
                <p style="color: var(--gray); font-size: 0.9rem; margin-top: 1rem;">
                    💡 Для получения реальной информации войдите в систему
                </p>
            </div>
        `;
    } else if (accessLevel === 'medical') {
        section.innerHTML = `
            <div class="medical-alert">
                <div class="alert-icon">⚠️</div>
                <div class="alert-content">
                    <h4>Важная медицинская информация</h4>
                    <p>Аллергия на пенициллин и орехи</p>
                </div>
            </div>
            <div class="medical-details">
                <h4>Медицинские данные:</h4>
                <ul style="list-style: none; padding: 0;">
                    <li style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;"><strong>Группа крови:</strong> A(II) Rh+</li>
                    <li style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;"><strong>Аллергии:</strong> Пенициллин, арахис, моллюски</li>
                    <li style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;"><strong>Хронические заболевания:</strong> Астма (легкая форма)</li>
                    <li style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;"><strong>Прививки:</strong> Полный календарь</li>
                    <li style="padding: 8px 0;"><strong>Лечащий врач:</strong> Петрова М.И. - +7 (383) 222-33-44</li>
                </ul>
                <p style="color: var(--gray); font-size: 0.9rem; margin-top: 1rem;">
                    💡 Это демо-данные. Реальная информация доступна после авторизации
                </p>
            </div>
        `;
    } else if (accessLevel === 'police') {
        section.innerHTML = `
            <div class="police-alert">
                <div class="alert-icon">🔒</div>
                <div class="alert-content">
                    <h4>Конфиденциальная информация</h4>
                    <p>Доступно только уполномоченным сотрудникам полиции</p>
                </div>
            </div>
            <div class="police-details">
                <h4>Полная информация:</h4>
                <div class="info-grid">
                    <div class="info-item">
                        <label>Адрес проживания:</label>
                        <span>ул. Ленина, 123, кв. 45</span>
                    </div>
                    <div class="info-item">
                        <label>Школа/Детский сад:</label>
                        <span>Детский сад №45 "Солнышко"</span>
                    </div>
                    <div class="info-item">
                        <label>Дополнительные контакты:</label>
                        <span>Бабушка: +7 (913) 999-88-77</span>
                    </div>
                    <div class="info-item">
                        <label>Особые приметы:</label>
                        <span>Родинка на левой щеке, светлые волосы</span>
                    </div>
                </div>
                <p style="color: var(--gray); font-size: 0.9rem; margin-top: 1rem;">
                    💡 Это демо-данные. Реальная информация доступна после авторизации родителей
                </p>
            </div>
        `;
    }
}

// ===== ПОКУПКА БРАСЛЕТА =====
function handleBuy(plan) {
    console.log('🛒 Попытка покупки:', plan);
    
    if (!currentUser) {
        showNotification('Пожалуйста, войдите в систему для покупки', 'error');
        openAuthModal();
        return;
    }
    
    const planNames = {
        'basic': 'Базовый браслет',
        'premium': 'Премиум браслет', 
        'family': 'Семейный набор'
    };
    
    showNotification(`🎉 "${planNames[plan]}" добавлен в корзину! В будущем здесь будет интеграция с платежной системой.`);
    
    // Сохраняем историю покупок
    const purchases = JSON.parse(localStorage.getItem('user_purchases') || '[]');
    purchases.push({
        plan: plan,
        date: new Date().toISOString(),
        userId: currentUser.id,
        status: 'pending'
    });
    localStorage.setItem('user_purchases', JSON.stringify(purchases));
    
    console.log('✅ Покупка сохранена:', plan);
}

// ===== УВЕДОМЛЕНИЯ =====
function showNotification(message, type = 'success') {
    console.log('💬 Уведомление:', message);
    
    const notification = document.getElementById('notification');
    const notificationText = document.getElementById('notificationText');
    
    if (!notification || !notificationText) {
        console.error('❌ Элементы уведомления не найдены');
        return;
    }
    
    notificationText.textContent = message;
    
    // Устанавливаем цвет в зависимости от типа
    if (type === 'error') {
        notification.style.backgroundColor = '#dc2626';
    } else if (type === 'warning') {
        notification.style.backgroundColor = '#d97706';
    } else {
        notification.style.backgroundColor = '#059669';
    }
    
    notification.classList.add('show');
    
    // Скрываем через 4 секунды
    setTimeout(() => {
        notification.classList.remove('show');
    }, 4000);
}

// ===== УТИЛИТЫ =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Глобальные функции для HTML
window.downloadQRCode = downloadQRCode;
window.printQRCode = printQRCode;
window.openInfoModal = openInfoModal;
window.logout = logout;

console.log('🎉 SafeKid Bracelet полностью загружен и готов к работе!');