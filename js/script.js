/* ========================================
   RobBob Launcher Website - JavaScript
   ======================================== */

// Navigation
const navButtons = document.querySelectorAll('.nav-btn');
const pages = document.querySelectorAll('.page');

navButtons.forEach(button => {
    button.addEventListener('click', () => {
        const targetPage = button.getAttribute('data-page');
        
        // Update active nav button
        navButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Update active page
        pages.forEach(page => page.classList.remove('active'));
        document.getElementById(targetPage).classList.add('active');
    });
});

// Download Button
const downloadBtn = document.getElementById('downloadBtn');
const toast = document.getElementById('toast');

downloadBtn.addEventListener('click', (e) => {
    // Show toast notification
    showToast('Загрузка началась!');
    
    // Track download event (you can add analytics here)
    console.log('Download initiated at:', new Date().toISOString());
});

// Toast notification function
function showToast(message) {
    const toastText = toast.querySelector('.toast-text');
    toastText.textContent = message;
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Smooth scroll behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    // Alt+1 for Home, Alt+2 for News
    if (e.altKey) {
        if (e.key === '1') {
            navButtons[0].click();
        } else if (e.key === '2') {
            navButtons[1].click();
        }
    }
});

// Add parallax effect to background gradient (optional)
let ticking = false;

document.addEventListener('mousemove', (e) => {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            updateGradient(e);
            ticking = false;
        });
        ticking = true;
    }
});

function updateGradient(e) {
    const bgGradient = document.querySelector('.bg-gradient');
    if (!bgGradient) return;
    
    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;
    
    bgGradient.style.transform = `translate(${x * 20 - 10}px, ${y * 20 - 10}px)`;
}

// Intersection Observer for animations on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all feature cards and news items
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.feature-card, .news-item');
    animatedElements.forEach(el => observer.observe(el));
});

// Console Easter Egg
console.log('%cRobBob Launcher', 'font-size: 20px; font-weight: bold; background: linear-gradient(135deg, #a855f7, #22c55e); -webkit-background-clip: text; color: transparent;');
console.log('%cСделано с ❤️', 'font-size: 14px; color: #94a3b8;');
console.log('%cВерсия: 1.0.0', 'font-size: 12px; color: #64748b;');
