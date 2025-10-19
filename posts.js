// 007 GANG Posts System

let posts = JSON.parse(localStorage.getItem('gang_posts') || '[]');
let currentPostId = null;

// Initialize posts system
document.addEventListener('DOMContentLoaded', function() {
    loadPosts();
    
    // Handle Enter key in comment input
    document.getElementById('comment-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addComment();
        }
    });
});

// Load and display posts
function loadPosts() {
    const container = document.getElementById('posts-container');
    
    if (posts.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12">
                <div class="text-6xl mb-4">📢</div>
                <h3 class="text-2xl font-bold mb-2">لا توجد إعلانات حتى الآن</h3>
                <p class="text-gray-400">تابعنا لترى أحدث الإعلانات والأخبار</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = posts.map(post => `
        <div class="post-card p-6 rounded-lg cursor-pointer priority-${post.priority}" onclick="openPostModal(${post.id})">
            <div class="flex justify-between items-start mb-4">
                <div class="flex-1">
                    <h3 class="text-2xl font-bold mb-2 ${getPriorityColor(post.priority)}">${post.title}</h3>
                    <div class="flex items-center space-x-4 text-sm text-gray-400 mb-3">
                        <span>بواسطة: ${post.author}</span>
                        <span>${new Date(post.timestamp).toLocaleDateString('ar-EG')}</span>
                        <span class="${getPriorityBadge(post.priority)}">${getPriorityText(post.priority)}</span>
                    </div>
                </div>
                <div class="text-2xl">${getPriorityIcon(post.priority)}</div>
            </div>
            
            <p class="text-gray-300 mb-4 leading-relaxed">${truncateText(post.content, 150)}</p>
            
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-4 text-sm text-gray-400">
                    <span class="flex items-center space-x-1">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                        </svg>
                        <span>${post.comments.length}</span>
                    </span>
                    <span>👍 ${post.reactions['👍'] || 0}</span>
                    <span>❤️ ${post.reactions['❤️'] || 0}</span>
                    <span>🔥 ${post.reactions['🔥'] || 0}</span>
                </div>
                <span class="text-red-500 font-bold">عرض التفاصيل</span>
            </div>
        </div>
    `).join('');
}

// Modal Functions
function openPostModal(postId) {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    
    currentPostId = postId;
    
    // Update modal content
    document.getElementById('modal-title').textContent = post.title;
    document.getElementById('modal-content').innerHTML = `
        <div class="mb-4">
            <div class="flex items-center space-x-4 text-sm text-gray-400 mb-3">
                <span>بواسطة: ${post.author}</span>
                <span>${new Date(post.timestamp).toLocaleString('ar-EG')}</span>
                <span class="${getPriorityBadge(post.priority)}">${getPriorityText(post.priority)}</span>
            </div>
        </div>
        <p class="text-white leading-relaxed whitespace-pre-wrap">${post.content}</p>
    `;
    
    // Update reactions
    updateReactionsDisplay(post.reactions);
    
    // Load comments
    loadComments(post.comments);
    
    // Show modal
    document.getElementById('post-modal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closePostModal() {
    document.getElementById('post-modal').classList.add('hidden');
    document.body.style.overflow = 'auto';
    currentPostId = null;
}

// Comments Functions
function loadComments(comments) {
    const container = document.getElementById('modal-comments');
    
    if (comments.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-center">لا توجد تعليقات حتى الآن</p>';
        return;
    }
    
    container.innerHTML = comments.map(comment => `
        <div class="comment-card">
            <div class="flex justify-between items-center mb-2">
                <span class="font-bold text-red-400">${comment.author}</span>
                <span class="text-xs text-gray-400">${new Date(comment.timestamp).toLocaleString('ar-EG')}</span>
            </div>
            <p class="text-white">${comment.content}</p>
        </div>
    `).join('');
}

function addComment() {
    const input = document.getElementById('comment-input');
    const content = input.value.trim();
    
    if (!content || !currentPostId) return;
    
    const post = posts.find(p => p.id === currentPostId);
    if (!post) return;
    
    // Generate a random username for the commenter
    const randomNames = ['لاعب', 'محارب', 'عضو', 'صديق', 'GAMER', 'WARRIOR', 'PLAYER', 'FRIEND'];
    const randomName = randomNames[Math.floor(Math.random() * randomNames.length)] + Math.floor(Math.random() * 1000);
    
    const comment = {
        id: Date.now(),
        author: randomName,
        content: content,
        timestamp: new Date().toISOString()
    };
    
    post.comments.push(comment);
    savePosts();
    
    // Reload comments
    loadComments(post.comments);
    
    // Clear input
    input.value = '';
    
    // Update posts display
    loadPosts();
}

// Reactions Functions
function addReaction(emoji) {
    if (!currentPostId) return;
    
    const post = posts.find(p => p.id === currentPostId);
    if (!post) return;
    
    // Initialize reactions object if it doesn't exist
    if (!post.reactions) {
        post.reactions = {};
    }
    
    // Toggle reaction
    if (post.reactions[emoji]) {
        post.reactions[emoji]++;
    } else {
        post.reactions[emoji] = 1;
    }
    
    savePosts();
    updateReactionsDisplay(post.reactions);
    loadPosts();
}

function updateReactionsDisplay(reactions) {
    const emojis = ['👍', '❤️', '🔥', '💪', '🎯'];
    
    emojis.forEach(emoji => {
        const element = document.getElementById(`reaction-${emoji}`);
        if (element) {
            element.textContent = reactions[emoji] || 0;
        }
    });
}

// Utility Functions
function getPriorityColor(priority) {
    switch(priority) {
        case 'urgent': return 'text-red-500';
        case 'important': return 'text-yellow-500';
        default: return 'text-white';
    }
}

function getPriorityBadge(priority) {
    switch(priority) {
        case 'urgent': return 'bg-red-600 text-white px-2 py-1 rounded text-xs';
        case 'important': return 'bg-yellow-600 text-black px-2 py-1 rounded text-xs';
        default: return 'bg-gray-600 text-white px-2 py-1 rounded text-xs';
    }
}

function getPriorityText(priority) {
    switch(priority) {
        case 'urgent': return 'عاجل';
        case 'important': return 'مهم';
        default: return 'عادي';
    }
}

function getPriorityIcon(priority) {
    switch(priority) {
        case 'urgent': return '🚨';
        case 'important': return '⚠️';
        default: return '📢';
    }
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function savePosts() {
    localStorage.setItem('gang_posts', JSON.stringify(posts));
}

// Close modal when clicking outside
document.getElementById('post-modal').addEventListener('click', function(e) {
    if (e.target === this) {
        closePostModal();
    }
});

// Handle Escape key to close modal
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && currentPostId) {
        closePostModal();
    }
});

// Auto-refresh posts every 30 seconds
setInterval(() => {
    const newPosts = JSON.parse(localStorage.getItem('gang_posts') || '[]');
    if (JSON.stringify(newPosts) !== JSON.stringify(posts)) {
        posts = newPosts;
        loadPosts();
    }
}, 30000);