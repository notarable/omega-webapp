// Инициализация Telegram Web App
let tg = window.Telegram.WebApp;
tg.expand();
tg.enableClosingConfirmation();

// Применяем тему Telegram
document.documentElement.style.setProperty('--tg-theme-bg-color', tg.themeParams.bg_color || '#ffffff');
document.documentElement.style.setProperty('--tg-theme-text-color', tg.themeParams.text_color || '#000000');
document.documentElement.style.setProperty('--tg-theme-button-color', tg.themeParams.button_color || '#40a7e3');

// Данные пользователя
const user = tg.initDataUnsafe.user;

console.log('User:', user);

// Обработчик главной кнопки записи
document.getElementById('bookingBtn').addEventListener('click', function() {
    tg.HapticFeedback.impactOccurred('medium');
    
    // Отправляем данные боту
    tg.sendData(JSON.stringify({
        action: 'booking',
        user: user
    }));
    
    // Или открываем страницу записи
    window.location.href = 'booking.html';
});

// Обработчики карточек
document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', function() {
        tg.HapticFeedback.impactOccurred('light');
        
        const page = this.getAttribute('data-page');
        
        // Открываем соответствующую страницу
        switch(page) {
            case 'doctors':
                window.location.href = 'doctors.html';
                break;
            case 'payments':
                window.location.href = 'payments.html';
                break;
            case 'appointments':
                window.location.href = 'appointments.html';
                break;
            case 'documents':
                window.location.href = 'documents.html';
                break;
            case 'xrays':
                tg.showAlert('Раздел "Снимки" скоро будет доступен!');
                break;
            case 'points':
                window.location.href = 'points.html';
                break;
        }
    });
});

// Обработчик подарочных сертификатов
document.querySelector('.gift-section').addEventListener('click', function() {
    tg.HapticFeedback.impactOccurred('medium');
    window.location.href = 'gifts.html';
});

// Обработчики дополнительного меню
document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', function() {
        tg.HapticFeedback.impactOccurred('light');
        
        const page = this.getAttribute('data-page');
        
        switch(page) {
            case 'prices':
                window.location.href = 'prices.html';
                break;
            case 'about':
                window.location.href = 'about.html';
                break;
            case 'promotions':
                window.location.href = 'promotions.html';
                break;
            case 'contacts':
                window.location.href = 'contacts.html';
                break;
        }
    });
});

// Обработчик меню
document.getElementById('menuBtn').addEventListener('click', function() {
    tg.HapticFeedback.impactOccurred('light');
    tg.showPopup({
        title: 'Меню',
        message: 'Выберите действие',
        buttons: [
            {id: 'settings', type: 'default', text: 'Настройки'},
            {id: 'support', type: 'default', text: 'Поддержка'},
            {id: 'close', type: 'cancel'}
        ]
    }, function(buttonId) {
        if (buttonId === 'settings') {
            tg.showAlert('Настройки в разработке');
        } else if (buttonId === 'support') {
            tg.openTelegramLink('https://t.me/omega_stom_support');
        }
    });
});

// Главная кнопка Telegram
tg.MainButton.text = 'Записаться на приём';
tg.MainButton.color = '#34c759';
tg.MainButton.show();

tg.MainButton.onClick(function() {
    tg.HapticFeedback.impactOccurred('heavy');
    window.location.href = 'booking.html';
});

// Обработка закрытия
tg.onEvent('backButtonClicked', function() {
    if (window.location.pathname !== '/index.html') {
        history.back();
    } else {
        tg.close();
    }
});

// Показываем кнопку "Назад" если не на главной
if (window.location.pathname !== '/index.html' && window.location.pathname !== '/') {
    tg.BackButton.show();
}

// Логирование для отладки
console.log('Telegram WebApp initialized');
console.log('Theme params:', tg.themeParams);
console.log('User data:', tg.initDataUnsafe);

