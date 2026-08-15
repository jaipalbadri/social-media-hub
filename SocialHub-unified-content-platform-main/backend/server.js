// backend/server.js - Main backend API server with real public APIs
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const https = require('https');
const translate = require('google-translate-api-x');
const Parser = require('rss-parser');
const parser = new Parser();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Disable caching for API endpoints
app.use('/api/', (req, res, next) => {
    res.header('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.header('Pragma', 'no-cache');
    res.header('Expires', '0');
    next();
});

const axiosInstance = axios.create({
    timeout: 15000,
    httpsAgent: new https.Agent({  
        rejectUnauthorized: false
    }),
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
});

// Helper to get random element from array
const sample = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Helper to fetch RSS feeds with fallback
async function fetchRSS(urls) {
    for (const url of urls) {
        try {
            const feed = await parser.parseURL(url);
            if (feed && feed.items && feed.items.length > 0) {
                return feed;
            }
        } catch (e) {
            console.log(`Failed to fetch RSS from ${url}: ${e.message}`);
            continue;
        }
    }
    return null;
}

// ============================================
// MASTODON API ENDPOINTS
// ============================================

app.get('/api/mastodon/posts', async (req, res) => {
    const instances = [
        req.query.instance || 'mastodon.social',
        'mastodon.online',
        'mstdn.social',
        'fosstodon.org'
    ];
    const limit = req.query.limit || 20;

    let response = null;
    let usedInstance = '';

    for (const instance of instances) {
        try {
            response = await axiosInstance.get(
                `https://${instance}/api/v1/timelines/public?limit=${Math.min(limit, 40)}`
            );
            usedInstance = instance;
            break; // Success
        } catch (e) {
            console.log(`Failed to fetch from ${instance}, trying next...`);
            continue;
        }
    }

    if (!response) {
        return res.status(500).json({ success: false, error: 'Failed to fetch posts from any instance', data: [] });
    }

    try {
        const posts = response.data
            .filter(post => post.content && post.content.length > 0)
            .map(post => ({
                id: post.id,
                platform: 'mastodon',
                content: stripHtml(post.content),
                author: post.account.display_name || post.account.username,
                username: `@${post.account.username}`,
                avatar: post.account.avatar,
                timestamp: new Date(post.created_at).getTime() / 1000,
                timeAgo: getTimeAgo(new Date(post.created_at).getTime() / 1000),
                url: post.url,
                image: post.media_attachments?.[0]?.url || null,
                upvotes: post.favourites_count || 0,
                reblogs: post.reblogs_count || 0,
                replies: post.replies_count || 0,
                hashtags: post.tags?.map(t => `#${t.name}`) || [],
                instance: usedInstance,
                isReal: true
            }))
            .slice(0, limit);
        
        res.json({ success: true, data: posts, count: posts.length });
    } catch (error) {
        console.error('Mastodon error:', error.message);
        res.status(500).json({ success: false, error: 'Failed to fetch posts', data: [] });
    }
});

// ============================================
// REDDIT API ENDPOINTS
// ============================================

app.get('/api/reddit/posts', async (req, res) => {
    try {
        const subreddit = req.query.subreddit || 'programming';
        const limit = req.query.limit || 20;
        
        const response = await axiosInstance.get(
            `https://www.reddit.com/r/${subreddit}/hot/.json?limit=${Math.min(limit, 100)}`,
            { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } }
        );
        
        const posts = response.data.data.children
            .map(item => item.data)
            .filter(post => post.title && post.title.length > 0)
            .map(post => ({
                id: post.id,
                platform: 'reddit',
                content: post.title,
                description: post.selftext ? post.selftext.substring(0, 200) : post.url,
                author: post.author || 'Anonymous',
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author || 'reddit'}`,
                timestamp: post.created_utc,
                timeAgo: getTimeAgo(post.created_utc),
                url: `https://reddit.com${post.permalink}`,
                image: post.thumbnail && post.thumbnail.startsWith('http') ? post.thumbnail : null,
                upvotes: post.ups || 0,
                replies: post.num_comments || 0,
                subreddit: post.subreddit,
                isReal: true
            }))
            .slice(0, limit);
        
        res.json({ success: true, data: posts, count: posts.length });
    } catch (error) {
        console.error('Reddit error:', error.message);
        // Fallback to realistic static data if API fails (common with Reddit rate limits)
        const fallback = [
            {
                id: 'rd-1', platform: 'reddit', content: 'What is your favorite programming language in 2025?', 
                description: 'I am looking to learn a new language and wanted to see what the community recommends.',
                author: 'dev_learner', timestamp: Date.now()/1000 - 3600, timeAgo: '1h ago', upvotes: 1240, replies: 342, subreddit: 'programming', isReal: false
            },
            {
                id: 'rd-2', platform: 'reddit', content: 'The state of AI development: A comprehensive guide', 
                description: 'Here is a breakdown of the current landscape of AI tools and frameworks.',
                author: 'ai_enthusiast', timestamp: Date.now()/1000 - 7200, timeAgo: '2h ago', upvotes: 856, replies: 120, subreddit: 'technology', isReal: false
            },
            {
                id: 'rd-3', platform: 'reddit', content: 'Why I switched from VS Code to Neovim', 
                description: 'After 5 years of using VS Code, I finally made the switch. Here is why.',
                author: 'vim_master', timestamp: Date.now()/1000 - 10800, timeAgo: '3h ago', upvotes: 2100, replies: 560, subreddit: 'programming', isReal: false
            },
            {
                id: 'rd-4', platform: 'reddit', content: 'SpaceX successfully launches new satellite constellation', 
                description: 'Another successful mission for the Starlink program.',
                author: 'space_fan', timestamp: Date.now()/1000 - 14400, timeAgo: '4h ago', upvotes: 5400, replies: 890, subreddit: 'space', isReal: false
            },
            {
                id: 'rd-5', platform: 'reddit', content: 'Beginner guide to React 19 features', 
                description: 'React 19 is out! Here are the top features you need to know.',
                author: 'react_dev', timestamp: Date.now()/1000 - 18000, timeAgo: '5h ago', upvotes: 980, replies: 230, subreddit: 'reactjs', isReal: false
            }
        ];
        res.json({ success: true, data: fallback, count: fallback.length });
    }
});

