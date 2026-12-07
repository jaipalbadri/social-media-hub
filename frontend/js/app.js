// frontend/js/app.js - Main application logic

class AppManager {
  constructor(apiClient, uiManager) {
    this.apiClient = apiClient;
    this.uiManager = uiManager;

    this.currentPlatform = "mastodon";
    this.currentLanguage = "en";
    this.autoSummarize = false;
    this.autoTranslate = false;
    this.pendingTranslationPostIds = new Set();
    this.activeTranslationPostIds = new Set();
    this.localSummaryNoticeShown = false;
    this.currentInstance = "mastodon.social";
    this.currentPosts = [];
    this.showSavedOnly = false;
    this.currentSearchQuery = "";
    this.backendAvailable = false;
    this._searchTimeout = null;
    this.localPostsKey = "socialhub.localPosts";
    this._loadRequestId = 0;
    this._localPostsDatabase = null;
    this._localImageUrls = new Map();
  }

  async initialize() {
    try {
      this.backendAvailable = await this.apiClient.checkHealth();

      if (!this.backendAvailable) {
        this.uiManager.showToast(
          "Backend unavailable. Using fallback data.",
          "warning",
        );
      }

      this.setupEventListeners();
      await this.loadPosts("mastodon");

      console.log("✅ Application initialized");
    } catch (error) {
      console.error("Initialization error:", error);
      this.uiManager.showErrorState(
        "Failed to initialize. Please check the backend server is running on port 3000.",
      );
    }
  }

