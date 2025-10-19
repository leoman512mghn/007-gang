// 007 GANG Admin System

// Admin Authentication
const ADMIN_USERS = {
    'Leo': 'gang123',
    'abyussef': 'gang456',
    'dark': 'gang789'
};

let currentAdmin = null;
let posts = JSON.parse(localStorage.getItem('gang_posts') || '[]');
let adminMessages = JSON.parse(localStorage.getItem('admin_messages') || '[]');

// Initialize admin system
document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    loadAdminChat();
    loadPublishedPosts();
});

// Authentication Functions
function checkAuthStatus() {
    const savedAdmin = localStorage.getItem('current_admin');
    if (savedAdmin && ADMIN_USERS[savedAdmin]) {
        currentAdmin = savedAdmin;
        showDashboard();
    }
}

function login(username, password) {
    if (ADMIN_USERS[username] && ADMIN_USERS[username] === password) {
        currentAdmin = username;
        localStorage.setItem('current_admin', username);
        localStorage.setItem('last_login', new Date().toISOString());
        showDashboard();
        return true;
    }
    return false;
}

function logout() {
    currentAdmin = null;
    localStorage.removeItem('current_admin');
    showLogin();
}

function showLogin() {
    document.getElementById('login-section').classList.remove('hidden-section');
    document.getElementById('dashboard-section').classList.add('hidden-section');
}

function showDashboard() {
    document.getElementById('login-section').classList.add('hidden-section');
    document.getElementById('dashboard-section').classList.remove('hidden-section');
    updateAdminInfo();
}

function updateAdminInfo() {
    if (currentAdmin) {
        document.getElementById('admin-name').textContent = currentAdmin;
        document.getElementById('last-login').textContent = new Date(localStorage.getItem('last_login')).toLocaleString('ar-EG');
        document.getElementById('posts-count').textContent = posts.length;
    }
}

// Login Form Handler
document.getElementById('admin-login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('admin-username').value;
    const password = document.getElementById('admin-password').value;
    const loginMessage = document.getElementById('login-message');
    
    if (login(username, password)) {
        showFormMessage(loginMessage, 'تم تسجيل الدخول بنجاح!', 'success');
        document.getElementById('admin-login-form').reset();
    } else {
        showFormMessage(loginMessage, 'اسم المستخدم أو كلمة المرور غير صحيحة!', 'error');
        shakeForm('admin-login-form');
    }
});

// Post Form Handler
document.getElementById('post-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const title = document.getElementById('post-title').value;
    const content = document.getElementById('post-content').value;
    const priority = document.getElementById('post-priority').value;
    const postMessage = document.getElementById('post-message');
    
    const post = {
        id: Date.now(),
        title: title,
        content: content,
        priority: priority,
        author: currentAdmin,
        timestamp: new Date().toISOString(),
        comments: [],
        reactions: {}
    };
    
    posts.unshift(post);
    savePosts();
    
    // Send to Discord
    sendPostToDiscord(post);
    
    // Update UI
    loadPublishedPosts();
    updateAdminInfo();
    document.getElementById('post-form').reset();
    
    showFormMessage(postMessage, 'تم نشر الإعلان بنجاح!', 'success');
});

// Post Management
function savePosts() {
    localStorage.setItem('gang_posts', JSON.stringify(posts));
}

function loadPublishedPosts() {
    const container = document.getElementById('published-posts');
    
    if (posts.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-center">لا توجد منشورات حتى الآن</p>';
        return;
    }
    
    container.innerHTML = posts.map(post => `
        <div class="post-card p-4 rounded-lg">
            <div class="flex justify-between items-start mb-3">
                <div>
                    <h4 class="text-lg font-bold ${getPriorityColor(post.priority)}">${post.title}</h4>
                    <p class="text-sm text-gray-400">بواسطة: ${post.author} - ${new Date(post.timestamp).toLocaleString('ar-EG')}</p>
                </div>
                <div class="flex space-x-2">
                    <button onclick="editPost(${post.id})" class="text-blue-500 hover:text-blue-400">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                    </button>
                    <button onclick="deletePost(${post.id})" class="text-red-500 hover:text-red-400">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                </div>
            </div>
            <p class="text-gray-300 mb-3">${post.content}</p>
            <div class="flex items-center space-x-4 text-sm text-gray-400">
                <span>💬 ${post.comments.length} تعليقات</span>
                <span>👍 ${post.reactions['👍'] || 0}</span>
                <span>❤️ ${post.reactions['❤️'] || 0}</span>
                <span>🔥 ${post.reactions['🔥'] || 0}</span>
            </div>
        </div>
    `).join('');
}

function deletePost(postId) {
    if (confirm('هل أنت متأكد من حذف هذا المنشور؟')) {
        posts = posts.filter(post => post.id !== postId);
        savePosts();
        loadPublishedPosts();
        updateAdminInfo();
    }
}