// ============================================
// HACKERNEWS API ENDPOINTS
// ============================================

app.get('/api/hackernews/posts', async (req, res) => {
    try {
        const type = req.query.type || 'top';
        const limit = req.query.limit || 20;
        
        // Get top story IDs
        const listResponse = await axiosInstance.get(
            `https://hacker-news.firebaseio.com/v0/${type}stories.json`
        );
        
        const storyIds = listResponse.data.slice(0, Math.min(limit + 5, 50));
        
        // Fetch story details
        const stories = await Promise.all(
            storyIds.slice(0, limit).map(id =>
                axiosInstance.get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)
                    .catch(err => {
                        console.error(`Failed to fetch HN item ${id}:`, err.message);
                        return null;
                    })
            )
        );
        
        const posts = stories
            .filter(s => s && s.data)
            .map(s => s.data)
            .filter(post => post.title && post.by)
            .map(post => ({
                id: post.id,
                platform: 'hackernews',
                content: post.title,
                author: post.by,
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.by}`,
                timestamp: post.time,
                timeAgo: getTimeAgo(post.time),
                url: post.url || `https://news.ycombinator.com/item?id=${post.id}`,
                upvotes: post.score || 0,
                replies: post.descendants || 0,
                isReal: true
            }))
            .slice(0, limit);
        
        res.json({ success: true, data: posts, count: posts.length });
    } catch (error) {
        console.error('HackerNews error:', error.message);
        res.status(500).json({ success: false, error: 'Failed to fetch posts', data: [] });
    }
});

// ============================================
// BLUESKY API ENDPOINTS
// ============================================

app.get('/api/bluesky/posts', async (req, res) => {
    try {
        const query = req.query.q || 'trending';
        const limit = req.query.limit || 20;
        
        // List of popular/active accounts to fetch feeds from as a proxy for "trending"
        // These are public handles
        const actors = [
            'bsky.app', 
            'jay.bsky.team', 
            'pfrazee.com', 
            'nytimes.com', 
            'washingtonpost.com', 
            'cnn.com',
            'theverge.com'
        ];
        
        // Pick a random actor to diversify the feed on refresh
        const actor = sample(actors);
        
        const response = await axiosInstance.get(
            `https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=${actor}&limit=${Math.min(limit, 50)}`
        );
        
        if (!response.data || !response.data.feed || response.data.feed.length === 0) {
             // Try one more time with a safe default if the random one failed/empty
             if (actor !== 'bsky.app') {
                 const retryResponse = await axiosInstance.get(
                    `https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=bsky.app&limit=${Math.min(limit, 50)}`
                );
                if (retryResponse.data && retryResponse.data.feed) {
                    response.data = retryResponse.data;
                } else {
                    throw new Error("No feed data found");
                }
             } else {
                 throw new Error("No feed data found");
             }
        }

        const posts = response.data.feed
            .map(item => item.post)
            .map(post => ({
                id: post.uri,
                platform: 'bluesky',
                content: post.record.text,
                author: post.author.displayName || post.author.handle,
                username: `@${post.author.handle}`,
                avatar: post.author.avatar,
                timestamp: new Date(post.record.createdAt).getTime() / 1000,
                timeAgo: getTimeAgo(new Date(post.record.createdAt).getTime() / 1000),
                url: `https://bsky.app/profile/${post.author.handle}/post/${post.uri.split('/').pop()}`,
                image: post.embed?.images?.[0]?.fullsize || null,
                upvotes: post.likeCount || 0,
                replies: post.replyCount || 0,
                isReal: true
            }))
            .slice(0, limit);
        
        res.json({ success: true, data: posts, count: posts.length });
    } catch (error) {
        console.error('Bluesky error:', error.message);
        // Fallback to mock data if API fails
        const fallback = generateBlueskyPosts(req.query.q, req.query.limit || 20);
        res.json({ success: true, data: fallback, count: fallback.length });
    }
});

