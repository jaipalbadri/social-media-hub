// frontend/js/app.js - Main application logic

class AppManager {
    constructor(apiClient, uiManager) {
        this.apiClient = apiClient;
        this.uiManager = uiManager;
        
        this.currentPlatform = 'mastodon';
        this.currentLanguage = 'en';
        this.autoSummarize = false;
        this.autoTranslate = false;
        this.currentInstance = 'mastodon.social';
        this.currentPosts = [];
        
        this.backendAvailable = false;
    }

    async initialize() {
        try {
            // Check if backend is available
            this.backendAvailable = await this.apiClient.checkHealth();
            
            if (!this.backendAvailable) {
                console.warn('Backend unavailable. Switching to offline mode with mock data.');
                // We don't stop here anymore, we continue to initialize the app
                // but we might want to show a toast/banner
                if (this.uiManager.showToast) {
                    this.uiManager.showToast('Backend unavailable. Using mock data.', 'warning');
                } else {
                    console.log('Backend unavailable. Using mock data.');
                }
            }
            
            // Set up event listeners
            this.setupEventListeners();
            
            // Load initial posts
            await this.loadPosts('mastodon');
            
            // Add refresh button
            this.addRefreshButton();

            // Add theme toggle
            this.addThemeToggle();
            
            console.log('✅ Application initialized successfully');
            
        } catch (error) {
            console.error('Initialization error:', error);
            this.uiManager.showErrorState('Failed to initialize application. Please check the backend server.');
        }
    }

