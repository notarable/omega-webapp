// Telegram Web App API
let tg = window.Telegram.WebApp;
tg.expand();
tg.BackButton.show();

// Данные бронирования
let bookingData = {
    service: null,
    date: null,
    time: null,
    name: '',
    phone: '',
    comment: ''
};

let currentStep = 1;

// Показать кнопку "Далее"
function showNextButton() {
    tg.MainButton.text = 'Далее';
    tg.MainButton.show();
}

function hideMainButton() {
    tg.MainButton.hide();
}

// Переход к следующему шагу
function nextStep() {
    document.getElementById(`step${currentStep}`).classList.remove('active');
    currentStep++;
    document.getElementById(`step${currentStep}`).classList.add('active');
    
    tg.HapticFeedback.impactOccurred('light');
    
    // Настройка кнопки для каждого шага
    switch(currentStep) {
        case 2:
            generateCalendar();
            hideMainButton();
            break;
        case 3:
            generateTimeSlots();
            hideMainButton();
            break;
        case 4:
            fillUserData();
            tg.MainButton.text = 'Продолжить';
            showNextButton();
            break;
        case 5:
            showBookingSummary();
            tg.MainButton.text = 'Подтвердить запись';
            tg.MainButton.color = '#34c759';
            showNextButton();
            break;
        case 6:
            showSuccessDetails();
            hideMainButton();
            sendBookingToBot();
            break;
    }
}

// Шаг 1: Выбор услуги
document.querySelectorAll('.service-item').forEach(item => {
    item.addEventListener('click', function() {
        const service = this.getAttribute('data-service');
        const serviceName = this.querySelector('h3').textContent;
        const servicePrice = this.querySelector('p').textContent;
        
        bookingData.service = {
            id: service,
            name: serviceName,
            price: servicePrice
        };
        
        tg.HapticFeedback.impactOccurred('medium');
        nextStep();
    });
});

// Шаг 2: Генерация календаря
function generateCalendar() {
    const calendar = document.getElementById('calendar');
    calendar.innerHTML = '';
    
    const header = document.createElement('div');
    header.className = 'calendar-header';
    header.innerHTML = '<h3>Декабрь 2025</h3>';
    calendar.appendChild(header);
    
    const grid = document.createElement('div');
    grid.className = 'calendar-grid';
    
    const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    days.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        dayHeader.style.fontWeight = '600';
        dayHeader.style.fontSize = '12px';
        dayHeader.style.color = '#666';
        dayHeader.style.padding = '8px 0';
        grid.appendChild(dayHeader);
    });
    
    const today = new Date();
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = date.getDate();
        dayElement.dataset.date = date.toISOString().split('T')[0];
        
        dayElement.addEventListener('click', function() {
            document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
            this.classList.add('selected');
            bookingData.date = this.dataset.date;
            
            setTimeout(() => nextStep(), 300);
        });
        
        grid.appendChild(dayElement);
    }
    
    calendar.appendChild(grid);
}

// Шаг 3: Генерация временных слотов
function generateTimeSlots() {
    const container = document.getElementById('timeSlots');
    container.innerHTML = '';
    
    const slots = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];
    
    slots.forEach(time => {
        const slot = document.createElement('div');
        slot.className = 'time-slot';
        slot.textContent = time;
        
        slot.addEventListener('click', function() {
            document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
            this.classList.add('selected');
            bookingData.time = time;
            
            setTimeout(() => nextStep(), 300);
        });
        
        container.appendChild(slot);
    });
}

// Шаг 4: Заполнение данных пользователя
function fillUserData() {
    const user = tg.initDataUnsafe.user;
    if (user) {
        document.getElementById('name').value = user.first_name + (user.last_name ? ' ' + user.last_name : '');
    }
}

// Форматирование телефона
document.getElementById('phone').addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 0) {
        if (value[0] === '8') value = '7' + value.slice(1);
        if (value[0] !== '7') value = '7' + value;
    }
    
    let formatted = '+7';
    if (value.length > 1) formatted += ' (' + value.substring(1, 4);
    if (value.length >= 5) formatted += ') ' + value.substring(4, 7);
    if (value.length >= 8) formatted += '-' + value.substring(7, 9);
    if (value.length >= 10) formatted += '-' + value.substring(9, 11);
    
    e.target.value = formatted;
});

// Главная кнопка
tg.MainButton.onClick(function() {
    if (currentStep === 4) {
        // Валидация формы
        const name = document.getElementById('name').value;
        const phone = document.getElementById('phone').value;
        
        if (!name || phone.length < 18) {
            tg.showAlert('Пожалуйста, заполните все поля');
            return;
        }
        
        bookingData.name = name;
        bookingData.phone = phone;
        bookingData.comment = document.getElementById('comment').value;
        
        nextStep();
    } else if (currentStep === 5) {
        nextStep();
    }
});

// Шаг 5: Показать итоги
function showBookingSummary() {
    const summary = document.getElementById('bookingSummary');
    
    const dateObj = new Date(bookingData.date);
    const formattedDate = dateObj.toLocaleDateString('ru-RU', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'long' 
    });
    
    summary.innerHTML = `
        <div class="summary-item">
            <span class="summary-label">Услуга:</span>
            <span class="summary-value">${bookingData.service.name}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Дата:</span>
            <span class="summary-value">${formattedDate}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Время:</span>
            <span class="summary-value">${bookingData.time}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Имя:</span>
            <span class="summary-value">${bookingData.name}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Телефон:</span>
            <span class="summary-value">${bookingData.phone}</span>
        </div>
    `;
}

// Шаг 6: Успех
function showSuccessDetails() {
    const details = document.getElementById('successDetails');
    
    const dateObj = new Date(bookingData.date);
    const formattedDate = dateObj.toLocaleDateString('ru-RU', { 
        day: 'numeric', 
        month: 'long',
        year: 'numeric'
    });
    
    details.innerHTML = `
        <div class="detail-item">
            <div class="detail-icon">🦷</div>
            <div class="detail-text">
                <div class="detail-label">Услуга</div>
                <div class="detail-value">${bookingData.service.name}</div>
            </div>
        </div>
        <div class="detail-item">
            <div class="detail-icon">📅</div>
            <div class="detail-text">
                <div class="detail-label">Дата и время</div>
                <div class="detail-value">${formattedDate} в ${bookingData.time}</div>
            </div>
        </div>
        <div class="detail-item">
            <div class="detail-icon">📍</div>
            <div class="detail-text">
                <div class="detail-label">Адрес</div>
                <div class="detail-value">г. Екатеринбург, ул. Ленина, 25</div>
            </div>
        </div>
        <div class="detail-item">
            <div class="detail-icon">📞</div>
            <div class="detail-text">
                <div class="detail-label">Телефон клиники</div>
                <div class="detail-value">+7 (343) 200-99-99</div>
            </div>
        </div>
    `;
    
    tg.HapticFeedback.notificationOccurred('success');
}

// Отправка данных боту
function sendBookingToBot() {
    tg.sendData(JSON.stringify({
        action: 'new_booking',
        data: bookingData
    }));
}

// Кнопка "Назад"
tg.BackButton.onClick(function() {
    if (currentStep > 1) {
        document.getElementById(`step${currentStep}`).classList.remove('active');
        currentStep--;
        document.getElementById(`step${currentStep}`).classList.add('active');
        
        // Настройка кнопки при возврате
        if (currentStep < 4) {
            hideMainButton();
        } else {
            showNextButton();
        }
    } else {
        window.location.href = 'index.html';
    }
});