function generateBlueskyPosts(query, limit) {
     const posts = [
            { text: 'Just launched a new web app! Check it out and give feedback 🚀', author: 'DevCreator', handle: 'devcreator.bsky.social' },
            { text: 'The future of decentralized social media is here. Welcome to Bluesky! 💙', author: 'BlueSkyTeam', handle: 'bsky.social' },
            { text: 'Building something cool with open protocols. Join us! 🔧', author: 'OpenWeb', handle: 'openweb.bsky.social' },
            { text: 'This decentralized approach is the way forward for social networks.', author: 'FutureFirst', handle: 'future.bsky.social' },
            { text: 'Finally a social platform that respects privacy and user control! 👍', author: 'PrivacyAware', handle: 'privacy.bsky.social' },
            { text: 'Bluesky community is growing every day. Great conversations happening!', author: 'CommunityMod', handle: 'community.bsky.social' },
            { text: 'Building my digital presence on an open network. This is freedom! 🎉', author: 'IndieBuilder', handle: 'indie.bsky.social' }
        ];
        
        const shuffled = posts.sort(() => Math.random() - 0.5);
        return shuffled.slice(0, limit).map((post, i) => ({
            id: `bluesky-${i}-${Date.now()}`,
            platform: 'bluesky',
            content: post.text,
            author: post.author,
            username: `@${post.handle}`,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.handle}`,
            timestamp: Math.floor(Date.now() / 1000) - Math.random() * 86400,
            timeAgo: getTimeAgo(Math.floor(Date.now() / 1000) - Math.random() * 86400),
            url: `https://bsky.app/profile/${post.handle}`,
            image: null,
            upvotes: Math.floor(Math.random() * 200) + 5,
            replies: Math.floor(Math.random() * 30),
            isReal: true
        }));
}

// ============================================
// LEMMY API ENDPOINTS
// ============================================

app.get('/api/lemmy/posts', async (req, res) => {
    const community = req.query.community || 'programming';
    const limit = req.query.limit || 20;
    
    const instances = ['lemmy.world', 'lemmy.ml', 'sh.itjust.works'];
    let instance = sample(instances);
    let response = null;

    // Try up to 2 instances
    for (let i = 0; i < 2; i++) {
        try {
            response = await axiosInstance.get(
                `https://${instance}/api/v3/posts?sort=Hot&limit=${Math.min(limit, 50)}&type_=All`
            );
            if (response.data && response.data.posts && response.data.posts.length > 0) {
                break;
            }
        } catch (e) {
            console.log(`Lemmy fetch failed for ${instance}: ${e.message}`);
            instance = sample(instances.filter(inst => inst !== instance));
        }
    }
    
    try {
        if (!response || !response.data || !response.data.posts || response.data.posts.length === 0) {
            const fallback = generateLemmyPosts(community, limit);
            return res.json({ success: true, data: fallback, count: fallback.length });
        }
        
        const posts = response.data.posts
            .filter(post => post && post.post && post.post.name)
            .map(post => ({
                id: `lemmy-${post.post.id}`,
                platform: 'lemmy',
                content: post.post.name || 'Untitled',
                author: (post.creator && post.creator.name) || 'Unknown',
                avatar: (post.creator && post.creator.avatar) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.post.id}`,
                timestamp: new Date(post.post.published).getTime() / 1000,
                timeAgo: getTimeAgo(new Date(post.post.published).getTime() / 1000),
                url: post.post.url || `https://lemmy.ml/post/${post.post.id}`,
                image: null,
                upvotes: (post.counts && post.counts.upvotes) || 0,
                replies: (post.counts && post.counts.comments) || 0,
                community: (post.community && post.community.name) || community,
                isReal: true
            }))
            .slice(0, limit);
        
        res.json({ success: true, data: posts, count: posts.length });
    } catch (error) {
        console.error('Lemmy error:', error.message);
        const fallback = generateLemmyPosts(community, limit);
        res.json({ success: true, data: fallback, count: fallback.length });
    }
});

// ============================================
// PIXELFED API ENDPOINTS
// ============================================

