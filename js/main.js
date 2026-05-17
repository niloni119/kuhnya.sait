// js/main.js

let currentCategory = 'italian';

// ===== ПОЛУЧИТЬ ВСЕ БЛЮДА ДЛЯ ПОИСКА =====
function getAllDishes() {
    const allDishes = [];
    for (const cat in recipes) {
        if (recipes.hasOwnProperty(cat) && Array.isArray(recipes[cat])) {
            recipes[cat].forEach((dish, index) => {
                allDishes.push({
                    name: dish.name,
                    category: cat,
                    id: index,
                    img: dish.img
                });
            });
        }
    }
    return allDishes;
}

const allDishes = getAllDishes();

// ===== ПОИСК ПО ЗАПРОСУ =====
function searchDishes(query) {
    if (!query || query.trim() === '') {
        return [];
    }
    const lowerQuery = query.toLowerCase().trim();
    return allDishes.filter(dish => 
        dish.name.toLowerCase().includes(lowerQuery)
    ).slice(0, 10);
}

function getCategoryName(catId) {
    const names = {
        italian: 'Итальянская',
        asian: 'Азиатская',
        fried: 'Жареное',
        steamed: 'Пареное/ПП',
        soups: 'Супы',
        salads: 'Салаты'
    };
    return names[catId] || catId;
}

// ===== ПОКАЗАТЬ ВЫПАДАЮЩЕЕ ОКНО ПОИСКА =====
function showSearchDropdown(results) {
    const dropdown = document.getElementById('searchDropdown');
    
    if (results.length === 0) {
        dropdown.innerHTML = `<div class="no-results">😢 Ничего не найдено</div>`;
        dropdown.classList.add('show');
        return;
    }
    
    dropdown.innerHTML = results.map(result => `
        <div class="search-item" data-cat="${result.category}" data-id="${result.id}">
            <span class="search-name">${result.name}</span>
            <span class="search-category">${getCategoryName(result.category)}</span>
        </div>
    `).join('');
    
    dropdown.classList.add('show');
    
    // Добавляем обработчики на результаты поиска
    document.querySelectorAll('.search-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            const cat = item.getAttribute('data-cat');
            const id = item.getAttribute('data-id');
            window.location.href = `recipe.html?cat=${cat}&id=${id}`;
        });
    });
}

// Закрыть выпадающее окно при клике вне
function closeSearchDropdown() {
    const dropdown = document.getElementById('searchDropdown');
    dropdown.classList.remove('show');
}

