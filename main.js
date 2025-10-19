// 007 GANG Website JavaScript

// Particle System using p5.js
let particles = [];
let particleCount = 100;

function setup() {
    let canvas = createCanvas(windowWidth, windowHeight);
    canvas.parent('particle-canvas');
    
    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function draw() {
    clear();
    
    // Update and display particles
    for (let particle of particles) {
        particle.update();
        particle.display();
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}

class Particle {
    constructor() {
        this.x = random(width);
        this.y = random(height);
        this.vx = random(-0.5, 0.5);
        this.vy = random(-0.5, 0.5);
        this.size = random(1, 3);
        this.opacity = random(0.1, 0.3);
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        
        // Wrap around edges
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
    }
    
    display() {
        fill(255, this.opacity * 255);
        noStroke();
        ellipse(this.x, this.y, this.size);
    }
}

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Typed.js for hero title
    new Typed('#typed-title', {
        strings: ['007 GANG', 'العصابة الأقوى', 'Join The Family'],
        typeSpeed: 100,
        backSpeed: 50,
        backDelay: 2000,
        loop: true,
        showCursor: true,
        cursorChar: '|'
    });
    
    // Initialize Splitting.js for text animations
    Splitting();
    
    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const nav = document.querySelector('nav');
    
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            // Toggle mobile menu (you can expand this)
            alert('Mobile menu functionality can be expanded here');
        });
    }
    
    // Smooth scrolling for navigation links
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
    
    // Form submission
    const form = document.getElementById('gang-form');
    const formMessage = document.getElementById('form-message');
    
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = {
                name: document.getElementById('name').value,
                age: document.getElementById('age').value,
                experience: document.getElementById('experience').value,
                discord: document.getElementById('discord').value,
                timestamp: new Date().toISOString()
            };
            
            // Validate form
            if (!validateForm(formData)) {
                showFormMessage('يرجى ملء جميع الحقول المطلوبة', 'error');
                shakeForm();
                return;
            }
            
            // Show loading state
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'جاري الإرسال...';
            submitBtn.disabled = true;
            
            try {
                // Send to Discord webhook
                await sendToDiscord(formData);
                showFormMessage('تم إرسال طلبك بنجاح! سنراجعه قريباً.', 'success');
                form.reset();
            } catch (error) {
                showFormMessage('حدث خطأ أثناء إرسال الطلب. حاول مرة أخرى.', 'error');
                console.error('Error sending to Discord:', error);
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    // Intersection Observer for fade-in animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    // Observe all fade-in elements
    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });
    
    // Add glitch effect to interactive elements
    document.querySelectorAll('.glitch-effect').forEach(element => {
        element.addEventListener('mouseenter', function() {
            this.style.animation = 'glitch 0.3s ease-in-out';
        });
        
        element.addEventListener('animationend', function() {
            this.style.animation = '';
        });
    });
});

// Utility Functions
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

function validateForm(data) {
    return data.name && data.age && data.experience && data.discord;
}

function showFormMessage(message, type) {
    const formMessage = document.getElementById('form-message');
    formMessage.textContent = message;
    formMessage.className = `mt-6 text-center ${type === 'success' ? 'text-green-500' : 'text-red-500'}`;
    formMessage.classList.remove('hidden');
    
    // Hide message after 5 seconds
    setTimeout(() => {
        formMessage.classList.add('hidden');
    }, 5000);
}

function shakeForm() {
    const form = document.getElementById('gang-form');
    form.classList.add('shake');
    setTimeout(() => {
        form.classList.remove('shake');
    }, 500);
}

async function sendToDiscord(data) {
    const webhookUrl = 'https://discord.com/api/webhooks/1425391308146737202/1JfPEeLWOBMFudFS63jOHDzKfGFRP67qjkUE3slMptFiFasgJROIzXQeSsJZmSCmFAbT';
    
    const embed = {
        title: "طلب انضمام جديد - 007 GANG",
        color: 22020,
        timestamp: data.timestamp,
        fields: [
            {
                name: "الاسم",
                value: data.name,
                inline: true
            },
            {
                name: "العمر",
                value: data.age,
                inline: true
            },
            {
                name: "الخبرات",
                value: data.experience,
                inline: false
            },
            {
                name: "ديسكورد",
                value: data.discord,
                inline: false
            }
        ],
        footer: {
            text: "007 GANG Application System"
        }
    };
    
    const payload = {
        embeds: [embed]
    };
    
    const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response;
}

// Add some dynamic effects
function addDynamicEffects() {
    // Add random glitch effects
    setInterval(() => {
        const elements = document.querySelectorAll('.glitch-effect');
        if (elements.length > 0) {
            const randomElement = elements[Math.floor(Math.random() * elements.length)];
            randomElement.style.animation = 'glitch 0.2s ease-in-out';
            setTimeout(() => {
                randomElement.style.animation = '';
            }, 200);
        }
    }, 3000);
    
    // Add pulse effect to buttons randomly
    setInterval(() => {
        const buttons = document.querySelectorAll('.btn-gang');
        if (buttons.length > 0) {
            const randomButton = buttons[Math.floor(Math.random() * buttons.length)];
            randomButton.style.transform = 'scale(1.1)';
            setTimeout(() => {
                randomButton.style.transform = 'scale(1)';
            }, 200);
        }
    }, 5000);
}

// Initialize dynamic effects after page load
window.addEventListener('load', function() {
    setTimeout(addDynamicEffects, 2000);
});