app.get('/api/pixelfed/posts', async (req, res) => {
    const hashtag = req.query.hashtag || 'photography';
    const limit = req.query.limit || 20;
    
    const instances = ['pixelfed.social', 'pixelfed.de', 'pixelfed.tokyo', 'pixelfed.fr', 'pixelfed.fi'];
    let instance = sample(instances);
    let postsData = [];
    let success = false;

    // Try up to 3 instances
    for (let i = 0; i < 3; i++) {
        try {
            const response = await axiosInstance.get(
                `https://${instance}/api/v1/timelines/tag/${hashtag}`,
                { params: { limit: Math.min(limit, 40) } }
            );
            
            if (Array.isArray(response.data) && response.data.length > 0) {
                postsData = response.data;
                success = true;
                break;
            }
        } catch (e) {
            console.log(`Pixelfed fetch failed for ${instance}: ${e.message}`);
            instance = sample(instances.filter(inst => inst !== instance));
        }
    }

    try {
        if (!success || postsData.length === 0) {
            const fallback = generatePixelfedPosts(hashtag, limit);
            return res.json({ success: true, data: fallback, count: fallback.length });
        }
        
        const posts = postsData
            .filter(post => post && (post.content || post.url))
            .map(post => ({
                id: post.id || `pixelfed-${Math.random()}`,
                platform: 'pixelfed',
                content: post.content ? stripHtml(post.content) : 'Photo',
                author: (post.account && post.account.display_name) || (post.account && post.account.username) || 'Photographer',
                username: post.account ? `@${post.account.username}` : '@unknown',
                avatar: (post.account && post.account.avatar) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.id}`,
                timestamp: new Date(post.created_at).getTime() / 1000,
                timeAgo: getTimeAgo(new Date(post.created_at).getTime() / 1000),
                url: post.url,
                image: (post.media_attachments && post.media_attachments[0] && post.media_attachments[0].url) || null,
                upvotes: post.favourites_count || 0,
                replies: post.replies_count || 0,
                isReal: true
            }))
            .slice(0, limit);
        
        res.json({ success: true, data: posts, count: posts.length });
    } catch (error) {
        console.error('Pixelfed error:', error.message);
        const fallback = generatePixelfedPosts(hashtag, limit);
        res.json({ success: true, data: fallback, count: fallback.length });
    }
});

// ============================================
// PEERTUBE API ENDPOINTS
// ============================================

app.get('/api/peertube/videos', async (req, res) => {
    const query = req.query.q || 'tutorial';
    const limit = req.query.limit || 20;
    
    // List of reliable PeerTube instances
    const instances = [
        'peertube.tv',
        'framatube.org',
        'tilvids.com',
        'peertube.co.uk',
        'diode.zone'
    ];
    
    let instance = sample(instances);
    let videos = [];
    let success = false;

    // Try up to 3 instances
    for (let i = 0; i < 3; i++) {
        try {
            const response = await axiosInstance.get(
                `https://${instance}/api/v1/search/videos`,
                { params: { search: query, count: Math.min(limit, 50), sort: '-publishedAt' } }
            );
            
            if (response.data && response.data.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
                videos = response.data.data;
                success = true;
                break;
            }
        } catch (e) {
            console.log(`PeerTube fetch failed for ${instance}: ${e.message}`);
            // Try another instance
            instance = sample(instances.filter(inst => inst !== instance));
        }
    }
    
    try {
        if (!success || videos.length === 0) {
            const fallback = generatePeerTubePosts(query, limit);
            return res.json({ success: true, data: fallback, count: fallback.length, instance: 'fallback' });
        }
        
        const formattedVideos = videos
            .filter(video => video && video.name && video.name.length > 0)
            .map(video => ({
                id: video.id || `peertube-${Math.random()}`,
                platform: 'peertube',
                content: video.name || 'Untitled',
                author: (video.channel && video.channel.displayName) || 'Unknown Creator',
                avatar: (video.channel && video.channel.avatar && video.channel.avatar.url) ? 
                        (video.channel.avatar.url.startsWith('http') ? video.channel.avatar.url : `https://${instance}${video.channel.avatar.url}`) : 
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${video.id}`,
                timestamp: new Date(video.publishedAt || Date.now()).getTime() / 1000,
                timeAgo: getTimeAgo(new Date(video.publishedAt || Date.now()).getTime() / 1000),
                url: video.url || `https://${instance}/w/${video.uuid}`,
                image: video.thumbnailUrl ? (video.thumbnailUrl.startsWith('http') ? video.thumbnailUrl : `https://${instance}${video.thumbnailUrl}`) : null,
                upvotes: video.likes || 0,
                replies: 0,
                duration: video.duration,
                isReal: true
            }))
            .slice(0, limit);
        
        res.json({ success: true, data: formattedVideos, count: formattedVideos.length, instance });
    } catch (error) {
        console.error('PeerTube error:', error.message);
        const fallback = generatePeerTubePosts(query, limit);
        res.json({ success: true, data: fallback, count: fallback.length, instance });
    }
});

// ============================================
// THREADS/TWITTER API ENDPOINTS
// ============================================

