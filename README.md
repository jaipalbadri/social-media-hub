# SocialHub

SocialHub is a unified social media aggregation platform that consolidates content from various social networks into a single, streamlined interface. Built with a Node.js backend and a vanilla JavaScript frontend, it normalizes data from disparate sources—including Mastodon, Reddit, Bluesky, and RSS feeds—to provide a consistent user experience.

The application integrates AI-powered features for real-time content summarization and translation, supporting a wide range of global and regional languages.

## Features

- **Unified Content Aggregation**: Fetches and normalizes posts from open protocols (ActivityPub, AT Protocol) and mainstream platforms via proxies.
  - Supported Platforms: Mastodon, Reddit, Bluesky, Threads, Lemmy, Pixelfed, PeerTube, HackerNews, Twitter, Facebook, Instagram.
- **Real-Time Data**: Utilizes direct API integrations and RSS feed parsing to deliver live content.
- **Platform-specific post composer**: Save text and images to a separate local SocialHub feed for each platform. Posts are stored in the browser and are not published to external accounts.
- **Local bookmarks**: Save posts on this device and filter the current feed to show only saved posts.
- **AI Integration**:
  - **Summarization**: Condenses long posts in place, with Undo and a share-summary action. It falls back to local summarization if the backend is unavailable.
  - **Translation**: On-the-fly translation of posts into user-selected languages.
- **Internationalization (i18n)**: Extensive support for 20+ languages, including specific support for Indian languages (Hindi, Telugu, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati).
- **Responsive Design**: Mobile-first UI with dark mode support, built without heavy frontend frameworks.

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Data Fetching**: Axios, RSS-Parser
- **Translation/NLP**: google-translate-api-x

### Frontend
- **Core**: HTML5, CSS3, JavaScript (ES6+)
- **Architecture**: Component-based class structure (AppManager, UIManager, APIClient)
- **Styling**: CSS Variables, Flexbox/Grid

## Prerequisites

- Node.js (v14.0.0 or higher)
- npm (v6.0.0 or higher)

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/socialhub.git
   cd socialhub
   ```

2. **Install Backend Dependencies**
   Navigate to the backend directory and install the required packages.
   ```bash
   cd backend
   npm install
   ```

3. **Start the Server**
   Start the Express API server.
   ```bash
   node server.js
   ```
   The server will initialize on `http://localhost:3000`.

4. **Run the Client**
   Serve the frontend files using a static file server.
   ```bash
   cd ../frontend
   npx http-server
   ```
   Access the application at `http://localhost:8080` (or the port specified by your http-server).

## API Documentation

The backend exposes a RESTful API for retrieving normalized social media data.

### Social Media Endpoints

All platform endpoints follow the pattern `GET /api/<platform>/posts`.

| Platform | Endpoint | Query Parameters | Description |
|----------|----------|------------------|-------------|
| **Mastodon** | `/api/mastodon/posts` | `instance`, `limit` | Fetches public timeline from specified instance. |
| **Reddit** | `/api/reddit/posts` | `subreddit`, `limit` | Fetches hot posts from specified subreddit. |
| **Bluesky** | `/api/bluesky/posts` | `q`, `limit` | Fetches trending posts from Bluesky network. |
| **Twitter** | `/api/twitter/posts` | `q`, `limit` | Fetches tech/dev updates via proxy. |
| **Facebook** | `/api/facebook/posts` | `q`, `limit` | Fetches global news feed via RSS. |
| **Instagram** | `/api/instagram/posts` | `hashtag`, `limit` | Fetches image feed via Pixelfed proxy. |
| **Threads** | `/api/threads/posts` | `q`, `limit` | Fetches Threads updates. |
| **Lemmy** | `/api/lemmy/posts` | `community`, `limit` | Fetches posts from federated communities. |
| **Pixelfed** | `/api/pixelfed/posts` | `hashtag`, `limit` | Fetches federated image posts. |
| **PeerTube** | `/api/peertube/videos` | `q`, `limit` | Searches decentralized video network. |
| **HackerNews**| `/api/hackernews/posts`| `type`, `limit` | Fetches top stories from HackerNews. |

### AI Services

#### Summarize Content
`POST /api/ai/summarize`

**Body:**
```json
{
  "content": "String content to summarize"
}
```

#### Translate Content
`POST /api/ai/translate`

**Body:**
```json
{
  "content": "String content to translate",
  "targetLanguage": "es"
}
```

## Project Structure

```
project/
├── backend/
│   ├── server.js           # Entry point and route definitions
│   └── package.json        # Backend dependencies
├── frontend/
│   ├── index.html          # Application entry point
│   ├── css/
│   │   ├── style.css       # Global styles and layout
│   │   └── modern.css      # Modern UI components
│   └── js/
│       ├── app.js          # Application state management
│       ├── api-client.js   # HTTP client service
│       └── ui.js           # DOM manipulation and rendering
└── README.md
```

## License

This project is licensed under the MIT License.

## Architecture

### Backend (Express.js)
- RESTful API server
- Integrates with external APIs (Mastodon, Reddit)
- Provides AI endpoints for summarization and translation
- CORS-enabled for frontend communication
- Error handling and logging

### Frontend (Vanilla JavaScript)
- **api-client.js**: Handles all backend API calls
- **ui.js**: Manages DOM rendering and UI interactions
- **app.js**: Main application logic and state management
- Modular, class-based architecture for scalability

## Configuration

### Backend Configuration
Edit `backend/server.js` to configure:
- Default port (currently 3000)
- API rate limits
- CORS settings

### Frontend Configuration
Edit `frontend/js/api-client.js` to:
- Change backend URL (default: http://localhost:3000)
- Add authentication headers if needed

## AI Service Integration

Currently, the app uses mock AI implementations. To integrate real AI services:

1. **For Summarization**: Replace `generateMockSummary()` in `backend/server.js` with:
   - OpenAI API
   - Hugging Face Transformers
   - Google Cloud NLP

2. **For Translation**: Replace `generateMockTranslation()` in `backend/server.js` with:
   - Google Translate API
   - AWS Translate
   - Azure Translator

## Development

### Adding a New Platform
1. Create a new endpoint in `backend/server.js`
2. Add corresponding method in `frontend/js/api-client.js`
3. Add platform button in `frontend/index.html`
4. Handle in `switchPlatform()` function in `frontend/js/app.js`

### Error Handling
- Backend returns `{ success: false, error: "message" }` on failures
- Frontend catches errors and shows user-friendly messages
- Check browser console for detailed error logs

## Browser Support
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## Performance Tips
- Posts are paginated to 20 items per load
- Staggered API calls prevent rate limiting
- Caching could be added for better performance
- Lazy loading for images recommended

## Future Enhancements
- Authentication system
- User profiles and saved feeds
- Post scheduling
- Advanced search filters
- Dark mode
- Real AI integration
- Database for storing preferences
- WebSocket for real-time updates

## Troubleshooting

### Backend Not Running?
- Check if port 3000 is available
- Ensure Node.js is installed: `node --version`
- Check console for error messages

### API Calls Failing?
- Verify backend is running on http://localhost:3000
- Check CORS settings if accessing from different domain
- Verify internet connection for external API calls

### Frontend Not Loading?
- Clear browser cache
- Check browser console for JavaScript errors
- Verify all script files are in correct paths

## License
ISC

## Author
Created with ❤️ for the Unified Social Media community