// ===== ОТОБРАЖЕНИЕ КАРТОЧЕК =====
function renderCards() {
    const container = document.getElementById('cardsContainer');
    
    if (!container) {
        console.error('cardsContainer not found');
        return;
    }
    
    if (!recipes || !recipes[currentCategory]) {
        container.innerHTML = '<p style="text-align:center;">Нет рецептов в этой категории</p>';
        return;
    }
    
    const dishes = recipes[currentCategory];
    
    if (!dishes || dishes.length === 0) {
        container.innerHTML = '<p style="text-align:center;">Нет рецептов в этой категории</p>';
        return;
    }

    container.innerHTML = '';
    
    for (let i = 0; i < dishes.length; i++) {
        const dish = dishes[i];
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="no-img">${dish.img || '🍽️'}</div>
            <div class="card-content">
                <h3>${dish.name}</h3>
                <div class="ingredients">🧂 ${dish.ingredients.substring(0, 60)}${dish.ingredients.length > 60 ? '...' : ''}</div>
            </div>
        `;
        card.addEventListener('click', () => {
            window.location.href = `recipe.html?cat=${currentCategory}&id=${i}`;
        });
        container.appendChild(card);
    }
}

// ===== КАТЕГОРИИ =====
function initCategories() {
    const categoryButtons = document.querySelectorAll('.category');
    
    if (!categoryButtons.length) {
        console.error('No category buttons found');
        return;
    }
    
    categoryButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            // Убираем активный класс у всех
            categoryButtons.forEach(b => b.classList.remove('active'));
            // Добавляем текущему
            this.classList.add('active');
            // Получаем категорию
            const cat = this.getAttribute('data-cat');
            currentCategory = cat;
            // Обновляем карточки
            renderCards();
        });
    });
}

// ===== ПОИСК =====
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    
    if (!searchInput) {
        console.error('searchInput not found');
        return;
    }
    
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value;
        const results = searchDishes(query);
        showSearchDropdown(results);
    });
    
    // Закрыть дропдаун при клике вне
    document.addEventListener('click', (e) => {
        const dropdown = document.getElementById('searchDropdown');
        const input = document.getElementById('searchInput');
        if (dropdown && input) {
            if (!dropdown.contains(e.target) && e.target !== input) {
                dropdown.classList.remove('show');
            }
        }
    });
}

// ===== РЕГИСТРАЦИЯ И ВХОД =====
let currentUser = localStorage.getItem('currentUser') || null;

function updateAuthUI() {
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const favoritesBtn = document.getElementById('favoritesBtn');
    
    if (!loginBtn || !registerBtn) return;
    
    if (currentUser) {
        loginBtn.textContent = `👤 ${currentUser}`;
        registerBtn.textContent = '🚪 Выйти';
        if (registerBtn) registerBtn.onclick = logout;
        if (loginBtn) loginBtn.onclick = showLoginModal;
    } else {
        loginBtn.textContent = '🚪 Вход';
        registerBtn.textContent = '📝 Регистрация';
        if (registerBtn) registerBtn.onclick = showRegisterModal;
        if (loginBtn) loginBtn.onclick = showLoginModal;
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    currentUser = null;
    updateAuthUI();
    alert('Вы вышли из аккаунта');
}

// Модальные окна
const loginModal = document.getElementById('loginModal');
const registerModal = document.getElementById('registerModal');

function showLoginModal() {
    if (loginModal) loginModal.style.display = 'flex';
}

function showRegisterModal() {
    if (registerModal) registerModal.style.display = 'flex';
}

function closeModals() {
    if (loginModal) loginModal.style.display = 'none';
    if (registerModal) registerModal.style.display = 'none';
}

// Вход
const doLoginBtn = document.getElementById('doLogin');
if (doLoginBtn) {
    doLoginBtn.addEventListener('click', () => {
        const name = document.getElementById('loginName')?.value;
        const password = document.getElementById('loginPassword')?.value;
        
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        if (users[name] && users[name] === password) {
            currentUser = name;
            localStorage.setItem('currentUser', name);
            updateAuthUI();
            closeModals();
            alert(`Добро пожаловать, ${name}!`);
        } else {
            alert('Неверное имя пользователя или пароль');
        }
    });
}

// Регистрация
const doRegisterBtn = document.getElementById('doRegister');
if (doRegisterBtn) {
    doRegisterBtn.addEventListener('click', () => {
        const name = document.getElementById('regName')?.value;
        const password = document.getElementById('regPassword')?.value;
        
        if (!name || !password) {
            alert('Заполните все поля');
            return;
        }
        
        const users = JSON.parse(localStorage.getItem('users') || '{}');
        if (users[name]) {
            alert('Пользователь уже существует');
            return;
        }
        
        users[name] = password;
        localStorage.setItem('users', JSON.stringify(users));
        currentUser = name;
        localStorage.setItem('currentUser', name);
        updateAuthUI();
        closeModals();
        alert(`Регистрация прошла успешно! Добро пожаловать, ${name}!`);
    });
}

// Переключение между модальными окнами
const switchToRegister = document.getElementById('switchToRegister');
if (switchToRegister) {
    switchToRegister.addEventListener('click', (e) => {
        e.preventDefault();
        closeModals();
        showRegisterModal();
    });
}

const switchToLogin = document.getElementById('switchToLogin');
if (switchToLogin) {
    switchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        closeModals();
        showLoginModal();
    });
}

// Закрытие модальных окон
document.querySelectorAll('.modal .close').forEach(btn => {
    btn.onclick = closeModals;
});

window.onclick = function(event) {
    if (event.target === loginModal) closeModals();
    if (event.target === registerModal) closeModals();
};

// Избранное
const favoritesBtn = document.getElementById('favoritesBtn');
if (favoritesBtn) {
    favoritesBtn.addEventListener('click', () => {
        if (!currentUser) {
            alert('Войдите или зарегистрируйтесь, чтобы видеть избранное');
            showLoginModal();
            return;
        }
        
        const favorites = JSON.parse(localStorage.getItem(`favorites_${currentUser}`) || '[]');
        if (favorites.length === 0) {
            alert('У вас пока нет избранных рецептов');
            return;
        }
        
        let message = '⭐ Ваши избранные рецепты:\n\n';
        favorites.forEach(key => {
            const [cat, id] = key.split('_');
            if (recipes[cat] && recipes[cat][id]) {
                message += `• ${recipes[cat][id].name}\n`;
            }
        });
        alert(message);
    });
}

// ===== ЗАПУСК ВСЕГО =====
document.addEventListener('DOMContentLoaded', () => {
    console.log('Сайт загружен');
    initCategories();
    initSearch();
    updateAuthUI();
    renderCards();
});