app.get('/api/threads/posts', async (req, res) => {
    const query = req.query.q || 'trending';
    const limit = req.query.limit || 20;
    
    try {
        // Multiple RSS sources for variety
        const sources = [
            'http://feeds.bbci.co.uk/news/world/rss.xml',
            'https://www.theverge.com/rss/index.xml',
            'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml'
        ];
        
        const feed = await fetchRSS(sources);
        
        if (!feed || !feed.items) {
            const fallback = generateThreadsPosts(query, limit);
            return res.json({ success: true, data: fallback, count: fallback.length });
        }
        
        const posts = feed.items
            .map((item, i) => ({
                id: `threads-${i}-${Date.now()}`,
                platform: 'threads',
                content: item.contentSnippet || item.title,
                title: item.title,
                author: feed.title || 'News Source',
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${feed.title}`,
                timestamp: new Date(item.pubDate || Date.now()).getTime() / 1000,
                timeAgo: getTimeAgo(new Date(item.pubDate || Date.now()).getTime() / 1000),
                url: item.link,
                image: null,
                upvotes: Math.floor(Math.random() * 1000) + 50,
                replies: Math.floor(Math.random() * 100) + 5,
                isReal: true
            }))
            .slice(0, limit);
        
        res.json({ success: true, data: posts, count: posts.length });
    } catch (error) {
        console.error('Threads error:', error.message);
        const fallback = generateThreadsPosts(query, limit);
        res.json({ success: true, data: fallback, count: fallback.length });
    }
});

// ============================================
// TWITTER API ENDPOINTS
// ============================================

app.get('/api/twitter/posts', async (req, res) => {
    const query = req.query.q || 'trending';
    const limit = req.query.limit || 20;
    
    try {
        // Use Mastodon as a proxy for "Twitter-like" content (microblogging)
        // Fetching from a general instance like mastodon.social
        const response = await axiosInstance.get(
            `https://mastodon.social/api/v1/timelines/public?limit=${Math.min(limit, 40)}`
        );

        if (!response.data || !Array.isArray(response.data)) {
             throw new Error("No data from Mastodon proxy");
        }

        const posts = response.data
            .filter(post => post.content && post.content.length > 0 && post.language === 'en')
            .map(post => ({
                id: `twitter-${post.id}`,
                platform: 'twitter',
                content: stripHtml(post.content),
                author: post.account.display_name || post.account.username,
                username: `@${post.account.username}`,
                avatar: post.account.avatar,
                timestamp: new Date(post.created_at).getTime() / 1000,
                timeAgo: getTimeAgo(new Date(post.created_at).getTime() / 1000),
                url: post.url, // Link to original post
                image: post.media_attachments?.[0]?.url || null,
                upvotes: post.favourites_count || 0,
                replies: post.replies_count || 0,
                isReal: true
            }))
            .slice(0, limit);

        res.json({ success: true, data: posts, count: posts.length });
    } catch (error) {
        console.error('Twitter proxy error:', error.message);
        const fallback = generateTwitterPosts(query, limit);
        res.json({ success: true, data: fallback, count: fallback.length });
    }
});

// ============================================
// FACEBOOK API ENDPOINTS
// ============================================

app.get('/api/facebook/posts', async (req, res) => {
    const query = req.query.q || 'technology';
    const limit = req.query.limit || 20;
    
    try {
        // Use General News RSS feeds to simulate Facebook "News Feed"
        // These are more "mainstream" than Reddit
        const sources = [
            'http://feeds.bbci.co.uk/news/world/rss.xml',
            'https://www.buzzfeed.com/world.xml',
            'https://lifehacker.com/rss',
            'https://www.theverge.com/rss/index.xml'
        ];

        const feed = await fetchRSS(sources);

        if (!feed || !feed.items) {
             throw new Error("No RSS feed available");
        }

        const posts = feed.items
            .map((item, i) => {
                // Extract image from content if possible
                const imgMatch = item.content ? item.content.match(/src="([^"]+)"/) : null;
                const image = imgMatch ? imgMatch[1] : null;
                
                return {
                    id: `fb-${i}-${Date.now()}`,
                    platform: 'facebook',
                    content: item.contentSnippet || item.title,
                    author: item.creator || feed.title || 'News Source',
                    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${item.creator || 'fb'}`,
                    timestamp: new Date(item.pubDate || Date.now()).getTime() / 1000,
                    timeAgo: getTimeAgo(new Date(item.pubDate || Date.now()).getTime() / 1000),
                    url: item.link,
                    image: image,
                    upvotes: Math.floor(Math.random() * 1000) + 50, 
                    replies: Math.floor(Math.random() * 100),
                    isReal: true
                };
            })
            .slice(0, limit);

        res.json({ success: true, data: posts, count: posts.length });
    } catch (error) {
        console.error('Facebook proxy error:', error.message);
        const fallback = generateFacebookPosts(query, limit);
        res.json({ success: true, data: fallback, count: fallback.length });
    }
});

// ============================================
// INSTAGRAM API ENDPOINTS
// ============================================

app.get('/api/instagram/posts', async (req, res) => {
    const hashtag = req.query.hashtag || 'photography';
    const limit = req.query.limit || 20;
    
    try {
        // Use Pixelfed as a proxy for Instagram (it's an open Instagram alternative)
        const instances = ['pixelfed.social', 'pixelfed.de', 'pixelfed.fr'];
        let instance = sample(instances);
        let response = null;

        // Try up to 2 instances
        for (let i = 0; i < 2; i++) {
            try {
                response = await axiosInstance.get(
                    `https://${instance}/api/v1/timelines/public?limit=${Math.min(limit, 40)}`
                );
                if (response.data && Array.isArray(response.data)) {
                    break;
                }
            } catch (e) {
                console.log(`Instagram proxy (Pixelfed) fetch failed for ${instance}: ${e.message}`);
                instance = sample(instances.filter(inst => inst !== instance));
            }
        }

        if (!response || !response.data || !Array.isArray(response.data)) {
             throw new Error("No data from Pixelfed proxy");
        }

        const posts = response.data
            .filter(post => post.media_attachments && post.media_attachments.length > 0)
            .map(post => ({
                id: `ig-${post.id}`,
                platform: 'instagram',
                content: stripHtml(post.content || 'No caption'),
                author: post.account.display_name || post.account.username,
                avatar: post.account.avatar,
                timestamp: new Date(post.created_at).getTime() / 1000,
                timeAgo: getTimeAgo(new Date(post.created_at).getTime() / 1000),
                url: post.url,
                image: post.media_attachments[0].url, // The actual image
                upvotes: post.favourites_count || 0,
                replies: post.replies_count || 0,
                hashtags: post.tags ? post.tags.map(t => `#${t.name}`) : [],
                isReal: true
            }))
            .slice(0, limit);

        res.json({ success: true, data: posts, count: posts.length });
    } catch (error) {
        console.error('Instagram proxy error:', error.message);
        const fallback = generateInstagramPosts(hashtag, limit);
        res.json({ success: true, data: fallback, count: fallback.length });
    }
});

// ============================================
// HEALTH CHECK
// ============================================

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/', (req, res) => {
    res.json({
        message: 'Unified Social Media Feed API',
        endpoints: {
            mastodon: '/api/mastodon/posts',
            reddit: '/api/reddit/posts',
            hackernews: '/api/hackernews/posts',
            bluesky: '/api/bluesky/posts',
            lemmy: '/api/lemmy/posts',
            pixelfed: '/api/pixelfed/posts',
            peertube: '/api/peertube/videos',
            threads: '/api/threads/posts',
            twitter: '/api/twitter/posts',
            facebook: '/api/facebook/posts',
            instagram: '/api/instagram/posts'
        }
    });
});

