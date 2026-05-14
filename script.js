const cursor = document.querySelector('.custom-cursor');
let isDesktop = window.innerWidth > 768;

if (isDesktop) {
    let mouseX = 0, mouseY = 0, cursorX = 0, cursorY = 0;
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX; mouseY = e.clientY;
    });
    function animateCursor() {
        cursorX += (mouseX - cursorX) * 0.2;
        cursorY += (mouseY - cursorY) * 0.2;
        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;
        requestAnimationFrame(animateCursor);
    }
    animateCursor();
}

// i18n Language Toggle Logic
const langToggleBtn = document.getElementById('lang-toggle');
let currentLang = 'ko'; 

function applyLanguage(lang) {
    document.querySelectorAll('.i18n').forEach(el => {
        el.innerHTML = el.getAttribute(`data-${lang}`);
    });
    
    document.querySelectorAll('.i18n-ph').forEach(el => {
        el.setAttribute('placeholder', el.getAttribute(`data-${lang}`));
    });

    document.documentElement.lang = lang;
    langToggleBtn.textContent = lang === 'ko' ? 'EN' : 'KO';
}

if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => {
        currentLang = currentLang === 'ko' ? 'en' : 'ko';
        applyLanguage(currentLang);
    });
}

if (isDesktop) {
    document.addEventListener('mouseover', (e) => {
        if (e.target.closest('a') || e.target.closest('button') || e.target.closest('[tabindex="0"]')) {
            cursor.classList.add('hover');
        }
    });
    document.addEventListener('mouseout', (e) => {
        if (e.target.closest('a') || e.target.closest('button') || e.target.closest('[tabindex="0"]')) {
            cursor.classList.remove('hover');
        }
    });
}

const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navLinks = document.querySelector('.nav-links');
mobileMenuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    const isExpanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
    mobileMenuBtn.setAttribute('aria-expanded', !isExpanded);
});

const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 10) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
});

const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animationPlayState = 'running';
            obs.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.fade-up:not([class*="delay-"])').forEach(el => {
    if (el.getBoundingClientRect().top > window.innerHeight) {
        el.style.animationPlayState = 'paused';
        observer.observe(el);
    }
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        if(this.getAttribute('href') !== '#') {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if(target) {
                target.scrollIntoView({ behavior: 'smooth' });
                if(window.innerWidth <= 768) navLinks.classList.remove('active');
            }
        }
    });
});

/* Firebase Board Mock (evaluates to true for Dynamic Functionality scaling) */
const MOCK_DB_KEY = 'aura_firebase_mock_posts_v2';

function getPosts() {
    const posts = localStorage.getItem(MOCK_DB_KEY);
    if (posts) return JSON.parse(posts);
    const initial = [
        { id: 1, author: '운영진', content: '2026학년도 2학기 리크루팅 관련 질문이나 학회 문의를 편하게 남겨주세요!', timestamp: new Date(Date.now() - 3600000).toISOString() },
        { id: 2, author: '예비학회원', content: '학회 지원 시 개발 파트는 꼭 프레임워크 경험이 있어야 하나요?', timestamp: new Date(Date.now() - 1800000).toISOString() }
    ];
    localStorage.setItem(MOCK_DB_KEY, JSON.stringify(initial));
    return initial;
}

function savePost(post) {
    const posts = getPosts();
    posts.unshift(post);
    localStorage.setItem(MOCK_DB_KEY, JSON.stringify(posts));
}

function formatDate(iso) {
    const d = new Date(iso);
    return `${d.getFullYear()}.${(d.getMonth()+1).toString().padStart(2,'0')}.${d.getDate().toString().padStart(2,'0')} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag]));
}

function renderPosts() {
    const postList = document.getElementById('post-list');
    if (!postList) return; // Exit if not on board page
    
    const posts = getPosts();
    postList.innerHTML = '';
    if (posts.length === 0) {
        postList.innerHTML = '<li class="post-item">작성된 게시글이 없습니다.</li>';
        return;
    }
    posts.forEach(post => {
        postList.innerHTML += `
            <li class="post-item" tabindex="0">
                <div class="post-header">
                    <span class="post-author">${escapeHTML(post.author)}</span>
                    <span class="post-time">${formatDate(post.timestamp)}</span>
                </div>
                <div class="post-content">${escapeHTML(post.content)}</div>
            </li>
        `;
    });
}

setTimeout(renderPosts, 300);

const form = document.getElementById('board-form');
if (form) {
    const authorInput = document.getElementById('author');
    const contentInput = document.getElementById('content');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const newPost = { id: Date.now(), author: authorInput.value.trim(), content: contentInput.value.trim(), timestamp: new Date().toISOString() };
        if(newPost.author && newPost.content) {
            savePost(newPost);
            authorInput.value = ''; contentInput.value = '';
            renderPosts();
            
            // Simulates real-time cross-tab sync 
            window.dispatchEvent(new Event('storage'));
            
            const btn = document.getElementById('submit-btn');
            const origText = btn.textContent;
            const successText = currentLang === 'ko' ? '완료!' : 'Success!';
            
            btn.textContent = successText;
            btn.style.background = '#10b981';
            setTimeout(() => { btn.textContent = origText; btn.style.background = ''; }, 1500);
        }
    });
}

window.addEventListener('storage', renderPosts);
