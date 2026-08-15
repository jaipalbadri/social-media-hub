// frontend/js/ui.js - UI utilities and rendering functions

class UIManager {
    constructor(feedElement) {
        this.feedElement = feedElement;
    }

    getPlatformLogo(platform) {
        const logos = {
            'mastodon': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.268 5.313c.35-2.615-.639-5.898-2.928-7.257-1.303-.822-6.822-1.285-6.822-1.285S9.331.644 6.608.629c-1.924-.03-3.210.492-4.501 2.084.526.326 1.063.852 1.567 1.364C5.229 3.851 5.830 5.402 5.054 7.37c-.38.946-.643 1.467-.643 1.467.248 1.434 1.271 2.847 3.010 2.837 1.685-.007 2.731-1.432 2.731-1.432s.373.552 1.178 1.288c.779.726 1.750 1.072 2.928.791.393-.097.961-.263 1.361-.51-.523 1.34-.923 2.923-1.102 4.318-.275 2.182-.693 4.284-.793 4.385-.1.1-.331.202-.651.202-.318 0-.551-.102-.652-.202-.1-.1-.518-2.203-.793-4.385-.179-1.395-.579-2.978-1.102-4.318.4.247.968.413 1.361.51 1.178.281 2.149-.065 2.928-.79.805-.737 1.178-1.289 1.178-1.289s1.046 1.425 2.731 1.432c1.74.01 2.762-1.403 3.01-2.837 0 0-.263-.521-.643-1.467-.776-1.968-.175-3.519 1.158-4.568.504-.512 1.041-1.038 1.567-1.364-1.291-1.592-2.577-2.114-4.501-2.084-2.723.015-5.5.657-5.5.657S3.926.661 2.627 1.484C.338 2.843-.647 6.128.353 8.743c.203.371.549.711.934 1.053-.575.565-1.127 1.228-1.579 1.993-.828 1.348-1.395 3.018-.788 4.564.607 1.546 2.405 2.577 4.411 2.577 1.52 0 2.633-.658 3.443-1.506.82.848 1.983 1.506 3.443 1.506 2.006 0 3.804-1.031 4.411-2.577.607-1.546.04-3.216-.788-4.564zm-9.104 5.735c-1.232 0-2.232-1.191-2.232-2.66s1-2.66 2.232-2.66c1.231 0 2.231 1.191 2.231 2.66s-1 2.66-2.231 2.66zm7.374 0c-1.232 0-2.232-1.191-2.232-2.66s1-2.66 2.232-2.66c1.231 0 2.231 1.191 2.231 2.66s-1 2.66-2.231 2.66z"/></svg>',
            'twitter': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
            'instagram': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.057-1.645.069-4.849.069-3.204 0-3.584-.012-4.849-.069-3.259-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.015-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM5.838 12a6.162 6.162 0 1112.324 0 6.162 6.162 0 01-12.324 0zM12 16a4 4 0 110-8 4 4 0 010 8zm4.965-10.322a1.44 1.44 0 112.881 0 1.44 1.44 0 01-2.881 0z"/></svg>',
            'facebook': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
            'reddit': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.385 4.859-7.181 4.859-3.796 0-7.182-2.165-7.182-4.859a3.5 3.5 0 0 1 .093-.654 1.757 1.757 0 0 1-1.08-1.615c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.216-.857 2.857-1.395 4.633-1.487l.856-4.561a.806.806 0 0 1 .694-.518l2.589.524c.287-.056.61.038.638.334.027.296-.181.481-.523.681l-.974.487.556 2.786c1.224.226 2.389.655 3.285 1.231.07-.461.425-.813.926-.813.608 0 1.1.492 1.1 1.1 0 .604-.492 1.1-1.1 1.1.568.744 1.074 1.58 1.42 2.496.353-.453.95-.75 1.623-.75 1.1 0 2 .9 2 2.001 0 1.1-.9 2-2 2-1.287 0-2.386-.767-2.882-1.9a6.74 6.74 0 0 1-1.02.28 6.704 6.704 0 0 1-.504 2.409l2.498.82c.44.146.64.585.493 1.025-.147.44-.586.64-1.025.493l-2.606-.847a6.994 6.994 0 0 1-8.496.001l-2.606.847c-.44.147-.878-.053-1.025-.493-.147-.44.053-.879.493-1.025l2.498-.82a6.704 6.704 0 0 1-.504-2.409 6.74 6.74 0 0 1-1.02-.28c-.496 1.133-1.595 1.9-2.882 1.9-1.1 0-2-.9-2-2 0-1.101.9-2.001 2-2.001.673 0 1.27.297 1.623.75.346-.916.852-1.752 1.42-2.496-1.1 0-2-1.1-2-2.001 0-1.1.9-2 2-2 .501 0 1.096.302 1.206.813.896-.576 2.061-1.005 3.285-1.231l.556-2.786-.974-.487c-.342-.2-.55-.385-.523-.681.027-.296.35-.39.638-.334l2.589-.524a.806.806 0 0 1 .694.518l.856 4.561c1.776.092 3.417.63 4.633 1.487-.31-.294-.745-.49-1.207-.49-.968 0-1.754.786-1.754 1.754 0 .829.635 1.516 1.46 1.726a3.026 3.026 0 0 1 .042.52c0 2.694-3.385 4.859-7.181 4.859-3.796 0-7.182-2.165-7.182-4.859 0-.178.015-.353.042-.52.825-.21 1.46-.897 1.46-1.726 0-.968-.786-1.754-1.754-1.754-.462 0-.897.196-1.207.49 1.216-.857 2.857-1.395 4.633-1.487l.856-4.561a.806.806 0 0 1 .694-.518l2.589.524c.287-.056.61.038.638.334.027.296-.181.481-.523.681l-.974.487.556 2.786c1.224.226 2.389.655 3.285 1.231.07-.461.425-.813.926-.813.608 0 1.1.492 1.1 1.1 0 .604-.492 1.1-1.1 1.1z"/></svg>',
            'bluesky': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565-.13 2.032-.241 3.128.273 4.828c1.833 5.973 5.205 12.568 6.495 13.828.52.507 1.531.482 2.768.08a15.3 15.3 0 0 1-1.296-3.356c-.466-2.19-1.425-4.817-1.425-4.817s.315.166.902.486c1.748.957 4.276 4.398 4.281 4.402.005-.004 2.533-3.445 4.281-4.402.587-.32.902-.486.902-.486s-.959 2.627-1.425 4.817a15.3 15.3 0 0 1-1.296 3.356c1.237.402 2.248.427 2.768-.08 1.29-1.26 4.662-7.855 6.495-13.828.514-1.7.403-2.796-.629-3.263-.659-.299-1.664-.621-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8z"/></svg>',
            'threads': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c6.627 0 12 5.373 12 12s-5.373 12-12 12S0 18.627 0 12 5.373 0 12 0m0 2c-5.514 0-10 4.486-10 10s4.486 10 10 10 10-4.486 10-10-4.486-10-10-10zm1 6c1.657 0 3 1.343 3 3s-1.343 3-3 3-3-1.343-3-3 1.343-3 3-3zm-2 8c0 .552-.448 1-1 1s-1-.448-1-1 .448-1 1-1 1 .448 1 1zm6 0c0 .552-.448 1-1 1s-1-.448-1-1 .448-1 1-1 1 .448 1 1z"/></svg>',
            'pixelfed': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>',
            'lemmy': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c6.627 0 12 5.373 12 12s-5.373 12-12 12S0 18.627 0 12 5.373 0 12 0m0 2.5c-5.238 0-9.5 4.262-9.5 9.5s4.262 9.5 9.5 9.5 9.5-4.262 9.5-9.5-4.262-9.5-9.5-9.5m-3 7a1.5 1.5 0 110 3 1.5 1.5 0 010-3m6 0a1.5 1.5 0 110 3 1.5 1.5 0 010-3m-3-3a1 1 0 11-2 0 1 1 0 012 0m3 0a1 1 0 11-2 0 1 1 0 012 0"/></svg>',
            'peertube': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>',
            'hackernews': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M0 24V0h24v24H0zM6.951 5.896l4.112 7.9v5.507h2.457v-5.507l4.051-7.9h-2.724l-2.859 5.375L9.674 5.896H6.951z"/></svg>',
        };
        return logos[platform.toLowerCase()] || '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/></svg>';
    }