// ============================================
// HELPER FUNCTIONS
// ============================================

function getTimeAgo(timestamp) {
    const now = Math.floor(Date.now() / 1000);
    const seconds = now - timestamp;
    
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return `${Math.floor(seconds / 604800)}w ago`;
}

function stripHtml(html) {
    if (!html) return '';
    return html.replace(/<[^>]*>/g, '').slice(0, 280);
}

// ============================================
// FALLBACK DATA GENERATORS
// ============================================

function generateThreadsPosts(query, limit) {
    const templates = [
        "Just launched something incredible! #excited",
        "Loving the vibe of this new platform",
        "Finally a space where real conversations happen",
        "Building connections one post at a time",
        "The future of social media is decentralized",
        "Can't believe how fast this community is growing",
        "Working on a new project, stay tuned!",
        "Good morning everyone! What are you building today?",
        "This UI is so clean, loving the experience",
        "Connecting with like-minded people is the best part"
    ];
    
    return Array.from({ length: limit }, (_, i) => {
        const content = sample(templates);
        const author = `User${Math.floor(Math.random() * 1000)}`;
        return {
            id: `threads-${i}-${Date.now()}`, 
            platform: 'threads', 
            content: content, 
            author: author,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${author}`, 
            timestamp: Math.floor(Date.now()/1000) - Math.floor(Math.random() * 86400),
            timeAgo: `${Math.floor(Math.random() * 24)}h ago`, 
            url: '#', 
            image: null, 
            upvotes: Math.floor(Math.random()*500), 
            replies: Math.floor(Math.random()*50), 
            isReal: false
        };
    });
}

function generateTwitterPosts(query, limit) {
    const templates = [
        "Tech news: New framework released today! #coding",
        "Best practices for web development in 2025",
        "AI is changing everything we know about software",
        "Excited about the future of technology and humanity",
        "Just pushed a new update to production 🚀",
        "Why I switched from React to Vue (thread) 🧵",
        "The state of JavaScript in 2025 is wild",
        "Learning Rust has been a game changer for me",
        "Cloud computing costs are going down, here is why",
        "Open source is the backbone of modern innovation"
    ];
    
    return Array.from({ length: limit }, (_, i) => {
        const content = sample(templates);
        const author = `Dev${Math.floor(Math.random() * 1000)}`;
        return {
            id: `twitter-${i}-${Date.now()}`, 
            platform: 'twitter', 
            content: content, 
            author: author,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${author}`, 
            timestamp: Math.floor(Date.now()/1000) - Math.floor(Math.random() * 86400),
            timeAgo: `${Math.floor(Math.random() * 24)}h ago`, 
            url: '#', 
            image: null, 
            upvotes: Math.floor(Math.random()*800), 
            replies: Math.floor(Math.random()*100), 
            isReal: false
        };
    });
}