function editPost(postId) {
    const post = posts.find(p => p.id === postId);
    if (post) {
        document.getElementById('post-title').value = post.title;
        document.getElementById('post-content').value = post.content;
        document.getElementById('post-priority').value = post.priority;
        
        // Remove the post and let admin create a new one
        deletePost(postId);
    }
}

// Admin Chat System
function loadAdminChat() {
    const chatContainer = document.getElementById('admin-chat');
    
    if (adminMessages.length === 0) {
        chatContainer.innerHTML = '<p class="text-gray-400 text-center p-4">لا توجد رسائل حتى الآن</p>';
        return;
    }
    
    chatContainer.innerHTML = adminMessages.map(msg => `
        <div class="chat-message">
            <div class="flex justify-between items-center mb-1">
                <span class="font-bold text-red-400">${msg.author}</span>
                <span class="text-xs text-gray-400">${new Date(msg.timestamp).toLocaleTimeString('ar-EG')}</span>
            </div>
            <p class="text-white">${msg.content}</p>
        </div>
    `).join('');
    
    // Scroll to bottom
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function sendMessage() {
    const input = document.getElementById('chat-input');
    const content = input.value.trim();
    
    if (!content || !currentAdmin) return;
    
    const message = {
        id: Date.now(),
        author: currentAdmin,
        content: content,
        timestamp: new Date().toISOString()
    };
    
    adminMessages.push(message);
    localStorage.setItem('admin_messages', JSON.stringify(adminMessages));
    
    input.value = '';
    loadAdminChat();
}

// Handle Enter key in chat
document.getElementById('chat-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Discord Integration
async function sendPostToDiscord(post) {
    const webhookUrl = 'https://discord.com/api/webhooks/1425391308146737202/1JfPEeLWOBMFudFS63jOHDzKfGFRP67qjkUE3slMptFiFasgJROIzXQeSsJZmSCmFAbT';
    
    const embed = {
        title: `📢 ${post.title}`,
        description: post.content,
        color: getPriorityColorCode(post.priority),
        timestamp: post.timestamp,
        author: {
            name: `منشور من: ${post.author}`,
            icon_url: 'https://cdn.discordapp.com/embed/avatars/0.png'
        },
        footer: {
            text: "007 GANG Admin System"
        },
        fields: [
            {
                name: "الأولوية",
                value: getPriorityText(post.priority),
                inline: true
            },
            {
                name: "الوقت",
                value: new Date(post.timestamp).toLocaleString('ar-EG'),
                inline: true
            }
        ]
    };
    
    const payload = {
        embeds: [embed],
        content: `@everyone 📢 إعلان جديد من 007 GANG!`
    };
    
    try {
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
        
        console.log('Post sent to Discord successfully');
    } catch (error) {
        console.error('Error sending to Discord:', error);
    }
}

// Utility Functions
function getPriorityColor(priority) {
    switch(priority) {
        case 'urgent': return 'text-red-500';
        case 'important': return 'text-yellow-500';
        default: return 'text-white';
    }
}

function getPriorityColorCode(priority) {
    switch(priority) {
        case 'urgent': return 16711680; // Red
        case 'important': return 16776960; // Yellow
        default: return 3447003; // Gray
    }
}

function getPriorityText(priority) {
    switch(priority) {
        case 'urgent': return '🚨 عاجل';
        case 'important': return '⚠️ مهم';
        default: return '📝 عادي';
    }
}

function showFormMessage(element, message, type) {
    element.textContent = message;
    element.className = `mt-4 text-center ${type === 'success' ? 'text-green-500' : 'text-red-500'}`;
    element.classList.remove('hidden');
    
    setTimeout(() => {
        element.classList.add('hidden');
    }, 5000);
}

function shakeForm(formId) {
    const form = document.getElementById(formId);
    form.classList.add('shake');
    setTimeout(() => {
        form.classList.remove('shake');
    }, 500);
}

function previewPost() {
    const title = document.getElementById('post-title').value;
    const content = document.getElementById('post-content').value;
    const priority = document.getElementById('post-priority').value;
    
    if (!title || !content) {
        alert('يرجى ملء عنوان ومحتوى المنشور');
        return;
    }
    
    const preview = `
        === معاينة المنشور ===
        
        العنوان: ${title}
        الأولوية: ${getPriorityText(priority)}
        المحتوى:
        ${content}
        
        ===================
    `;
    
    alert(preview);
}

// Quick Actions
function clearAllPosts() {
    if (confirm('هل أنت متأكد من مسح جميع المنشورات؟ هذا الإجراء لا يمكن التراجع عنه.')) {
        posts = [];
        savePosts();
        loadPublishedPosts();
        updateAdminInfo();
        alert('تم مسح جميع المنشورات');
    }
}

function exportData() {
    const data = {
        posts: posts,
        adminMessages: adminMessages,
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `007-gang-data-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}