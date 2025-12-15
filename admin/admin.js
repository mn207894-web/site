/* ========================================
   Admin Panel JavaScript
   ======================================== */

// Simple hash function for password (SHA-256)
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password + 'robbob_salt_2025');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Storage keys
const STORAGE_KEYS = {
    PASSWORD_HASH: 'robbob_admin_hash',
    SESSION: 'robbob_admin_session',
    NEWS: 'robbob_news',
    SETTINGS: 'robbob_settings'
};

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const adminPanel = document.getElementById('adminPanel');
const loginForm = document.getElementById('loginForm');
const passwordInput = document.getElementById('passwordInput');
const loginError = document.getElementById('loginError');
const firstSetup = document.getElementById('firstSetup');
const setupForm = document.getElementById('setupForm');
const setupError = document.getElementById('setupError');
const logoutBtn = document.getElementById('logoutBtn');
const toast = document.getElementById('toast');
const toastText = document.getElementById('toastText');
const toastIcon = document.getElementById('toastIcon');

// Modals
const newsModal = document.getElementById('newsModal');
const deleteModal = document.getElementById('deleteModal');
const newsForm = document.getElementById('newsForm');

// Admin navigation
const navButtons = document.querySelectorAll('.admin-nav .nav-btn');
const sections = document.querySelectorAll('.admin-section');

// News list container
const newsListAdmin = document.getElementById('newsListAdmin');

// Settings inputs
const versionInput = document.getElementById('versionInput');
const sizeInput = document.getElementById('sizeInput');
const downloadUrlInput = document.getElementById('downloadUrlInput');

// State
let currentNews = [];
let editingNewsId = null;
let deletingNewsId = null;

// Initialize
document.addEventListener('DOMContentLoaded', init);

async function init() {
    // Check if password is set
    const passwordHash = localStorage.getItem(STORAGE_KEYS.PASSWORD_HASH);
    
    if (!passwordHash) {
        // First time setup
        firstSetup.classList.add('show');
        loginForm.style.display = 'none';
    } else {
        // Check session
        const session = sessionStorage.getItem(STORAGE_KEYS.SESSION);
        if (session === 'active') {
            showAdminPanel();
        }
    }
    
    // Load data
    loadNews();
    loadSettings();
    
    // Setup event listeners
    setupEventListeners();
}

function setupEventListeners() {
    // Login form
    loginForm.addEventListener('submit', handleLogin);
    
    // Setup form
    setupForm.addEventListener('submit', handleSetup);
    
    // Logout
    logoutBtn.addEventListener('click', handleLogout);
    
    // Navigation
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const sectionId = btn.getAttribute('data-section');
            switchSection(sectionId);
        });
    });
    
    // Add news button
    document.getElementById('addNewsBtn').addEventListener('click', () => {
        openNewsModal();
    });
    
    // News form
    newsForm.addEventListener('submit', handleSaveNews);
    
    // Close modals
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });
    
    // Delete confirmation
    document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDelete);
    
    // Settings
    document.getElementById('saveSettingsBtn').addEventListener('click', saveSettings);
    document.getElementById('changePasswordBtn').addEventListener('click', changePassword);
    document.getElementById('exportDataBtn').addEventListener('click', exportData);
    
    // Close modal on backdrop click
    [newsModal, deleteModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeAllModals();
            }
        });
    });
    
    // Close modal on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });
}

// Authentication
async function handleLogin(e) {
    e.preventDefault();
    
    const password = passwordInput.value;
    const hash = await hashPassword(password);
    const storedHash = localStorage.getItem(STORAGE_KEYS.PASSWORD_HASH);
    
    if (hash === storedHash) {
        sessionStorage.setItem(STORAGE_KEYS.SESSION, 'active');
        showAdminPanel();
        loginError.classList.remove('show');
    } else {
        loginError.classList.add('show');
        passwordInput.value = '';
        passwordInput.focus();
    }
}