  setupEventListeners() {
    // Platform switching
    document.querySelectorAll(".nav-item").forEach((button) => {
      button.addEventListener("click", (e) => {
        const platform = e.currentTarget.getAttribute("data-platform");
        if (platform) this.switchPlatform(platform);
      });
    });

    // Sidebar toggle
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebar-overlay");

    if (sidebarToggle && sidebar) {
      sidebarToggle.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        if (overlay) overlay.classList.toggle("visible");
      });
    }

    if (overlay) {
      overlay.addEventListener("click", () => {
        sidebar.classList.remove("open");
        overlay.classList.remove("visible");
      });
    }

    // Refresh button
    const refreshBtn = document.getElementById("refresh-btn");
    if (refreshBtn) {
      refreshBtn.onclick = async (e) => {
        e.preventDefault();
        refreshBtn.classList.add("spinning");
        refreshBtn.disabled = true;
        try {
          await this.loadPosts(this.currentPlatform);
        } catch (err) {
          this.uiManager.showToast("Failed to refresh", "error");
        } finally {
          setTimeout(() => {
            refreshBtn.classList.remove("spinning");
            refreshBtn.disabled = false;
          }, 600);
        }
      };
    }

    // Theme toggle
    const themeBtn = document.getElementById("theme-toggle-btn");
    if (themeBtn) {
      themeBtn.onclick = () => {
        document.body.classList.toggle("dark-mode");
        const isDark = document.body.classList.contains("dark-mode");
        localStorage.setItem("theme", isDark ? "dark" : "light");
      };
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme === "light") document.body.classList.remove("dark-mode");
      else document.body.classList.add("dark-mode");
    }

    // Language selection
    const languageSelector = document.getElementById("language");
    if (languageSelector) {
      languageSelector.addEventListener("change", (e) => {
        this.currentLanguage = e.target.value;
        if (this.currentLanguage !== "en" && this.pendingTranslationPostIds.size) {
          const pendingPostIds = Array.from(this.pendingTranslationPostIds);
          this.pendingTranslationPostIds.clear();
          if (this.autoTranslate) this.translateAllPosts();
          else pendingPostIds.forEach((postId) => this.translatePost(postId));
        } else if (this.autoTranslate) {
          this.translateAllPosts();
        }
        if (this.autoSummarize) this.summarizeAllPosts();
      });
    }

    // Auto-summarize toggle
    const autoSummarizeToggle = document.getElementById("auto-summarize");
    if (autoSummarizeToggle) {
      autoSummarizeToggle.addEventListener("change", (e) => {
        this.autoSummarize = e.target.checked;
        if (this.autoSummarize) {
          this.uiManager.showToast("Auto-summarize enabled", "info");
          this.summarizeAllPosts();
        } else {
          this.hideAllSummaries();
        }
      });
    }

    // Auto-translate toggle
    const autoTranslateToggle = document.getElementById("auto-translate");
    if (autoTranslateToggle) {
      autoTranslateToggle.addEventListener("change", (e) => {
        this.autoTranslate = e.target.checked;
        if (this.autoTranslate) {
          this.uiManager.showToast("Auto-translate enabled", "info");
          this.translateAllPosts();
        } else if (!this.autoTranslate) {
          this.restoreOriginalContent();
        }
      });
    }

    // Search input
    const searchInput = document.getElementById("search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        clearTimeout(this._searchTimeout);
        this._searchTimeout = setTimeout(() => {
          this.filterPosts(e.target.value.trim());
        }, 300);
      });

      searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          searchInput.value = "";
          this.filterPosts("");
        }
      });
    }

    const savedPostsToggle = document.getElementById("saved-posts-toggle");
    if (savedPostsToggle) {
      savedPostsToggle.addEventListener("click", () => {
        this.showSavedOnly = !this.showSavedOnly;
        savedPostsToggle.setAttribute("aria-pressed", String(this.showSavedOnly));
        savedPostsToggle.innerHTML = `<span aria-hidden="true">🔖</span> ${
          this.showSavedOnly ? "Show all" : "Show saved"
        }`;
        this.filterPosts(this.currentSearchQuery);
      });
    }

    const composer = document.getElementById("post-composer");
    const composerForm = document.getElementById("post-composer-form");
    const composerContent = document.getElementById("composer-content");
    const composerImage = document.getElementById("composer-image");
    const imagePreview = document.getElementById("composer-image-preview");
    const imagePreviewImg = document.getElementById("composer-image-preview-img");
    const openComposerBtn = document.getElementById("create-post-btn");
    const submitPostBtn = composerForm?.querySelector('[type="submit"]');
    let imagePreviewUrl = null;

    const clearSelectedImage = (clearInput = true) => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
      imagePreviewUrl = null;
      if (clearInput && composerImage) composerImage.value = "";
      if (imagePreviewImg) imagePreviewImg.removeAttribute("src");
      if (imagePreview) imagePreview.hidden = true;
    };

    const closeComposer = () => {
      if (composer && composer.open) composer.close();
      if (composerForm) composerForm.reset();
      clearSelectedImage();
    };

    if (openComposerBtn && composer && composerContent && composerForm) {
      openComposerBtn.addEventListener("click", () => {
        const platformName = this.getPlatformName(this.currentPlatform);
        document.getElementById("composer-title").textContent =
          `Create a ${platformName} post`;
        document.getElementById("composer-platform").textContent =
          `This post will appear only in your ${platformName} feed.`;
        composerForm.reset();
        clearSelectedImage();
        composer.showModal();
        composerContent.focus();
      });
    }

    document.getElementById("composer-close")?.addEventListener("click", closeComposer);
    document.getElementById("composer-cancel")?.addEventListener("click", closeComposer);

    composerImage?.addEventListener("change", () => {
      const file = composerImage.files?.[0];
      clearSelectedImage(false);
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        this.uiManager.showToast("Choose an image file.", "error");
        clearSelectedImage();
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        this.uiManager.showToast("Image must be 10 MB or smaller.", "error");
        clearSelectedImage();
        return;
      }
      imagePreviewUrl = URL.createObjectURL(file);
      imagePreviewImg.src = imagePreviewUrl;
      imagePreview.hidden = false;
    });

    document.getElementById("composer-image-remove")?.addEventListener("click", clearSelectedImage);

    if (composerForm && composerContent && composer) {
      composerForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const content = composerContent.value.trim();
        const imageFile = composerImage?.files?.[0] || null;
        if (!content && !imageFile) {
          this.uiManager.showToast("Write a post or choose an image first.", "error");
          composerContent.focus();
          return;
        }

        const platform = this.currentPlatform;
        const post = {
          id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          platform,
          content,
          author: "You",
          timestamp: Math.floor(Date.now() / 1000),
          timeAgo: "just now",
          url: "#",
          upvotes: 0,
          replies: 0,
          shares: 0,
          isLocal: true,
          imageBlob: imageFile,
        };

        if (submitPostBtn) submitPostBtn.disabled = true;
        try {
          await this.storeLocalPost(post);
          const renderedPost = this.prepareLocalPost(post);
          this.currentPosts.unshift(renderedPost);
          this.uiManager.addPost(renderedPost, platform, true);
          closeComposer();
          this.uiManager.showToast(
            `Post saved to your ${this.getPlatformName(platform)} feed on this device.`,
            "success",
          );
        } catch (error) {
          console.error("Could not save local post:", error);
          this.uiManager.showToast(
            "Could not save the post. Check that browser storage is available and try a smaller image.",
            "error",
          );
        } finally {
          if (submitPostBtn) submitPostBtn.disabled = false;
        }
      });
    }
  }

  getPlatformName(platform) {
    const navItem = document.querySelector(
      `.nav-item[data-platform="${platform}"] .nav-label`,
    );
    return navItem?.textContent.trim() || platform;
  }

  openLocalPostsDatabase() {
    if (this._localPostsDatabase) return this._localPostsDatabase;
    if (!window.indexedDB) {
      return Promise.reject(new Error("IndexedDB is unavailable."));
    }

    this._localPostsDatabase = new Promise((resolve, reject) => {
      const request = window.indexedDB.open("socialhub-local-posts", 1);
      request.onupgradeneeded = () => {
        const store = request.result.createObjectStore("posts", {
          keyPath: "id",
        });
        store.createIndex("platform", "platform", { unique: false });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () =>
        reject(request.error || new Error("Could not open post storage."));
      request.onblocked = () =>
        reject(new Error("Post storage is blocked by another open tab."));
    });
    return this._localPostsDatabase;
  }

  async storeLocalPost(post) {
    const database = await this.openLocalPostsDatabase();
    await new Promise((resolve, reject) => {
      const transaction = database.transaction("posts", "readwrite");
      transaction.objectStore("posts").put(post);
      transaction.oncomplete = resolve;
      transaction.onerror = () =>
        reject(transaction.error || new Error("Could not save post."));
      transaction.onabort = () =>
        reject(transaction.error || new Error("Post save was cancelled."));
    });
  }

  async getLocalPosts(platform) {
    const database = await this.openLocalPostsDatabase();
    const savedPosts = await new Promise((resolve, reject) => {
      const transaction = database.transaction("posts", "readonly");
      const request = transaction
        .objectStore("posts")
        .index("platform")
        .getAll(platform);
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () =>
        reject(request.error || new Error("Could not load saved posts."));
    });

    if (savedPosts.length > 0) {
      return savedPosts
        .sort((a, b) => b.timestamp - a.timestamp)
        .map((post) => this.prepareLocalPost(post));
    }

    const stored = localStorage.getItem(`${this.localPostsKey}.${platform}`);
    if (!stored) return [];
    const legacyPosts = JSON.parse(stored);
    if (!Array.isArray(legacyPosts)) {
      throw new Error(`Saved posts for ${platform} are invalid.`);
    }
    const validPosts = legacyPosts.filter(
      (post) =>
        post &&
        post.platform === platform &&
        typeof post.content === "string" &&
        typeof post.id === "string",
    );
    if (validPosts.length > 0) {
      await this.storeLocalPosts(validPosts);
    }
    return validPosts.map((post) => this.prepareLocalPost(post));
  }

  async storeLocalPosts(posts) {
    const database = await this.openLocalPostsDatabase();
    await new Promise((resolve, reject) => {
      const transaction = database.transaction("posts", "readwrite");
      const store = transaction.objectStore("posts");
      posts.forEach((post) => store.put(post));
      transaction.oncomplete = resolve;
      transaction.onerror = () =>
        reject(transaction.error || new Error("Could not migrate saved posts."));
      transaction.onabort = () =>
        reject(transaction.error || new Error("Post migration was cancelled."));
    });
  }

  prepareLocalPost(post) {
    let image = post.image || null;
    if (post.imageBlob instanceof Blob) {
      if (!this._localImageUrls.has(post.id)) {
        this._localImageUrls.set(post.id, URL.createObjectURL(post.imageBlob));
      }
      image = this._localImageUrls.get(post.id);
    }
    return { ...post, image };
  }

  filterPosts(query) {
    this.currentSearchQuery = query;
    const posts = document.querySelectorAll(".post");
    const q = query.toLowerCase();
    let visible = 0;

    posts.forEach((post) => {
      const content = (
        post.querySelector(".post-content")?.textContent || ""
      ).toLowerCase();
      const author = (
        post.querySelector(".post-author")?.textContent || ""
      ).toLowerCase();
      const matchesSearch = !q || content.includes(q) || author.includes(q);
      const matchesSaved =
        !this.showSavedOnly ||
        (post.dataset.id &&
          this.uiManager.isPostSaved(post.dataset.platform, post.dataset.id));
      const matches = matchesSearch && matchesSaved;
      post.style.display = matches ? "" : "none";
      if (matches) visible++;
    });

    // Show no results message
    let noResults = document.getElementById("no-search-results");
    if (visible === 0 && (q || this.showSavedOnly)) {
      if (!noResults) {
        noResults = document.createElement("div");
        noResults.id = "no-search-results";
        noResults.style.cssText =
          "text-align:center; padding:40px; color:var(--text-secondary); font-size:14px;";
        document.getElementById("feed").appendChild(noResults);
      }
      noResults.innerHTML = this.showSavedOnly && !q
        ? `<div style="font-size:36px; margin-bottom:12px;">🔖</div><p>No saved posts in this feed yet.</p>`
        : `<div style="font-size:36px; margin-bottom:12px;">🔍</div><p>No posts matching "<strong>${this.escapeHtml(query)}</strong>"</p>`;
    } else if (noResults) {
      noResults.remove();
    }
  }

  refreshPostVisibility() {
    this.filterPosts(this.currentSearchQuery);
  }

  escapeHtml(text) {
    return String(text).replace(
      /[&<>"']/g,
      (m) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;",
        })[m],
    );
  }

  async switchPlatform(platform) {
    this.pendingTranslationPostIds.clear();
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.toggle(
        "active",
        item.getAttribute("data-platform") === platform,
      );
    });

    // Close sidebar on mobile
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebar-overlay");
    if (sidebar) sidebar.classList.remove("open");
    if (overlay) overlay.classList.remove("visible");

    // Update nav title
    const platformNames = {
      mastodon: "🐘 Mastodon",
      bluesky: "🦋 Bluesky",
      threads: "🧵 Threads",
      lemmy: "🐂 Lemmy",
      reddit: "🤖 Reddit",
      pixelfed: "📸 Pixelfed",
      peertube: "🎬 PeerTube",
      youtube: "▶️ YouTube",
      hackernews: "🔗 HackerNews",
      twitter: "✖️ Twitter",
      instagram: "📷 Instagram",
      facebook: "👍 Facebook",
    };

    const titleElement = document.getElementById("platform-title");
    if (titleElement)
      titleElement.textContent = platformNames[platform] || platform;
    const feedHeading = document.getElementById("feed-heading");
    if (feedHeading) feedHeading.textContent = `${this.getPlatformName(platform)} posts`;

    // Clear search input
    const searchInput = document.getElementById("search-input");
    if (searchInput) searchInput.value = "";

    this.currentPlatform = platform;
    await this.loadPosts(platform);
  }

  async loadPosts(platform) {
    const requestId = ++this._loadRequestId;
    try {
      this.uiManager.showLoadingState(`Loading ${platform} posts...`);

      let posts = [];

      switch (platform) {
        case "mastodon":
          posts = await this.apiClient.getMastodonPosts(
            this.currentInstance,
            20,
          );
          break;
        case "bluesky":
          posts = await this.apiClient.getBlueskyPosts("trending", 20);
          break;
        case "threads":
          posts = await this.apiClient.getThreadsPosts("trending", 20);
          break;
        case "lemmy":
          posts = await this.apiClient.getLemmyPosts("programming", 20);
          break;
        case "reddit":
          posts = await this.apiClient.getRedditPosts("programming", 20);
          break;
        case "pixelfed":
          posts = await this.apiClient.getPixelfedPosts("photography", 20);
          break;
        case "peertube":
          posts = await this.apiClient.getPeerTubeVideos("trending", 20);
          break;
        case "youtube":
          posts = await this.apiClient.getYouTubeVideos("trending", 20);
          break;
        case "hackernews":
          posts = await this.apiClient.getHackerNewsPosts("top", 20);
          break;
        case "twitter":
          posts = await this.apiClient.getTwitterPosts("trending", 20);
          break;
        case "instagram":
          posts = await this.apiClient.getInstagramPosts("photography", 20);
          break;
        case "facebook":
          posts = await this.apiClient.getFacebookPosts("technology", 20);
          break;
        default:
          throw new Error(`Unknown platform: ${platform}`);
      }

      if (requestId !== this._loadRequestId || platform !== this.currentPlatform) {
        return;
      }

      const localPosts = await this.getLocalPosts(platform);
      if (requestId !== this._loadRequestId || platform !== this.currentPlatform) {
        return;
      }
      this.currentPosts = [...localPosts, ...posts];
      this.uiManager.renderPosts(this.currentPosts, platform);
      this.filterPosts(this.currentSearchQuery);

      if (this.autoSummarize) setTimeout(() => this.summarizeAllPosts(), 500);
      if (this.autoTranslate)
        setTimeout(() => this.translateAllPosts(), 500);
    } catch (error) {
      if (requestId !== this._loadRequestId || platform !== this.currentPlatform) {
        return;
      }
      console.error("Error loading posts:", error);
      this.uiManager.showErrorState("Failed to load posts. Please try again.");
    }
  }

  async summarizePost(postId) {
    try {
      const post = this.currentPosts.find(
        (p) => String(p.id) === String(postId),
      );
      if (!post) {
        this.uiManager.showError(String(postId), "Post not found");
        return;
      }
      const content = String(post.content || post.title || "").trim();
      if (!content) {
        this.uiManager.showError(String(postId), "This post has no text to summarize.", "summarize");
        return;
      }
      this.uiManager.showSummaryLoading(String(postId));
      const result = await this.apiClient.summarizePost(content);
      this.uiManager.showSummary(String(postId), result.summary, result.localFallback);
      if (result.localFallback && !this.localSummaryNoticeShown) {
        this.localSummaryNoticeShown = true;
        this.uiManager.showToast(
          "Backend unavailable; this summary was generated locally.",
          "warning",
        );
      }
    } catch (error) {
      console.error("Summarize error:", error);
      this.uiManager.showError(
        String(postId),
        error.message || "Failed to generate summary",
        "summarize",
      );
    }
  }

  async translatePost(postId) {
    try {
      const post = this.currentPosts.find(
        (p) => String(p.id) === String(postId),
      );
      if (!post) {
        this.uiManager.showError(String(postId), "Post not found");
        return;
      }
      const content = String(post.content || post.title || "").trim();
      if (!content) {
        this.uiManager.showError(String(postId), "This post has no text to translate.", "translate");
        return;
      }

      if ((this.currentLanguage || "en") === "en") {
        this.pendingTranslationPostIds.add(String(postId));
        this.uiManager.showToast(
          "Choose a target language; this post will translate automatically.",
          "info",
        );
        if (window.matchMedia("(max-width: 768px)").matches) {
          document.getElementById("sidebar")?.classList.add("open");
          document.getElementById("sidebar-overlay")?.classList.add("visible");
        }
        document.getElementById("language")?.focus();
        return;
      }

      const postKey = `${this.currentPlatform}:${String(postId)}`;
      if (this.activeTranslationPostIds.has(postKey)) return;
      this.activeTranslationPostIds.add(postKey);
      this.uiManager.showTranslationLoading(String(postId));
      try {
        const translated = await this.apiClient.translatePost(
          content,
          this.currentLanguage,
        );
        this.uiManager.showTranslation(String(postId), translated);
      } finally {
        this.activeTranslationPostIds.delete(postKey);
      }
    } catch (error) {
      console.error("Translate error:", error);
      this.uiManager.showError(
        String(postId),
        error.name === "TypeError"
          ? "Cannot reach the translation backend. Start it with npm start in the backend folder and check your internet connection."
          : error.message || "Failed to translate post",
        "translate",
      );
    }
  }

  summarizeAllPosts() {
    document.querySelectorAll(".post[data-id]").forEach((post, index) => {
      const postId = post.getAttribute("data-id");
      const data = this.currentPosts.find((item) => String(item.id) === postId);
      if (postId && (data?.content || data?.title)) {
        setTimeout(() => this.summarizePost(postId), index * 400);
      }
    });
  }

  translateAllPosts() {
    if ((this.currentLanguage || "en") === "en") {
      this.uiManager.showToast(
        "Choose a non-English language to auto-translate posts.",
        "info",
      );
      return;
    }

    document.querySelectorAll(".post[data-id]").forEach((post, index) => {
      const postId = post.getAttribute("data-id");
      const data = this.currentPosts.find((item) => String(item.id) === postId);
      if (postId && (data?.content || data?.title)) {
        setTimeout(() => this.translatePost(postId), index * 400);
      }
    });
  }

  restorePostContent(postId) {
    // Restore in AppManager data (for translate logic)
    const post = this.currentPosts.find((p) => String(p.id) === String(postId));
    if (post) {
      // UIManager handles the actual DOM restoration
      this.uiManager.restorePostContent(String(postId));
    }
  }

  restoreOriginalContent() {
    this.currentPosts.forEach((post) => {
      this.uiManager.restorePostContent(String(post.id));
    });
  }

  hideAllSummaries() {
    document.querySelectorAll(".ai-summary").forEach((el) => el.remove());
  }
}