    setupEventListeners() {
        // Platform switching with nav items (sidebar)
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(button => {
            button.addEventListener('click', (e) => {
                const platform = e.currentTarget.getAttribute('data-platform');
                if (platform) {
                    this.switchPlatform(platform);
                }
            });
        });
        
        // Sidebar toggle button
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebar = document.getElementById('sidebar');
        if (sidebarToggle && sidebar) {
            sidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('open');
            });
        }
        
        // Language selection
        const languageSelector = document.getElementById('language');
        if (languageSelector) {
            languageSelector.addEventListener('change', (e) => {
                this.currentLanguage = e.target.value;
                if (this.autoTranslate) {
                    this.retranslateAllPosts();
                }
                // Update summaries if they exist or auto-summarize is on
                this.updateSummariesLanguage();
            });
        }
        
        // Auto-summarize toggle
        const autoSummarizeToggle = document.getElementById('auto-summarize');
        if (autoSummarizeToggle) {
            autoSummarizeToggle.addEventListener('change', (e) => {
                this.autoSummarize = e.target.checked;
                if (this.autoSummarize) {
                    this.summarizeAllPosts();
                } else {
                    this.hideAllSummaries();
                }
            });
        }
        
        // Auto-translate toggle
        const autoTranslateToggle = document.getElementById('auto-translate');
        if (autoTranslateToggle) {
            autoTranslateToggle.addEventListener('change', (e) => {
                this.autoTranslate = e.target.checked;
                if (this.autoTranslate) {
                    this.translateAllPosts();
                } else {
                    this.restoreOriginalContent();
                }
            });
        }
    }

    async switchPlatform(platform) {
        // Update active nav item
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.toggle('active', item.getAttribute('data-platform') === platform);
        });
        
        // Close sidebar on mobile
        const sidebar = document.getElementById('sidebar');
        if (sidebar) {
            sidebar.classList.remove('open');
        }
        
        // Update platform title in navbar
        const platformNames = {
            mastodon: '🐘 Mastodon',
            bluesky: '🦋 Bluesky',
            threads: '🧵 Threads',
            lemmy: '📰 Lemmy',
            reddit: '🤖 Reddit',
            pixelfed: '📸 Pixelfed',
            peertube: '🎬 PeerTube',
            hackernews: '🔗 HackerNews',
            twitter: '🐦 Twitter',
            instagram: '📷 Instagram',
            facebook: '👍 Facebook'
        };
        
        const titleElement = document.getElementById('platform-title');
        if (titleElement) {
            titleElement.textContent = platformNames[platform] || platform;
        }
        
        this.currentPlatform = platform;
        await this.loadPosts(platform);
    }

    async loadPosts(platform) {
        try {
            this.uiManager.showLoadingState(`Loading ${platform} posts...`);
            
            let posts = [];
            
            switch (platform) {
                case 'mastodon':
                    posts = await this.apiClient.getMastodonPosts(this.currentInstance, 20);
                    break;
                case 'bluesky':
                    posts = await this.apiClient.getBlueskyPosts('trending', 20);
                    break;
                case 'threads':
                    posts = await this.apiClient.getThreadsPosts('trending', 20);
                    break;
                case 'lemmy':
                    posts = await this.apiClient.getLemmyPosts('programming', 20);
                    break;
                case 'reddit':
                    posts = await this.apiClient.getRedditPosts('programming', 20);
                    break;
                case 'pixelfed':
                    posts = await this.apiClient.getPixelfedPosts('photography', 20);
                    break;
                case 'peertube':
                    posts = await this.apiClient.getPeerTubeVideos('trending', 20);
                    break;
                case 'hackernews':
                    posts = await this.apiClient.getHackerNewsPosts('top', 20);
                    break;
                case 'twitter':
                    posts = await this.apiClient.getTwitterPosts('trending', 20);
                    break;
                case 'instagram':
                    posts = await this.apiClient.getInstagramPosts('photography', 20);
                    break;
                case 'facebook':
                    posts = await this.apiClient.getFacebookPosts('technology', 20);
                    break;
                default:
                    throw new Error(`Unknown platform: ${platform}`);
            }
            
            this.currentPosts = posts;
            this.uiManager.renderPosts(posts, platform);
            
            // Apply auto settings if enabled
            if (this.autoSummarize) {
                setTimeout(() => this.summarizeAllPosts(), 500);
            }
            
            if (this.autoTranslate && this.currentLanguage !== 'en') {
                setTimeout(() => this.translateAllPosts(), 500);
            }
            
        } catch (error) {
            console.error('Error loading posts:', error);
            this.uiManager.showErrorState('Failed to load posts. Please try again.');
        }
    }

    async summarizePost(postId) {
        try {
            this.uiManager.showSummaryLoading(postId);
            
            // Use loose equality to handle string/number ID mismatch
            const post = this.currentPosts.find(p => p.id == postId);
            if (!post) {
                this.uiManager.showError(postId, 'Post not found');
                return;
            }
            
            const summary = await this.apiClient.summarizePost(post.content, this.currentLanguage);
            this.uiManager.showSummary(postId, summary);
            
        } catch (error) {
            console.error('Error summarizing post:', error);
            this.uiManager.showError(postId, 'Failed to generate summary');
        }
    }

    async translatePost(postId) {
        try {
            // Use loose equality to handle string/number ID mismatch
            const post = this.currentPosts.find(p => p.id == postId);
            if (!post) {
                this.uiManager.showError(postId, 'Post not found');
                return;
            }
            
            // Allow translation to any language, including English
            // The backend will handle if it's already in the target language or needs translation
            
            this.uiManager.showTranslationLoading(postId);
            
            const translated = await this.apiClient.translatePost(post.content, this.currentLanguage);
            this.uiManager.showTranslation(postId, translated);
            
        } catch (error) {
            console.error('Error translating post:', error);
            this.uiManager.showError(postId, 'Failed to translate post');
        }
    }

    async updateSummariesLanguage() {
        const posts = document.querySelectorAll('.post');
        posts.forEach((post, index) => {
            const postId = post.getAttribute('data-id');
            // Check if post has a summary or auto-summarize is enabled
            if (post.querySelector('.ai-summary') || this.autoSummarize) {
                setTimeout(() => this.summarizePost(postId), index * 300);
            }
        });
    }

    async summarizeAllPosts() {
        const posts = document.querySelectorAll('.post');
        posts.forEach((post, index) => {
            const postId = post.getAttribute('data-id');
            if (postId) {
                setTimeout(() => this.summarizePost(postId), index * 300);
            }
        });
    }

    async translateAllPosts() {
        const posts = document.querySelectorAll('.post');
        posts.forEach((post, index) => {
            const postId = post.getAttribute('data-id');
            if (postId) {
                setTimeout(() => this.translatePost(postId), index * 300);
            }
        });
    }

    async retranslateAllPosts() {
        if (this.currentLanguage === 'en') {
            this.restoreOriginalContent();
        } else {
            this.translateAllPosts();
        }
    }

    restorePostContent(postId) {
        // Use loose equality to handle string/number ID mismatch
        const post = this.currentPosts.find(p => p.id == postId);
        if (post) {
            const postElement = document.querySelector(`.post[data-id="${postId}"]`);
            if (postElement) {
                const contentElement = postElement.querySelector('.post-content');
                contentElement.textContent = post.content;
            }
        }
    }

    restoreOriginalContent() {
        this.currentPosts.forEach(post => {
            this.restorePostContent(post.id);
        });
    }

    hideAllSummaries() {
        document.querySelectorAll('.ai-content').forEach(element => {
            element.style.display = 'none';
        });
    }

    addRefreshButton() {
        const refreshBtn = document.querySelector('.refresh-btn');
        if (refreshBtn) {
            // Use onclick to ensure we don't have duplicate listeners
            // and to avoid issues with cloneNode losing references
            refreshBtn.onclick = async (e) => {
                e.preventDefault();
                
                // Visual feedback
                refreshBtn.classList.add('spinning');
                refreshBtn.disabled = true;
                
                try {
                    console.log(`Refreshing ${this.currentPlatform} feed...`);
                    await this.loadPosts(this.currentPlatform);
                } catch (error) {
                    console.error('Refresh failed:', error);
                    this.uiManager.showToast('Failed to refresh feed', 'error');
                } finally {
                    setTimeout(() => {
                        refreshBtn.classList.remove('spinning');
                        refreshBtn.disabled = false;
                    }, 500); // Ensure spin lasts at least 500ms for feedback
                }
            };
        } else {
            console.warn('Refresh button not found in DOM');
        }
    }

    addThemeToggle() {
        const themeBtn = document.querySelector('.theme-btn');
        if (themeBtn) {
            themeBtn.onclick = () => {
                document.body.classList.toggle('dark-mode');
                const isDark = document.body.classList.contains('dark-mode');
                localStorage.setItem('theme', isDark ? 'dark' : 'light');
            };

            // Check local storage
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme === 'light') {
                document.body.classList.remove('dark-mode');
            } else if (savedTheme === 'dark') {
                document.body.classList.add('dark-mode');
            }
        }
    }
}