async function handleSetup(e) {
    e.preventDefault();
    
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (newPassword !== confirmPassword) {
        setupError.textContent = 'Пароли не совпадают';
        setupError.classList.add('show');
        return;
    }
    
    if (newPassword.length < 6) {
        setupError.textContent = 'Пароль должен быть минимум 6 символов';
        setupError.classList.add('show');
        return;
    }
    
    const hash = await hashPassword(newPassword);
    localStorage.setItem(STORAGE_KEYS.PASSWORD_HASH, hash);
    sessionStorage.setItem(STORAGE_KEYS.SESSION, 'active');
    
    showToast('Пароль установлен!', 'success');
    showAdminPanel();
}

function handleLogout() {
    sessionStorage.removeItem(STORAGE_KEYS.SESSION);
    loginScreen.style.display = 'flex';
    adminPanel.style.display = 'none';
    passwordInput.value = '';
    loginForm.style.display = 'flex';
    firstSetup.classList.remove('show');
}

function showAdminPanel() {
    loginScreen.style.display = 'none';
    adminPanel.style.display = 'block';
    renderNews();
}

// Navigation
function switchSection(sectionId) {
    navButtons.forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-section') === sectionId);
    });
    
    sections.forEach(section => {
        section.classList.toggle('active', section.id === sectionId + 'Section');
    });
}

// News Management
function loadNews() {
    const stored = localStorage.getItem(STORAGE_KEYS.NEWS);
    if (stored) {
        currentNews = JSON.parse(stored);
    } else {
        // Default news
        currentNews = [
            {
                id: 1,
                title: 'Релиз версии 1.0.0',
                desc: 'Первая стабильная версия RobBob Launcher. Включает все основные функции: быстрый запуск игр, автоматические обновления, современный интерфейс с темной и светлой темами.',
                tags: ['Релиз', 'Стабильная версия'],
                isNew: true,
                date: '2025-12-15'
            },
            {
                id: 2,
                title: 'Бета-тестирование завершено',
                desc: 'Благодарим всех участников бета-тестирования! Ваши отзывы помогли улучшить лаунчер и исправить критические ошибки перед релизом.',
                tags: ['Бета'],
                isNew: false,
                date: '2025-12-10'
            },
            {
                id: 3,
                title: 'Анонс RobBob Launcher',
                desc: 'Представляем новый игровой лаунчер с фокусом на производительность и удобство. Скоро выйдет первая публичная версия.',
                tags: ['Анонс'],
                isNew: false,
                date: '2025-12-05'
            }
        ];
        saveNews();
    }
}

function saveNews() {
    localStorage.setItem(STORAGE_KEYS.NEWS, JSON.stringify(currentNews));
}

