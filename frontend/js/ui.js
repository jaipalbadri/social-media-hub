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
            'reddit': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.385 4.859-7.181 4.859-3.796 0-7.182-2.165-7.182-4.859a3.5 3.5 0 0 1 .093-.654 1.757 1.757 0 0 1-1.08-1.615c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.216-.857 2.857-1.395 4.633-1.487l.856-4.561a.806.806 0 0 1 .694-.518l2.589.524c.287-.056.61.038.638.334.027.296-.181.481-.523.681l-.974.487.556 2.786c1.224.226 2.389.655 3.285 1.231.07-.461.425-.813.926-.813.608 0 1.1.492 1.1 1.1 0 .604-.492 1.1-1.1 1.1z"/></svg>',
            'bluesky': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565-.13 2.032-.241 3.128.273 4.828c1.833 5.973 5.205 12.568 6.495 13.828.52.507 1.531.482 2.768.08a15.3 15.3 0 0 1-1.296-3.356c-.466-2.19-1.425-4.817-1.425-4.817s.315.166.902.486c1.748.957 4.276 4.398 4.281 4.402.005-.004 2.533-3.445 4.281-4.402.587-.32.902-.486.902-.486s-.959 2.627-1.425 4.817a15.3 15.3 0 0 1-1.296 3.356c1.237.402 2.248.427 2.768-.08 1.29-1.26 4.662-7.855 6.495-13.828.514-1.7.403-2.796-.629-3.263-.659-.299-1.664-.621-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8z"/></svg>',
            'threads': '<svg viewBox="0 0 192 192" fill="currentColor"><path d="M141.537 88.988a66.667 66.667 0 0 0-2.518-1.143c-1.482-27.307-16.403-42.94-41.457-43.1h-.34c-14.986 0-27.449 6.396-35.12 18.036l13.779 9.452c5.73-8.695 14.724-10.548 21.348-10.548h.229c8.248.053 14.474 2.452 18.502 7.13 2.932 3.405 4.893 8.111 5.864 14.05-7.314-1.242-15.224-1.626-23.68-1.14-23.82 1.371-39.134 15.264-38.105 34.568.522 9.792 5.4 18.216 13.735 23.719 7.047 4.652 16.124 6.927 25.557 6.412 12.458-.683 22.231-5.436 29.049-14.127 5.178-6.6 8.453-15.153 9.899-25.93 5.937 3.583 10.337 8.298 12.767 13.966 4.132 9.635 4.373 25.468-8.546 38.376-11.319 11.308-24.925 16.2-45.488 16.35-22.809-.169-40.06-7.484-51.275-21.742C34.073 138.016 28.666 120.731 28.428 96c.238-24.731 5.645-42.016 16.094-55.369C55.738 26.373 72.989 19.058 95.798 18.89c22.947.169 40.56 7.484 52.387 21.744 5.742 7.07 10.066 15.976 12.94 26.57l16.055-4.199c-3.509-12.999-9.198-24.224-17.02-33.433C143.417 11.471 121.409 2.187 95.84 2H95.798C70.268 2.187 48.604 11.471 33.18 28.603 19.329 44.024 12.146 65.339 11.891 96c.255 30.661 7.438 51.976 21.289 67.397C48.604 180.529 70.268 189.813 95.798 190h.042c22.809-.17 38.86-6.12 52.004-19.254 17.122-17.109 16.617-38.39 10.97-51.449-4.085-9.537-11.99-17.265-22.277-21.31zm-30.108 37.65c-5.36 6.316-13.22 9.578-23.359 9.707-8.621.1-15.687-2.427-19.478-6.87-2.993-3.459-4.362-7.97-3.853-12.574.897-8.131 8.148-14.037 22.046-16.198 7.638-1.2 16.107-1.454 24.174-.764 1.234.104 2.435.224 3.596.357-1.016 10.086-5.003 16.872-9.126 26.342z"/></svg>',
            'pixelfed': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>',
            'lemmy': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c6.627 0 12 5.373 12 12s-5.373 12-12 12S0 18.627 0 12 5.373 0 12 0m0 2.5c-5.238 0-9.5 4.262-9.5 9.5s4.262 9.5 9.5 9.5 9.5-4.262 9.5-9.5-4.262-9.5-9.5-9.5m-3 7a1.5 1.5 0 110 3 1.5 1.5 0 010-3m6 0a1.5 1.5 0 110 3 1.5 1.5 0 010-3m-3-3a1 1 0 11-2 0 1 1 0 012 0m3 0a1 1 0 11-2 0 1 1 0 012 0"/></svg>',
            'peertube': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>',
            'youtube': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
            'hackernews': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M0 24V0h24v24H0zM6.951 5.896l4.112 7.9v5.507h2.457v-5.507l4.051-7.9h-2.724l-2.859 5.375L9.674 5.896H6.951z"/></svg>',
        };
        return logos[platform.toLowerCase()] || '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/></svg>';
    }

    showLoadingState(message = 'Loading posts...') {
        this.feedElement.innerHTML = `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 300px; gap: 20px;">
                <div class="loading"></div>
                <p style="color: var(--text-secondary); font-size: 14px; font-weight: 500;">${message}</p>
            </div>
        `;
    }

    showErrorState(message) {
        this.feedElement.innerHTML = `
            <div style="text-align: center; padding: 48px 24px; color: var(--text-secondary);">
                <div style="font-size: 48px; margin-bottom: 16px;">⚠️</div>
                <h3 style="color: var(--text-primary); margin-bottom: 12px; font-size: 18px;">${message}</h3>
                <button onclick="location.reload()" style="margin-top: 16px; padding: 10px 24px; background: var(--primary-gradient); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; font-family: inherit; font-weight: 600;">
                    Try Again
                </button>
            </div>
        `;
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        const borderColor = type === 'error' ? 'var(--error)' : type === 'warning' ? 'var(--warning)' : 'var(--primary)';
        toast.style.cssText = `
            position: fixed;
            bottom: 24px;
            right: 24px;
            background: var(--card-bg);
            color: var(--text-primary);
            padding: 14px 20px;
            border-radius: 10px;
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 10px;
            border-left: 4px solid ${borderColor};
            animation: slideInToast 0.3s ease-out forwards;
            font-size: 14px;
            font-weight: 500;
            min-width: 240px;
            max-width: 380px;
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
        `;
        
        toast.innerHTML = `
            <span style="flex:1;">${message}</span>
            <button onclick="this.parentElement.remove()" style="background:none; border:none; color:var(--text-secondary); cursor:pointer; font-size:18px; line-height:1; padding: 0 0 0 8px;">&times;</button>
        `;
        
        document.body.appendChild(toast);
        
        // Add keyframes if not exists
        if (!document.getElementById('toast-style')) {
            const style = document.createElement('style');
            style.id = 'toast-style';
            style.textContent = `
                @keyframes slideInToast {
                    from { transform: translateX(110%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(110%)';
            toast.style.transition = 'all 0.3s ease-in';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    clearFeed() {
        this.feedElement.innerHTML = '';
    }

    getAvatar(post) {
        const colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD',
            '#D4A5A5', '#9B59B6', '#3498DB', '#E67E22', '#2ECC71',
            '#F1C40F', '#1ABC9C', '#E74C3C', '#8E44AD', '#2C3E50',
            '#16A085', '#27AE60', '#D35400', '#C0392B', '#7F8C8D'
        ];
        
        const emojis = [
            '🦊', '🐱', '🐶', '🦁', '🐯', '🐨', '🐼', '🐻', '🐰', '🐹',
            '🦄', '🐙', '🦑', '🦋', '🐝', '🐞', '🐠', '🐳', '🐬', '🦈',
            '🦖', '🦕', '🐉', '🐊', '🐢', '🦎', '🐍', '🦅', '🦉', '🦜'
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
        
        return `<div class="post-avatar" style="background: ${bgColor}20; border: 2px solid ${bgColor}40; font-size: 22px;">${emoji}</div>`;
    }

    addPost(post, platform = 'mastodon', prepend = false) {
        const postElement = this.createPostElement(post, platform);
        if (prepend) {
            this.feedElement.prepend(postElement);
        } else {
            this.feedElement.appendChild(postElement);
        }
    }

    renderPosts(posts, platform = 'mastodon') {
        this.clearFeed();
        
        if (!posts || posts.length === 0) {
            this.feedElement.innerHTML = `
                <div style="text-align: center; padding: 48px; color: var(--text-secondary);">
                    <div style="font-size: 48px; margin-bottom: 16px;">📭</div>
                    <p style="font-size: 15px;">No posts found. Try refreshing or switching platform.</p>
                </div>`;
            return;
        }
        
        const videos = this.getVideoCards();
        let videoIndex = 0;

        posts.forEach((post, index) => {
            this.addPost(post, platform);
            // Inject a video card after every 5th post
            if ((index + 1) % 5 === 0 && videoIndex < videos.length) {
                const videoCard = this.createVideoCard(videos[videoIndex % videos.length]);
                this.feedElement.appendChild(videoCard);
                videoIndex++;
            }
        });
    }

    getVideoCards() {
        // Social-media & digital-trends related YouTube videos (shuffle each call)
        const all = [
            { id: 'fLnMzPk_p_M',  title: 'Featured Video', channel: 'YouTube Creator', views: 'Trending', duration: '🔥' },
            { id: 'dQw4w9WgXcQ',  title: 'How Social Media Changed Communication', channel: 'Tech Insights', views: '2.4M views', duration: '8:47' },
            { id: 'KVmNEJ1b1',    title: 'The Rise of Decentralized Social Media', channel: 'Future Tech', views: '1.1M views', duration: '12:03' },
            { id: 'rTgj1HxmUbM', title: 'Mastodon vs Twitter: A Deep Dive', channel: 'OpenSource Hub', views: '890K views', duration: '15:22' },
            { id: 'tPEE9ZwTmy0', title: 'Reddit Culture & Community Explained', channel: 'Digital Culture', views: '3.2M views', duration: '10:15' },
            { id: 'W0DM5lcj6mw', title: 'How Bluesky Is Disrupting Social Networking', channel: 'TechRadar', views: '640K views', duration: '9:33' },
            { id: 'nfN1b6_8Bsg', title: 'The Future of Social Media: 2025 Trends', channel: 'Social Media Today', views: '1.8M views', duration: '14:10' },
            { id: 'dmc4n4e8UPI', title: 'Fediverse Explained: Mastodon, Lemmy & More', channel: 'The Fediverse', views: '520K views', duration: '11:45' },
            { id: 'mGC60XDrNHg', title: 'Instagram vs Pixelfed: Open Source Alternative', channel: 'Privacy Matters', views: '430K views', duration: '8:22' },
            { id: 'c0QP5bWyC1s', title: 'HackerNews: Inside the Tech Community', channel: 'Y Combinator', views: '970K views', duration: '7:58' },
            { id: '1FHkxh7QTXI', title: 'PeerTube: YouTube Alternative That Respects You', channel: 'Free Software', views: '310K views', duration: '13:04' },
        ];
        // Shuffle for variety on each load
        return [...all].sort(() => Math.random() - 0.5);
    }

    createVideoCard(video) {
        const card = document.createElement('div');
        card.className = 'post video-card';
        card.style.cssText = 'cursor:default;';

        // Use YouTube thumbnail as preview, open video on click
        const thumb = `https://img.youtube.com/vi/${video.id}/hqdefault.jpg`;
        const ytUrl = `https://www.youtube.com/watch?v=${video.id}`;

        card.innerHTML = `
            <div class="post-container">
                <!-- Video Card Label -->
                <div style="display:flex; align-items:center; gap:8px; padding:14px 20px 8px; border-bottom:1px solid var(--border-color);">
                    <span style="background:linear-gradient(135deg,#ff0000,#cc0000); color:#fff; font-size:10px; font-weight:700; padding:3px 10px; border-radius:20px; letter-spacing:0.5px; text-transform:uppercase;">📺 Recommended Video</span>
                    <span style="color:var(--text-secondary); font-size:12px; margin-left:auto;">${video.views}</span>
                </div>

                <!-- Thumbnail -->
                <div style="position:relative; overflow:hidden; background:#000; margin:0;">
                    <img src="${thumb}" 
                         alt="${this.escapeHtml(video.title)}"
                         style="width:100%; max-height:280px; object-fit:cover; display:block; opacity:0.9; transition:opacity 0.3s;"
                         onerror="this.src='https://placehold.co/680x280/1a1a2e/60a5fa?text=📺+Video'"
                         onmouseover="this.style.opacity='1'"
                         onmouseout="this.style.opacity='0.9'"
                    />
                    <!-- Play button overlay -->
                    <a href="${ytUrl}" target="_blank" rel="noopener noreferrer"
                       style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; text-decoration:none;">
                        <div style="width:64px; height:64px; background:rgba(255,0,0,0.9); border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 20px rgba(255,0,0,0.5); transition:transform 0.2s;" 
                             onmouseover="this.style.transform='scale(1.12)'" 
                             onmouseout="this.style.transform='scale(1)'">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
                        </div>
                    </a>
                    <!-- Duration badge -->
                    <span style="position:absolute; bottom:10px; right:12px; background:rgba(0,0,0,0.85); color:#fff; font-size:11px; font-weight:600; padding:2px 8px; border-radius:4px;">${video.duration}</span>
                </div>

                <!-- Video Info -->
                <div style="padding:14px 20px 16px;">
                    <a href="${ytUrl}" target="_blank" rel="noopener noreferrer"
                       style="font-size:15px; font-weight:700; color:var(--text-primary); text-decoration:none; line-height:1.4; display:block; margin-bottom:6px;">
                        ${this.escapeHtml(video.title)}
                    </a>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <span style="font-size:13px; color:var(--text-secondary); font-weight:500;">🎬 ${this.escapeHtml(video.channel)}</span>
                        <a href="${ytUrl}" target="_blank" rel="noopener noreferrer"
                           style="margin-left:auto; font-size:12px; font-weight:600; color:#ff0000; text-decoration:none; border:1px solid rgba(255,0,0,0.3); padding:4px 12px; border-radius:20px; transition:all 0.2s;"
                           onmouseover="this.style.background='rgba(255,0,0,0.08)'"
                           onmouseout="this.style.background='transparent'">
                            Watch on YouTube
                        </a>
                    </div>
                </div>
            </div>
        `;

        return card;
    }

    createPostElement(post, platform) {
        const postElement = document.createElement('div');
        postElement.className = 'post';
        postElement.setAttribute('data-id', String(post.id));
        postElement.setAttribute('data-platform', platform);
        
        const fullContent = post.content || post.title || (post.image ? 'Shared a photo' : 'No content available');
        const displayContent = fullContent.length > 500
            ? fullContent.substring(0, 500) + '...'
            : fullContent;
        
        let imageHtml = '';
        if (post.image) {
            imageHtml = `
                <div class="post-media">
                    <img src="${this.escapeHtml(post.image)}" 
                         alt="Post image" 
                         class="post-image" 
                         loading="lazy"
                         onerror="this.onerror=null; this.parentElement.style.display='none';">
                </div>`;
        }
        
        const likes = post.upvotes || post.likes || 0;
        const hasTextContent = Boolean(String(post.content || post.title || '').trim());
        const likedKey = `socialhub.likes.${encodeURIComponent(platform)}.${encodeURIComponent(post.id)}`;
        let isLiked = false;
        try {
            isLiked = localStorage.getItem(likedKey) === 'true';
        } catch (error) {
            console.warn('Could not restore local like state:', error);
        }
        const visibleLikes = likes + (isLiked ? 1 : 0);
        const comments = post.replies || post.comments || 0;
        const shares = post.reblogs || post.shares || 0;
        const timeAgo = post.timeAgo || '';
        const targetUrl = post.url && post.url !== '#' ? post.url : null;
        
        const icons = {
            like: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>',
            comment: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>',
            share: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg>',
            summarize: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>',
            translate: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>',
            undo: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"></path><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"></path></svg>',
            save: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"></path></svg>',
            menu: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>',
            link: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>'
        };

        const openLinkHtml = targetUrl
            ? `<a href="${targetUrl}" target="_blank" rel="noopener noreferrer" class="action-btn open-btn" title="Open original post" style="text-decoration:none; flex:1; min-width:70px;">
                   <span class="action-icon">${icons.link}</span>
                   <span class="action-label">Open</span>
               </a>`
            : '';
        
        const html = `
            <div class="post-container">
                <!-- Post Header -->
                <div class="post-header">
                    ${this.getAvatar(post)}
                    <div class="post-meta">
                        <div class="post-author">${this.escapeHtml(post.author || 'Anonymous')}</div>
                        <div class="post-meta-row">
                            <div class="post-platform-badge">
                                <span class="platform-logo">${this.getPlatformLogo(platform)}</span>
                                <span>${platform.toUpperCase()}</span>
                            </div>
                            ${timeAgo ? `<span class="post-time">${timeAgo}</span>` : ''}
                        </div>
                    </div>
                    <div class="post-menu" title="More options">${icons.menu}</div>
                </div>
                
                <!-- Post Content -->
                <div class="post-content-wrapper">
                    <div class="post-content">${this.escapeHtml(displayContent)}</div>
                    ${imageHtml}
                </div>
                
                <!-- Engagement Stats -->
                <div class="post-engagement">
                    <div class="engagement-stats">
                        <span class="stat-item"><span class="stat-icon">${icons.like}</span> ${visibleLikes.toLocaleString()}</span>
                        <span class="stat-item"><span class="stat-icon">${icons.comment}</span> ${comments.toLocaleString()}</span>
                        ${shares > 0 ? `<span class="stat-item"><span class="stat-icon">${icons.share}</span> ${shares.toLocaleString()}</span>` : ''}
                    </div>
                </div>
                
                <!-- Actions -->
                <div class="post-actions">
                    <button class="action-btn like-btn" data-post-id="${post.id}" title="Like this post">
                        <span class="action-icon">${icons.like}</span>
                        <span class="action-label">Like</span>
                    </button>
                    <button class="action-btn comment-btn" title="Comment">
                        <span class="action-icon">${icons.comment}</span>
                        <span class="action-label">Comment</span>
                    </button>
                    <button class="action-btn share-btn" title="Share" data-url="${targetUrl || ''}">
                        <span class="action-icon">${icons.share}</span>
                        <span class="action-label">Share</span>
                    </button>
                    <button class="action-btn save-btn${this.isPostSaved(platform, post.id) ? ' saved' : ''}" data-post-id="${post.id}" aria-pressed="${this.isPostSaved(platform, post.id)}" title="Save this post">
                        <span class="action-icon">${icons.save}</span>
                        <span class="action-label">${this.isPostSaved(platform, post.id) ? 'Saved' : 'Save'}</span>
                    </button>
                    <button class="action-btn summarize-btn" data-post-id="${post.id}" title="${hasTextContent ? 'AI Summarize' : 'Add post text to summarize'}" ${hasTextContent ? '' : 'disabled'}>
                        <span class="action-icon">${icons.summarize}</span>
                        <span class="action-label">Summarize</span>
                    </button>
                    <button class="action-btn translate-btn" data-post-id="${post.id}" title="${hasTextContent ? 'AI Translate' : 'Add post text to translate'}" ${hasTextContent ? '' : 'disabled'}>
                        <span class="action-icon">${icons.translate}</span>
                        <span class="action-label">Translate</span>
                    </button>
                    <button class="action-btn undo-btn" data-post-id="${post.id}" title="Undo AI changes" style="display: none;">
                        <span class="action-icon">${icons.undo}</span>
                        <span class="action-label">Undo</span>
                    </button>
                    ${openLinkHtml}
                </div>
            </div>
        `;
        
        postElement.innerHTML = html;
        
        // Like button toggle
        const likeBtn = postElement.querySelector('.like-btn');
        if (likeBtn) {
            if (isLiked) likeBtn.classList.add('liked');
            likeBtn.addEventListener('click', () => {
                const nextLiked = !likeBtn.classList.contains('liked');
                likeBtn.classList.toggle('liked', nextLiked);
                const statIcon = postElement.querySelector('.engagement-stats .stat-item:first-child');
                if (statIcon) {
                    const currentCount = parseInt(statIcon.textContent.replace(/[^0-9]/g, '')) || likes;
                    const newCount = currentCount + (nextLiked ? 1 : -1);
                    statIcon.innerHTML = `<span class="stat-icon">${icons.like}</span> ${Math.max(0, newCount).toLocaleString()}`;
                }
                try {
                    if (nextLiked) localStorage.setItem(likedKey, 'true');
                    else localStorage.removeItem(likedKey);
                } catch (error) {
                    console.error('Could not save local like state:', error);
                    this.showToast('Like changed, but could not be saved on this device.', 'error');
                }
            });
        }

        // Comments on fetched posts must be made through their original platform.
        const commentBtn = postElement.querySelector('.comment-btn');
        if (commentBtn) {
            commentBtn.addEventListener('click', () => {
                if (targetUrl) {
                    window.open(targetUrl, '_blank', 'noopener,noreferrer');
                } else {
                    this.showToast('This post has no original link for comments.', 'info');
                }
            });
        }

        // Share button - use Web Share API or clipboard
        const shareBtn = postElement.querySelector('.share-btn');
        if (shareBtn) {
            shareBtn.addEventListener('click', async () => {
                const url = shareBtn.getAttribute('data-url');
                const shareText = url ? `${fullContent}\n${url}` : fullContent;
                if (navigator.share) {
                    try {
                        await navigator.share({
                            title: fullContent.substring(0, 80),
                            text: fullContent,
                            ...(url ? { url } : {}),
                        });
                    } catch (error) {
                        if (error.name !== 'AbortError') {
                            this.showToast('Could not share this post.', 'error');
                        }
                    }
                } else {
                    try {
                        await navigator.clipboard.writeText(shareText);
                        this.showToast(url ? 'Post text and link copied.' : 'Post text copied.', 'info');
                    } catch (e) {
                        this.showToast('Could not copy link', 'error');
                    }
                }
            });
        }
        
        // Summarize button
        const summarizeBtn = postElement.querySelector('.summarize-btn');
        if (summarizeBtn) {
            summarizeBtn.addEventListener('click', () => {
                if (window.appManager) {
                    window.appManager.summarizePost(post.id);
                }
            });
        }

        const saveBtn = postElement.querySelector('.save-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                const saved = saveBtn.getAttribute('aria-pressed') !== 'true';
                try {
                    this.setPostSaved(platform, post.id, saved);
                    saveBtn.setAttribute('aria-pressed', String(saved));
                    saveBtn.classList.toggle('saved', saved);
                    saveBtn.querySelector('.action-label').textContent = saved ? 'Saved' : 'Save';
                    this.showToast(saved ? 'Post saved on this device.' : 'Post removed from saved posts.', 'success');
                    window.appManager?.refreshPostVisibility();
                } catch (error) {
                    console.error('Could not update saved post:', error);
                    this.showToast('Could not save this post on your device.', 'error');
                }
            });
        }
        
        // Translate button
        const translateBtn = postElement.querySelector('.translate-btn');
        if (translateBtn) {
            translateBtn.addEventListener('click', () => {
                if (window.appManager) {
                    window.appManager.translatePost(post.id);
                }
            });
        }
        
        // Undo button
        const undoBtn = postElement.querySelector('.undo-btn');
        if (undoBtn) {
            undoBtn.addEventListener('click', () => {
                this.restorePostContent(post.id);
                if (window.appManager) {
                    window.appManager.restorePostContent(post.id);
                }
            });
        }
        
        return postElement;
    }

    getSavedPostKey(platform, postId) {
        return `socialhub.saved.${encodeURIComponent(platform)}.${encodeURIComponent(postId)}`;
    }

    isPostSaved(platform, postId) {
        try {
            return localStorage.getItem(this.getSavedPostKey(platform, postId)) === 'true';
        } catch (error) {
            console.warn('Could not read saved post state:', error);
            return false;
        }
    }

    setPostSaved(platform, postId, saved) {
        const key = this.getSavedPostKey(platform, postId);
        if (saved) localStorage.setItem(key, 'true');
        else localStorage.removeItem(key);
    }

    escapeHtml(text) {
        if (!text) return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return String(text).replace(/[&<>"']/g, m => map[m]);
    }

    getPostElement(postId) {
        return Array.from(this.feedElement.querySelectorAll('.post[data-id]'))
            .find(post => post.getAttribute('data-id') === String(postId));
    }

    setActionLoading(postId, action, loading) {
        const postElement = this.getPostElement(postId);
        const buttonClass = action === 'summarize' ? 'summarize-btn' : 'translate-btn';
        const button = postElement?.querySelector(`.${buttonClass}`);
        if (!button) return;
        button.disabled = loading;
        button.querySelector('.action-label').textContent = loading
            ? (action === 'summarize' ? 'Summarizing...' : 'Translating...')
            : (action === 'summarize' ? 'Summarize' : 'Translate');
    }

    showSummary(postId, summary, localFallback = false) {
        const postElement = this.getPostElement(postId);
        if (!postElement) return;
        
        const loadingDiv = postElement.querySelector('.ai-loading-summary');
        if (loadingDiv) loadingDiv.remove();
        this.setActionLoading(postId, 'summarize', false);
        
        const contentElement = postElement.querySelector('.post-content');
        if (!contentElement) return;
        if (!Object.prototype.hasOwnProperty.call(postElement.dataset, 'originalContent')) {
            postElement.dataset.originalContent = contentElement.textContent;
        }

        const oldSummary = postElement.querySelector('.ai-summary');
        if (oldSummary) oldSummary.remove();
        const oldLabel = postElement.querySelector('.ai-summary-label');
        if (oldLabel) oldLabel.remove();

        const label = document.createElement('div');
        label.className = 'ai-summary-label';
        const labelText = document.createElement('strong');
        labelText.textContent = localFallback ? 'Local Summary' : 'AI Summary';
        const shareButton = document.createElement('button');
        shareButton.className = 'ai-summary-share';
        shareButton.type = 'button';
        shareButton.textContent = 'Share summary';
        shareButton.setAttribute('aria-label', 'Share summary');
        shareButton.addEventListener('click', async () => {
            try {
                if (navigator.share) {
                    await navigator.share({ text: summary });
                } else if (navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText(summary);
                    this.showToast('Summary copied to clipboard.', 'success');
                } else {
                    throw new Error('Sharing is not available in this browser.');
                }
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error('Could not share summary:', error);
                    this.showToast(error.message || 'Could not share summary.', 'error');
                }
            }
        });
        label.append(labelText, shareButton);
        contentElement.parentElement.insertBefore(label, contentElement);
        contentElement.textContent = summary;
        contentElement.classList.remove('translate-animate');
        contentElement.classList.add('summary-animate');
        postElement.dataset.isSummarized = 'true';
        postElement.dataset.isTranslated = 'false';
        
        this.showUndoButton(postId);
    }

    showTranslation(postId, translation) {
        const postElement = this.getPostElement(postId);
        if (!postElement) return;
        
        const loadingDiv = postElement.querySelector('.ai-loading-translation');
        if (loadingDiv) loadingDiv.remove();
        this.setActionLoading(postId, 'translate', false);

        const summaryLabel = postElement.querySelector('.ai-summary-label');
        if (summaryLabel) summaryLabel.remove();
        const summaryCard = postElement.querySelector('.ai-summary');
        if (summaryCard) summaryCard.remove();
        
        if (!postElement.dataset.originalContent) {
            const contentElement = postElement.querySelector('.post-content');
            if (contentElement) {
                postElement.dataset.originalContent = contentElement.textContent;
            }
        }
        
        const contentElement = postElement.querySelector('.post-content');
        if (contentElement) {
            contentElement.classList.remove('summary-animate');
            contentElement.classList.add('translate-animate');
            contentElement.textContent = translation;
        }
        
        postElement.dataset.isSummarized = 'false';
        postElement.dataset.isTranslated = 'true';
        this.showUndoButton(postId);
    }

    showUndoButton(postId) {
        const postElement = this.getPostElement(postId);
        if (!postElement) return;
        const undoBtn = postElement.querySelector('.undo-btn');
        if (undoBtn) undoBtn.style.display = 'flex';
    }

    showError(postId, errorMessage, action) {
        const postElement = this.getPostElement(postId);
        if (postElement) {
            const loadingClass = action === 'summarize'
                ? '.ai-loading-summary'
                : action === 'translate'
                    ? '.ai-loading-translation'
                    : '.ai-loading';
            const loadingDiv = action
                ? postElement.querySelector(loadingClass)
                : postElement.querySelector('.ai-loading');
            if (loadingDiv) loadingDiv.remove();
            if (action) this.setActionLoading(postId, action, false);

            const errorDiv = document.createElement('div');
            errorDiv.style.cssText = 'background: rgba(239,68,68,0.08); color: #ef4444; padding: 10px 16px; border-radius: 8px; margin: 0 16px 12px; font-size: 13px; display: flex; align-items: center; gap: 8px; border-left: 3px solid #ef4444;';
            const errorText = document.createElement('span');
            errorText.textContent = errorMessage;
            errorDiv.appendChild(errorText);
            const actionsEl = postElement.querySelector('.post-actions');
            if (actionsEl) {
                postElement.querySelector('.post-container').insertBefore(errorDiv, actionsEl);
            } else {
                postElement.querySelector('.post-container').appendChild(errorDiv);
            }
            setTimeout(() => errorDiv.remove(), 5000);
        }
    }

    showSummaryLoading(postId) {
        const postElement = this.getPostElement(postId);
        if (postElement) {
            const existingLoading = postElement.querySelector('.ai-loading-summary');
            if (existingLoading) existingLoading.remove();
            const loadingDiv = document.createElement('div');
            loadingDiv.className = 'ai-loading ai-loading-summary';
            loadingDiv.innerHTML = `
                <div style="display:flex; align-items:center; gap:10px; padding: 10px 16px; color: var(--text-secondary); font-size:13px;">
                    <div class="loading" style="width:18px; height:18px; border-width:2px;"></div>
                    <span>Generating summary...</span>
                </div>`;
            const actionsEl = postElement.querySelector('.post-actions');
            if (actionsEl) {
                postElement.querySelector('.post-container').insertBefore(loadingDiv, actionsEl);
            } else {
                postElement.querySelector('.post-container').appendChild(loadingDiv);
            }
            this.setActionLoading(postId, 'summarize', true);
        }
    }

    showTranslationLoading(postId) {
        const postElement = this.getPostElement(postId);
        if (postElement) {
            const existingLoading = postElement.querySelector('.ai-loading-translation');
            if (existingLoading) existingLoading.remove();
            const loadingDiv = document.createElement('div');
            loadingDiv.className = 'ai-loading ai-loading-translation';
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
            const actionsEl = postElement.querySelector('.post-actions');
            if (actionsEl) {
                postElement.querySelector('.post-container').insertBefore(loadingDiv, actionsEl);
            } else {
                postElement.querySelector('.post-container').appendChild(loadingDiv);
            }
            this.setActionLoading(postId, 'translate', true);
        }
    }

    restorePostContent(postId) {
        const postElement = this.getPostElement(postId);
        if (!postElement) return;
        
        const loadingDiv = postElement.querySelector('.ai-loading');
        if (loadingDiv) loadingDiv.remove();
        this.setActionLoading(postId, 'summarize', false);
        this.setActionLoading(postId, 'translate', false);
        
        const aiSummary = postElement.querySelector('.ai-summary, .ai-summary-label');
        if (aiSummary) aiSummary.remove();

        if (
            (postElement.dataset.isTranslated === 'true' ||
                postElement.dataset.isSummarized === 'true') &&
            postElement.dataset.originalContent
        ) {
            const contentElement = postElement.querySelector('.post-content');
            if (contentElement) {
                contentElement.classList.remove('translate-animate');
                contentElement.classList.remove('summary-animate');
                contentElement.textContent = postElement.dataset.originalContent;
            }
            postElement.dataset.isTranslated = 'false';
            postElement.dataset.isSummarized = 'false';
        }
        
        const undoBtn = postElement.querySelector('.undo-btn');
        if (undoBtn) undoBtn.style.display = 'none';
    }

    backendConnectionError() {
        this.feedElement.innerHTML = `
            <div style="text-align: center; padding: 48px 24px; color: var(--text-secondary);">
                <div style="font-size: 48px; margin-bottom: 16px;">🔌</div>
                <h3 style="color: var(--text-primary); margin-bottom: 12px;">Backend Connection Error</h3>
                <p style="margin-bottom: 20px;">Cannot connect to the backend server. Please ensure it's running on <code>http://localhost:3000</code></p>
                <button onclick="location.reload()" style="padding: 10px 24px; background: var(--primary-gradient); color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; font-family: inherit; font-weight: 600;">
                    Retry Connection
                </button>
            </div>
        `;
    }
}