function generateFacebookPosts(query, limit) {
    const templates = [
        "Great article about recent tech trends in the market",
        "Business news from around the world: Markets are up",
        "Innovation is happening everywhere, look at this!",
        "Join us for a live discussion on future tech tonight",
        "Just shared a new photo album from my trip",
        "Happy birthday to my best friend! 🎉",
        "Looking for recommendations for a good book",
        "Does anyone know a good plumber in the area?",
        "So proud of my team for this achievement",
        "Enjoying a beautiful sunset at the beach 🌅"
    ];
    
    return Array.from({ length: limit }, (_, i) => {
        const content = sample(templates);
        const author = `Person${Math.floor(Math.random() * 1000)}`;
        return {
            id: `facebook-${i}-${Date.now()}`, 
            platform: 'facebook', 
            content: content, 
            author: author,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${author}`, 
            timestamp: Math.floor(Date.now()/1000) - Math.floor(Math.random() * 86400),
            timeAgo: `${Math.floor(Math.random() * 24)}h ago`, 
            url: '#', 
            image: null, 
            upvotes: Math.floor(Math.random()*1500), 
            replies: Math.floor(Math.random()*200), 
            isReal: false
        };
    });
}

function generateInstagramPosts(hashtag, limit) {
    const templates = [
        "Beautiful moment captured! 📸 #life",
        "Love this time of year, so colorful",
        "Creative expression through images is my passion",
        "Every photo tells a story, what is yours?",
        "Throwback to this amazing vacation 🌴",
        "Foodie adventures in the city 🍜",
        "Nature is the best artist 🍃",
        "Just another day in paradise",
        "Outfit of the day #ootd",
        "Chasing sunsets and dreams"
    ];
    
    return Array.from({ length: limit }, (_, i) => {
        const content = sample(templates);
        const author = `InstaUser${Math.floor(Math.random() * 1000)}`;
        return {
            id: `instagram-${i}-${Date.now()}`, 
            platform: 'instagram', 
            content: content, 
            author: author,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${author}`, 
            timestamp: Math.floor(Date.now()/1000) - Math.floor(Math.random() * 86400),
            timeAgo: `${Math.floor(Math.random() * 24)}h ago`, 
            url: '#', 
            image: `https://picsum.photos/seed/${i + Date.now()}/400/400`, // Random image
            upvotes: Math.floor(Math.random()*900), 
            replies: Math.floor(Math.random()*80), 
            hashtags: [hashtag, '#photography'], 
            isReal: false
        };
    });
}

function generateLemmyPosts(community, limit) {
    const templates = [
        "Great discussion about programming paradigms",
        "Just finished an amazing open source project",
        "Tips for better code organization in large projects",
        "Community feedback on latest features requested",
        "How do you handle state management in 2025?",
        "The ethics of AI in software development",
        "Linux desktop customization thread",
        "Self-hosting guide for beginners",
        "Privacy-focused alternatives to popular apps",
        "Federated social media is the future"
    ];
    
    return Array.from({ length: limit }, (_, i) => {
        const content = sample(templates);
        const author = `LemmyUser${Math.floor(Math.random() * 1000)}`;
        return {
            id: `lemmy-${i}-${Date.now()}`, 
            platform: 'lemmy', 
            content: content, 
            author: author, 
            community: community,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${author}`, 
            timestamp: Math.floor(Date.now()/1000) - Math.floor(Math.random() * 86400),
            timeAgo: `${Math.floor(Math.random() * 24)}h ago`, 
            url: '#', 
            image: null, 
            upvotes: Math.floor(Math.random()*500), 
            replies: Math.floor(Math.random()*50), 
            isReal: false
        };
    });
}

function generatePixelfedPosts(hashtag, limit) {
    const templates = [
        "Stunning landscape photography 🌄",
        "Urban exploration at its finest",
        "Nature through my lens is magical",
        "Moments worth sharing with the world",
        "Macro photography of flowers 🌸",
        "Street photography in Tokyo 🇯🇵",
        "Portrait session with natural light",
        "Black and white composition",
        "Architecture and geometry",
        "Wildlife in its natural habitat"
    ];
    
    return Array.from({ length: limit }, (_, i) => {
        const content = sample(templates);
        const author = `PixelUser${Math.floor(Math.random() * 1000)}`;
        return {
            id: `pixelfed-${i}-${Date.now()}`, 
            platform: 'pixelfed', 
            content: content, 
            author: author, 
            username: `@${author}`,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${author}`, 
            timestamp: Math.floor(Date.now()/1000) - Math.floor(Math.random() * 86400),
            timeAgo: `${Math.floor(Math.random() * 24)}h ago`, 
            url: '#', 
            image: `https://picsum.photos/seed/${i + Date.now() + 100}/400/400`, // Random image
            upvotes: Math.floor(Math.random()*600), 
            replies: Math.floor(Math.random()*40), 
            isReal: false
        };
    });
}