function renderNews() {
    if (currentNews.length === 0) {
        newsListAdmin.innerHTML = `
            <div class="empty-state glass-panel">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M19 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1m2 13a2 2 0 0 1-2-2V7m2 13a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2"></path>
                </svg>
                <h3>Нет новостей</h3>
                <p>Добавьте первую новость, нажав на кнопку выше</p>
            </div>
        `;
        return;
    }
    
    newsListAdmin.innerHTML = currentNews.map(news => `
        <div class="news-item-admin glass-panel">
            <div class="news-item-content">
                <h3>
                    ${news.title}
                    ${news.isNew ? '<span class="news-badge new">Новое</span>' : ''}
                </h3>
                <p>${news.desc}</p>
                <div class="news-item-meta">
                    <span class="news-item-date">${formatDate(news.date)}</span>
                    ${news.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            </div>
            <div class="news-item-actions">
                <button class="btn ghost btn-small" onclick="editNews(${news.id})">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                    Изменить
                </button>
                <button class="btn danger btn-small" onclick="deleteNews(${news.id})">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                    Удалить
                </button>
            </div>
        </div>
    `).join('');
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 
                    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function openNewsModal(news = null) {
    editingNewsId = news ? news.id : null;
    
    document.getElementById('modalTitle').textContent = news ? 'Редактировать новость' : 'Добавить новость';
    document.getElementById('newsId').value = news ? news.id : '';
    document.getElementById('newsTitle').value = news ? news.title : '';
    document.getElementById('newsDesc').value = news ? news.desc : '';
    document.getElementById('newsTags').value = news ? news.tags.join(', ') : '';
    document.getElementById('newsIsNew').checked = news ? news.isNew : true;
    
    newsModal.classList.add('show');
    document.getElementById('newsTitle').focus();
}

function editNews(id) {
    const news = currentNews.find(n => n.id === id);
    if (news) {
        openNewsModal(news);
    }
}

function deleteNews(id) {
    deletingNewsId = id;
    deleteModal.classList.add('show');
}

function confirmDelete() {
    if (deletingNewsId) {
        currentNews = currentNews.filter(n => n.id !== deletingNewsId);
        saveNews();
        renderNews();
        showToast('Новость удалена', 'success');
    }
    closeAllModals();
}

function handleSaveNews(e) {
    e.preventDefault();
    
    const title = document.getElementById('newsTitle').value.trim();
    const desc = document.getElementById('newsDesc').value.trim();
    const tagsStr = document.getElementById('newsTags').value.trim();
    const isNew = document.getElementById('newsIsNew').checked;
    
    const tags = tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(t => t) : [];
    
    if (editingNewsId) {
        // Update existing
        const index = currentNews.findIndex(n => n.id === editingNewsId);
        if (index !== -1) {
            currentNews[index] = {
                ...currentNews[index],
                title,
                desc,
                tags,
                isNew
            };
        }
    } else {
        // Add new
        const newId = Math.max(0, ...currentNews.map(n => n.id)) + 1;
        currentNews.unshift({
            id: newId,
            title,
            desc,
            tags,
            isNew,
            date: new Date().toISOString().split('T')[0]
        });
    }
    
    saveNews();
    renderNews();
    closeAllModals();
    showToast(editingNewsId ? 'Новость обновлена' : 'Новость добавлена', 'success');
}

function closeAllModals() {
    newsModal.classList.remove('show');
    deleteModal.classList.remove('show');
    editingNewsId = null;
    deletingNewsId = null;
    newsForm.reset();
}

// Settings
function loadSettings() {
    const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (stored) {
        const settings = JSON.parse(stored);
        versionInput.value = settings.version || 'v1.0.0';
        sizeInput.value = settings.size || '~45 MB';
        downloadUrlInput.value = settings.downloadUrl || 'downloads/RobBobLauncher-Setup.exe';
    }
}

function saveSettings() {
    const settings = {
        version: versionInput.value.trim() || 'v1.0.0',
        size: sizeInput.value.trim() || '~45 MB',
        downloadUrl: downloadUrlInput.value.trim() || 'downloads/RobBobLauncher-Setup.exe'
    };
    
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    showToast('Настройки сохранены', 'success');
}

async function changePassword() {
    const newPassword = document.getElementById('changePasswordInput').value;
    const confirmPassword = document.getElementById('changePasswordConfirm').value;
    
    if (!newPassword) {
        showToast('Введите новый пароль', 'error');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        showToast('Пароли не совпадают', 'error');
        return;
    }
    
    if (newPassword.length < 6) {
        showToast('Пароль должен быть минимум 6 символов', 'error');
        return;
    }
    
    const hash = await hashPassword(newPassword);
    localStorage.setItem(STORAGE_KEYS.PASSWORD_HASH, hash);
    
    document.getElementById('changePasswordInput').value = '';
    document.getElementById('changePasswordConfirm').value = '';
    
    showToast('Пароль изменен', 'success');
}

function exportData() {
    const data = {
        news: currentNews,
        settings: JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || '{}'),
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `robbob-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('Данные экспортированы', 'success');
}

// Toast
function showToast(message, type = 'success') {
    toastText.textContent = message;
    toastIcon.textContent = type === 'success' ? '✓' : '✕';
    toast.style.borderColor = type === 'success' ? 'var(--green)' : 'var(--red)';
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Make functions available globally for onclick handlers
window.editNews = editNews;
window.deleteNews = deleteNews;
