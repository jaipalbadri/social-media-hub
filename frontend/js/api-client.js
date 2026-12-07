// frontend/js/api-client.js - API client for communicating with backend

class APIClient {
    constructor(baseURL = 'http://localhost:3000') {
        this.baseURL = baseURL;
    }

    async checkHealth() {
        try {
            const response = await fetch(`${this.baseURL}/api/health`);
            return response.ok;
        } catch (error) {
            console.warn('Backend health check failed:', error);
            return false;
        }
    }

    // ============================================
    // MASTODON ENDPOINTS
    // ============================================

    async getMastodonPosts(instance = 'mastodon.social', limit = 20) {
        try {
            const response = await fetch(
                `${this.baseURL}/api/mastodon/posts?instance=${instance}&limit=${limit}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error fetching Mastodon posts, using fallback:', error);
            return this.getMockData('mastodon', limit);
        }
    }

    async searchMastodonPosts(query, instance = 'mastodon.social', limit = 20) {
        try {
            const response = await fetch(
                `${this.baseURL}/api/mastodon/search?q=${encodeURIComponent(query)}&instance=${instance}&limit=${limit}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error searching Mastodon posts, using fallback:', error);
            return this.getMockData('mastodon', limit);
        }
    }

    async getMastodonHashtagPosts(hashtag, instance = 'mastodon.social', limit = 20) {
        try {
            const response = await fetch(
                `${this.baseURL}/api/mastodon/hashtag/${hashtag}?instance=${instance}&limit=${limit}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error fetching hashtag posts, using fallback:', error);
            return this.getMockData('mastodon', limit);
        }
    }

    // ============================================
    // REDDIT ENDPOINTS
    // ============================================

    async getRedditPosts(subreddit, limit = 10, sort = 'hot') {
        try {
            const response = await fetch(
                `${this.baseURL}/api/reddit/posts?subreddit=${subreddit}&limit=${limit}&sort=${sort}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error fetching Reddit posts, using fallback:', error);
            return this.getMockData('reddit', limit);
        }
    }

    // ============================================
    // TWITTER ENDPOINTS
    // ============================================

    async getTwitterPosts(query = 'trending', limit = 20) {
        try {
            const response = await fetch(
                `${this.baseURL}/api/twitter/posts?q=${encodeURIComponent(query)}&limit=${limit}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error fetching Twitter posts, using fallback:', error);
            return this.getMockData('twitter', limit);
        }
    }

    // ============================================
    // FACEBOOK ENDPOINTS
    // ============================================

    async getFacebookPosts(query = 'technology', limit = 20) {
        try {
            const response = await fetch(
                `${this.baseURL}/api/facebook/posts?q=${encodeURIComponent(query)}&limit=${limit}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error fetching Facebook posts, using fallback:', error);
            return this.getMockData('facebook', limit);
        }
    }

    // ============================================
    // INSTAGRAM ENDPOINTS
    // ============================================

    async getInstagramPosts(hashtag = 'photography', limit = 20) {
        try {
            const response = await fetch(
                `${this.baseURL}/api/instagram/posts?hashtag=${encodeURIComponent(hashtag)}&limit=${limit}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error fetching Instagram posts, using fallback:', error);
            return this.getMockData('instagram', limit);
        }
    }

    // ============================================
    // THREADS ENDPOINTS
    // ============================================

    async getThreadsPosts(query = 'trending', limit = 20) {
        try {
            const response = await fetch(
                `${this.baseURL}/api/threads/posts?q=${encodeURIComponent(query)}&limit=${limit}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error fetching Threads posts, using fallback:', error);
            return this.getMockData('threads', limit);
        }
    }

    // ============================================
    // BLUESKY ENDPOINTS
    // ============================================

    async getBlueskyPosts(query = 'trending', limit = 20) {
        try {
            const response = await fetch(
                `${this.baseURL}/api/bluesky/posts?q=${encodeURIComponent(query)}&limit=${limit}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error fetching Bluesky posts, using fallback:', error);
            return this.getMockData('bluesky', limit);
        }
    }

    // ============================================
    // LEMMY ENDPOINTS
    // ============================================

    async getLemmyPosts(community = 'programming', limit = 20) {
        try {
            const response = await fetch(
                `${this.baseURL}/api/lemmy/posts?community=${encodeURIComponent(community)}&limit=${limit}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error fetching Lemmy posts, using fallback:', error);
            return this.getMockData('lemmy', limit);
        }
    }

    // ============================================
    // PIXELFED ENDPOINTS
    // ============================================

    async getPixelfedPosts(hashtag = 'photography', limit = 20) {
        try {
            const response = await fetch(
                `${this.baseURL}/api/pixelfed/posts?hashtag=${encodeURIComponent(hashtag)}&limit=${limit}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error fetching Pixelfed posts, using fallback:', error);
            return this.getMockData('pixelfed', limit);
        }
    }

    // ============================================
    // PEERTUBE ENDPOINTS
    // ============================================

    async getPeerTubeVideos(query = 'tutorial', limit = 20) {
        try {
            const response = await fetch(
                `${this.baseURL}/api/peertube/videos?q=${encodeURIComponent(query)}&limit=${limit}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error fetching PeerTube videos, using fallback:', error);
            return this.getMockData('peertube', limit);
        }
    }

    // ============================================
    // YOUTUBE ENDPOINTS
    // ============================================

    async getYouTubeVideos(query = 'trending', limit = 20) {
        try {
            const response = await fetch(
                `${this.baseURL}/api/youtube/videos?q=${encodeURIComponent(query)}&limit=${limit}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error fetching YouTube videos, using fallback:', error);
            return this.getMockData('youtube', limit);
        }
    }

    // ============================================
    // HACKERNEWS ENDPOINTS
    // ============================================

    async getHackerNewsPosts(type = 'top', limit = 20) {
        try {
            const response = await fetch(
                `${this.baseURL}/api/hackernews/posts?type=${type}&limit=${limit}&_t=${Date.now()}`
            );
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            return result.data || [];
            
        } catch (error) {
            console.warn('Error fetching HackerNews posts, using fallback:', error);
            return this.getMockData('hackernews', limit);
        }
    }

    // ============================================
    // AI ENDPOINTS
    // ============================================

    async summarizePost(content) {
        try {
            const response = await fetch(`${this.baseURL}/api/ai/summarize`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ content })
            });
            
            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.error || `HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            if (!result.success || typeof result.data?.summary !== 'string') {
                throw new Error(result.error || 'Invalid summary response');
            }
            return { summary: result.data.summary, localFallback: false };
            
        } catch (error) {
            console.error('Error summarizing post:', error);
            if (typeof window !== 'undefined' && typeof window.createConciseSummary === 'function') {
                return {
                    summary: window.createConciseSummary(content),
                    localFallback: true
                };
            }
            throw error;
        }
    }

    async translatePost(content, targetLanguage = 'en') {
        try {
            const response = await fetch(`${this.baseURL}/api/ai/translate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ content, targetLanguage })
            });
            
            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.error || `HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            if (!result.success || typeof result.data?.translated !== 'string') {
                throw new Error(result.error || 'Invalid translation response');
            }
            return result.data.translated;
            
        } catch (error) {
            console.error('Error translating post:', error);
            throw error;
        }
    }

    // ============================================
    // MOCK DATA GENERATOR
    // ============================================

    getMockData(platform, limit) {
        const mockPosts = [];
        const now = Math.floor(Date.now() / 1000);
        
        const templates = {
            mastodon: [
                "Just discovered a new open source tool that changes everything! #opensource #dev",
                "The fediverse is growing stronger every day. Love the community here.",
                "Working on my new project. It's built with Node.js and vanilla JS.",
                "Why is CSS grid so powerful? Here is a quick thread 🧵",
                "Good morning fediverse! What are you building today?"
            ],
            twitter: [
                "Tech trends 2025: AI is everywhere but human connection matters more.",
                "Just pushed to production on a Friday. Living dangerously! 🚀",
                "React vs Vue vs Angular - the debate never ends.",
                "Coding tip: Always handle your errors gracefully.",
                "The future of web development is looking bright."
            ],
            reddit: [
                "What is the best way to learn system design?",
                "I built a clone of Twitter in a weekend. Here is how.",
                "Career advice for junior developers entering the market.",
                "My experience switching from VS Code to Neovim.",
                "Showoff Saturday: Check out my new portfolio!"
            ],
            instagram: [
                "Sunset vibes 🌅 #nature #photography",
                "Coding setup for the day 💻 #setup #devlife",
                "Coffee and code ☕ #morning #work",
                "Weekend getaway to the mountains 🏔️ #travel",
                "New project launch! Link in bio 🔗"
            ],
            facebook: [
                "Just shared a new article on my blog about web performance.",
                "Looking for recommendations for a good laptop for programming.",
                "Had a great time at the tech conference this weekend!",
                "Congratulations to the team for the successful launch.",
                "Does anyone know a good graphic designer?"
            ],
            threads: [
                "Testing out this new platform. The UI is clean!",
                "Connecting with fellow developers here.",
                "Quick tip: Use semantic HTML for better accessibility.",
                "What's your favorite productivity tool?",
                "Building in public is the best way to learn."
            ],
            bluesky: [
                "The sky is blue and the code is clean.",
                "Moving away from centralized platforms feels good.",
                "Hello Bluesky! Excited to be part of the beta.",
                "Decentralization is not just a buzzword, it's the future.",
                "Sharing my latest open source contribution."
            ],
            lemmy: [
                "Discussion: The state of Linux gaming in 2025",
                "Self-hosted alternatives to Google Photos",
                "Privacy guide for beginners",
                "Federated social media explained",
                "Best Docker containers for your home lab"
            ],
            pixelfed: [
                "Macro shot of a flower 🌸",
                "City lights at night 🌃",
                "Portrait photography practice",
                "Minimalist architecture",
                "Street photography in Tokyo"
            ],
            peertube: [
                "Introduction to Python Programming",
                "How to build a decentralized app",
                "Linux terminal basics",
                "Blender 3D tutorial for beginners",
                "The history of the internet"
            ],
            youtube: [
                "🔥 Must Watch: Amazing Tech Tutorial",
                "How to Build a Full Stack App in 2025",
                "The Future of AI and Machine Learning",
                "Top 10 Programming Languages to Learn",
                "Web Development Crash Course for Beginners"
            ],
            hackernews: [
                "Show HN: I built a new search engine",
                "The end of Moore's Law?",
                "A guide to distributed systems",
                "Why we rewrote our backend in Rust",
                "The psychology of software engineering"
            ]
        };

        const contentList = templates[platform] || templates['mastodon'];
        
        for (let i = 0; i < limit; i++) {
            const content = contentList[i % contentList.length];
            const id = `${platform}-mock-${i}-${Date.now()}`;
            
            mockPosts.push({
                id: id,
                platform: platform,
                content: content,
                author: `User${Math.floor(Math.random() * 1000)}`,
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${id}`,
                timestamp: now - (i * 3600),
                timeAgo: `${i + 1}h ago`,
                url: '#',
                image: ['instagram', 'pixelfed'].includes(platform) ? `https://picsum.photos/seed/${id}/400/400` : null,
                upvotes: Math.floor(Math.random() * 100),
                replies: Math.floor(Math.random() * 20),
                shares: Math.floor(Math.random() * 10),
                isReal: false // Mark as fallback data
            });
        }
        
        return mockPosts;
    }
}