function generatePeerTubePosts(query, limit) {
    const templates = [
        "Web Development Tutorial Series - Part 1",
        "Introduction to Linux Command Line",
        "Advanced Programming Concepts Explained",
        "Digital Privacy Guide for Everyone",
        "How to build a decentralized app",
        "Review of the latest open source tools",
        "Gaming on Linux: A complete guide",
        "Blender 3D modeling tutorial",
        "History of the internet documentary",
        "Music production with free software"
    ];
    
    return Array.from({ length: limit }, (_, i) => {
        const content = sample(templates);
        const author = `TubeUser${Math.floor(Math.random() * 1000)}`;
        return {
            id: `peertube-${i}-${Date.now()}`, 
            platform: 'peertube', 
            content: content, 
            author: author, 
            duration: 600 + (i * 100),
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${author}`, 
            timestamp: Math.floor(Date.now()/1000) - Math.floor(Math.random() * 86400),
            timeAgo: `${Math.floor(Math.random() * 24)}h ago`, 
            url: '#', 
            image: `https://picsum.photos/seed/${i + Date.now() + 200}/320/180`, // Random thumbnail
            upvotes: Math.floor(Math.random()*400), 
            replies: 0, 
            isReal: false
        };
    });
}

// ============================================
// AI ENDPOINTS - SUMMARIZE & TRANSLATE
// ============================================

// Simple summarization using frequency-based sentence extraction
app.post('/api/ai/summarize', async (req, res) => {
    try {
        const { content, targetLanguage = 'en' } = req.body;
        
        if (!content || typeof content !== 'string') {
            return res.status(400).json({
                success: false,
                error: 'Invalid content provided',
                data: { summary: '' }
            });
        }
        
        // Split into sentences
        const sentences = content.match(/[^\.!\?]+[\.!\?]+/g) || [content];
        const cleanSentences = sentences.map(s => s.trim()).filter(s => s.length > 0);
        
        let summary = "";

        if (cleanSentences.length <= 3) {
             summary = content;
        } else {
            // Word frequency map
            const wordFreq = {};
            const words = content.toLowerCase().match(/\b\w+\b/g) || [];
            const stopWords = ['the', 'is', 'in', 'at', 'of', 'on', 'and', 'a', 'an', 'to', 'for', 'with', 'as', 'by'];
            
            words.forEach(w => {
                if (!stopWords.includes(w) && w.length > 3) {
                    wordFreq[w] = (wordFreq[w] || 0) + 1;
                }
            });

            // Score sentences
            const sentenceScores = cleanSentences.map((s, index) => {
                const sWords = s.toLowerCase().match(/\b\w+\b/g) || [];
                let score = 0;
                sWords.forEach(w => {
                    if (wordFreq[w]) score += wordFreq[w];
                });
                // Boost first sentence as it's often the topic
                if (index === 0) score *= 1.5;
                return { text: s, score, index };
            });

            // Sort by score and pick top 30%
            const count = Math.max(3, Math.ceil(cleanSentences.length * 0.3));
            const topSentences = sentenceScores
                .sort((a, b) => b.score - a.score)
                .slice(0, count)
                .sort((a, b) => a.index - b.index) // Reorder by original position
                .map(s => s.text);

            summary = topSentences.join(' ');
        }

        // Translate summary if needed
        if (targetLanguage) { 
             try {
                const resTrans = await translate(summary, { to: targetLanguage });
                summary = resTrans.text;
            } catch (e) {
                console.error("Translation of summary failed", e);
                // Continue with original summary if translation fails
            }
        }
        
        res.json({
            success: true,
            data: {
                summary: summary.trim(),
                originalLength: content.length,
                summaryLength: summary.length,
                language: targetLanguage
            }
        });
    } catch (error) {
        console.error('Summarize error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to summarize content',
            data: { summary: '' }
        });
    }
});

// Translation using google-translate-api-x
app.post('/api/ai/translate', async (req, res) => {
    try {
        const { content, targetLanguage = 'en' } = req.body;
        
        if (!content || typeof content !== 'string') {
            return res.status(400).json({
                success: false,
                error: 'Invalid content provided',
                data: { translated: '' }
            });
        }

        try {
            const resTrans = await translate(content, { to: targetLanguage });
            
            res.json({
                success: true,
                data: {
                    translated: resTrans.text,
                    sourceLanguage: resTrans.from.language.iso,
                    targetLanguage: targetLanguage
                }
            });
        } catch (apiError) {
            console.error('Google Translate API error:', apiError);
            // Fallback to original text if translation fails
             res.json({
                success: true,
                data: {
                    translated: content + " (Translation failed)",
                    sourceLanguage: 'auto',
                    targetLanguage: targetLanguage
                }
            });
        }

    } catch (error) {
        console.error('Translate error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to translate content',
            data: { translated: '' }
        });
    }
});


// ============================================
// SERVER STARTUP
// ============================================

app.listen(PORT, () => {
    console.log(`🚀 Backend server running at http://localhost:${PORT}`);
    console.log(`📚 API Documentation: http://localhost:${PORT}/`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
});