    showLoadingState(message = 'Loading posts...') {
        this.feedElement.innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 300px; gap: 20px;">
                <div class="loading"></div>
                <h3 style="color: var(--text-secondary); font-weight: 500;">${message}</h3>
            </div>
        `;
    }

    showErrorState(message) {
        this.feedElement.innerHTML = `
            <div class="post" style="text-align: center; padding: 40px; border-left: 4px solid var(--error);">
                <div style="font-size: 48px; margin-bottom: 20px; color: var(--error);">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                </div>
                <h3 style="color: var(--text-primary); margin-bottom: 15px;">${message}</h3>
                <button onclick="location.reload()" style="padding: 12px 24px; background: var(--primary-gradient); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; transition: var(--transition); display: inline-flex; align-items: center; gap: 8px;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>
                    Try Again
                </button>
            </div>
        `;
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: var(--card-bg);
            color: var(--text-primary);
            padding: 12px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            border-left: 4px solid ${type === 'error' ? 'var(--error)' : type === 'warning' ? '#f59e0b' : 'var(--primary)'};
            animation: slideIn 0.3s ease-out forwards;
        `;
        
        toast.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()" style="background:none; border:none; color:var(--text-secondary); cursor:pointer;">&times;</button>
        `;
        
        document.body.appendChild(toast);
        
        // Add keyframes if not exists
        if (!document.getElementById('toast-style')) {
            const style = document.createElement('style');
            style.id = 'toast-style';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.3s ease-in';
            setTimeout(() => toast.remove(), 300);
        }, 5000);
    }

    clearFeed() {
        this.feedElement.innerHTML = '';
    }

    getAvatar(post) {
        // If post has a valid image avatar, use it (unless it's a dicebear one which we want to replace)
        // Actually, let's just use the random emoji/color approach as requested for a better look
        // unless it's a real user uploaded avatar (hard to distinguish sometimes, but let's try)
        
        // Generate consistent random color based on author name
        const colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD', 
            '#D4A5A5', '#9B59B6', '#3498DB', '#E67E22', '#2ECC71',
            '#F1C40F', '#1ABC9C', '#E74C3C', '#8E44AD', '#2C3E50'
        ];
        
        // Generate consistent emoji based on author name
        const emojis = [
            '🦊', '🐱', '🐶', '🦁', '🐯', '🐨', '🐼', '🐻', '🐰', '🐹',
            '🦄', '🐙', '🦑', '🦋', '🐝', '🐞', '🐠', '🐳', '🐬', '🦈',
            '🦖', '🦕', '🐉', '🐊', '🐢', '🦎', '🐍', '🦅', '🦉', '🦜',
            '🦩', '🦚', '🦃', '🦆', '🦢', '🕊️', '🐇', '🦝', '🦡', '🦦'
        ];
        
        const author = post.author || 'Anonymous';
        let hash = 0;
        for (let i = 0; i < author.length; i++) {
            hash = author.charCodeAt(i) + ((hash << 5) - hash);
        }
        
        const colorIndex = Math.abs(hash) % colors.length;
        const emojiIndex = Math.abs(hash) % emojis.length;
        
        const bgColor = colors[colorIndex];
        const emoji = emojis[emojiIndex];
        
        return `<div class="post-avatar" style="background: ${bgColor}; border: none; font-size: 24px;">${emoji}</div>`;
    }

    addPost(post, platform = 'mastodon') {
        const postElement = this.createPostElement(post, platform);
        this.feedElement.appendChild(postElement);
    }

    renderPosts(posts, platform = 'mastodon') {
        this.clearFeed();
        
        if (posts.length === 0) {
            this.feedElement.innerHTML = `
                <div class="post" style="text-align: center; padding: 40px; color: var(--text-secondary);">
                    <div style="margin-bottom: 15px;">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                    </div>
                    <p>No posts found. Try another platform or refresh.</p>
                </div>`;
            return;
        }
        
        posts.forEach((post, index) => {
            this.addPost(post, platform);
        });
    }

    createPostElement(post, platform) {
        const postElement = document.createElement('div');
        postElement.className = 'post';
        postElement.setAttribute('data-id', post.id);
        
        // Use content, fallback to title
        const fullContent = post.content || post.title || 'No content available';
        const displayContent = fullContent.length > 300 
            ? fullContent.substring(0, 300) + '...' 
            : fullContent;
        
        // const authorInitial = post.author ? post.author.charAt(0).toUpperCase() : '•';
        
        let imageHtml = '';
        if (post.image) {
            // Improved image handling with fallback
            imageHtml = `
                <div class="post-media">
                    <img src="${post.image}" 
                         alt="Post image" 
                         class="post-image" 
                         onerror="this.onerror=null; this.src='https://placehold.co/600x400/252b42/9ca3af?text=Image+Unavailable'; this.classList.add('image-error');">
                </div>`;
        }
        
        // Map backend field names to UI field names
        const likes = post.upvotes || post.likes || 0;
        const comments = post.replies || post.comments || 0;
        const shares = post.reblogs || post.shares || 0;
        
        // Icons
        const icons = {
            like: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>',
            comment: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>',
            share: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 4v6h-6"></path><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>',
            summarize: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>',
            translate: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>',
            undo: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"></path><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"></path></svg>',
            menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>'
        };
        
        const html = `
            <div class="post-container">
                <!-- Post Header (Avatar + Author Info) -->
                <div class="post-header">
                    ${this.getAvatar(post)}
                    <div class="post-meta">
                        <div class="post-author">${post.author || 'Anonymous'}</div>
                        <div class="post-platform-badge">
                            <span class="platform-logo">${this.getPlatformLogo(platform)}</span>
                            <span>${platform.toUpperCase()}</span>
                        </div>
                    </div>
                    <div class="post-menu">${icons.menu}</div>
                </div>
                
                <!-- Post Content -->
                <div class="post-content-wrapper">
                    <div class="post-content">${this.escapeHtml(displayContent)}</div>
                    ${imageHtml}
                </div>
                
                <!-- Post Stats (Likes, Comments, Shares) -->
                <div class="post-engagement">
                    <div class="engagement-stats">
                        <span class="stat-item"><span class="stat-icon">${icons.like}</span> ${likes}</span>
                        <span class="stat-item"><span class="stat-icon">${icons.comment}</span> ${comments}</span>
                        <span class="stat-item"><span class="stat-icon">${icons.share}</span> ${shares}</span>
                    </div>
                </div>
                
                <!-- Post Actions -->
                <div class="post-actions">
                    <button class="action-btn like-btn" title="Like this post">
                        <span class="action-icon">${icons.like}</span>
                        <span class="action-label">Like</span>
                    </button>
                    <button class="action-btn comment-btn" title="Comment on this post">
                        <span class="action-icon">${icons.comment}</span>
                        <span class="action-label">Comment</span>
                    </button>
                    <button class="action-btn share-btn" title="Share this post">
                        <span class="action-icon">${icons.share}</span>
                        <span class="action-label">Share</span>
                    </button>
                    <button class="action-btn ai-btn summarize-btn" data-post-id="${post.id}" title="Summarize this post">
                        <span class="action-icon">${icons.summarize}</span>
                        <span class="action-label">Summarize</span>
                    </button>
                    <button class="action-btn ai-btn translate-btn" data-post-id="${post.id}" title="Translate this post">
                        <span class="action-icon">${icons.translate}</span>
                        <span class="action-label">Translate</span>
                    </button>
                    <button class="action-btn ai-btn undo-btn" data-post-id="${post.id}" title="Undo changes" style="display: none;">
                        <span class="action-icon">${icons.undo}</span>
                        <span class="action-label">Undo</span>
                    </button>
                </div>
            </div>
        `;
        
        postElement.innerHTML = html;
        
        // Attach event listeners for action buttons
        const summarizeBtn = postElement.querySelector('.summarize-btn');
        const translateBtn = postElement.querySelector('.translate-btn');
        const undoBtn = postElement.querySelector('.undo-btn');
        
        if (summarizeBtn) {
            summarizeBtn.addEventListener('click', () => {
                if (window.appManager) {
                    window.appManager.summarizePost(post.id);
                }
            });
        }
        
        if (translateBtn) {
            translateBtn.addEventListener('click', () => {
                if (window.appManager) {
                    window.appManager.translatePost(post.id);
                }
            });
        }
        
        if (undoBtn) {
            undoBtn.addEventListener('click', () => {
                if (window.appManager) {
                    window.appManager.restorePostContent(post.id);
                    undoBtn.style.display = 'none';
                }
            });
        }
        
        return postElement;
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    showSummary(postId, summary) {
        const postElement = document.querySelector(`[data-id="${postId}"]`);
        if (!postElement) return;
        
        // Remove loading spinner
        const loadingDiv = postElement.querySelector('.ai-loading');
        if (loadingDiv) {
            loadingDiv.remove();
        }
        
        // Remove any existing summary
        const existingSummary = postElement.querySelector('.ai-summary');
        if (existingSummary) {
            existingSummary.remove();
        }
        
        let summaryDiv = document.createElement('div');
        summaryDiv.className = 'ai-summary';
        summaryDiv.innerHTML = `
            <div style="background: rgba(76, 175, 80, 0.1); border-left: 3px solid #4caf50; padding: 12px; border-radius: 8px; margin-top: 15px; animation: slideInRight 0.5s ease-out;">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4caf50" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                    <strong style="color: #4caf50;">Summary</strong>
                </div>
                <p style="color: var(--text-secondary); font-size: 0.9rem; line-height: 1.5;">${this.escapeHtml(summary)}</p>
            </div>
        `;
        postElement.appendChild(summaryDiv);
        
        // Show undo button
        this.showUndoButton(postId);
    }

    showTranslation(postId, translation) {
        const postElement = document.querySelector(`[data-id="${postId}"]`);
        if (!postElement) return;
        
        // Remove loading spinner
        const loadingDiv = postElement.querySelector('.ai-loading');
        if (loadingDiv) {
            loadingDiv.remove();
        }
        
        // Store original content if not already stored
        if (!postElement.dataset.originalContent) {
            const contentElement = postElement.querySelector('.post-content');
            if (contentElement) {
                postElement.dataset.originalContent = contentElement.textContent;
            }
        }
        
        // Replace post content with translation
        const contentElement = postElement.querySelector('.post-content');
        if (contentElement) {
            // Add animation class
            contentElement.classList.add('translate-animate');
            contentElement.textContent = translation;
        }
        
        // Mark post as translated
        postElement.dataset.isTranslated = 'true';
        
        // Show undo button
        this.showUndoButton(postId);
    }

    showUndoButton(postId) {
        const postElement = document.querySelector(`[data-id="${postId}"]`);
        if (!postElement) return;
        
        const undoBtn = postElement.querySelector('.undo-btn');
        if (undoBtn) {
            undoBtn.style.display = 'flex';
        }
    }

    showError(postId, errorMessage) {
        const postElement = document.querySelector(`[data-id="${postId}"]`);
        if (postElement) {
            const errorDiv = document.createElement('div');
            errorDiv.style.cssText = 'background: rgba(244, 67, 54, 0.1); color: #f44336; padding: 12px; border-radius: 8px; margin-top: 15px; font-size: 0.9rem; display: flex; align-items: center; gap: 8px;';
            errorDiv.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                <span>${errorMessage}</span>
            `;
            postElement.appendChild(errorDiv);
        }
    }

    showSummaryLoading(postId) {
        const postElement = document.querySelector(`[data-id="${postId}"]`);
        if (postElement) {
            const loadingDiv = document.createElement('div');
            loadingDiv.className = 'ai-loading';
            loadingDiv.innerHTML = '<div class="loading" style="width: 20px; height: 20px; margin: 0 auto;"></div>';
            postElement.appendChild(loadingDiv);
        }
    }

    showTranslationLoading(postId) {
        const postElement = document.querySelector(`[data-id="${postId}"]`);
        if (postElement) {
            const loadingDiv = document.createElement('div');
            loadingDiv.className = 'ai-loading';
            loadingDiv.innerHTML = `
                <div class="translation-loader">
                    <div class="translation-dots">
                        <div class="translation-dot"></div>
                        <div class="translation-dot"></div>
                        <div class="translation-dot"></div>
                    </div>
                    <span>Translating...</span>
                </div>
            `;
            postElement.appendChild(loadingDiv);
        }
    }

    restorePostContent(postId) {
        const postElement = document.querySelector(`[data-id="${postId}"]`);
        if (!postElement) return;
        
        // Remove loading spinner
        const loadingDiv = postElement.querySelector('.ai-loading');
        if (loadingDiv) {
            loadingDiv.remove();
        }
        
        // Remove any ai-summary
        const aiSummary = postElement.querySelector('.ai-summary');
        if (aiSummary) aiSummary.remove();
        
        // Restore translated content if it was translated
        if (postElement.dataset.isTranslated === 'true' && postElement.dataset.originalContent) {
            const contentElement = postElement.querySelector('.post-content');
            if (contentElement) {
                contentElement.classList.remove('translate-animate');
                contentElement.textContent = postElement.dataset.originalContent;
            }
            postElement.dataset.isTranslated = 'false';
        }
        
        // Hide undo button
        const undoBtn = postElement.querySelector('.undo-btn');
        if (undoBtn) {
            undoBtn.style.display = 'none';
        }
    }

    backendConnectionError() {
        this.feedElement.innerHTML = `
            <div class="post" style="text-align: center; padding: 40px;">
                <div style="font-size: 48px; margin-bottom: 20px;">🔌</div>
                <h3 style="color: var(--text-primary); margin-bottom: 15px;">Backend Connection Error</h3>
                <p style="color: var(--text-secondary); margin-bottom: 20px;">Cannot connect to the backend server. Please ensure it's running on http://localhost:3000</p>
                <button onclick="location.reload()" style="padding: 12px 24px; background: var(--primary-gradient); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; transition: var(--transition);">
                    Retry Connection
                </button>
            </div>
        `;
    }
}

// Create global UI manager instance
const uiManager = new UIManager(document.getElementById('feed'));
