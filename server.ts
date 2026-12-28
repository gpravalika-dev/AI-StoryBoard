import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import { fal } from "@fal-ai/client";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure Fal.ai
if (process.env.FAL_KEY) {
  process.env.FAL_KEY = process.env.FAL_KEY;
}

let db: Database.Database;
try {
  db = new Database("storyboard.db");
  // Initialize database
  db.exec(`
    CREATE TABLE IF NOT EXISTS history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      type TEXT, -- 'story', 'trailer', 'feedback'
      input TEXT,
      output TEXT,
      emotion TEXT,
      genre TEXT,
      rating INTEGER DEFAULT 0,
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      email TEXT UNIQUE,
      role TEXT,
      theme TEXT DEFAULT 'light',
      theme_color TEXT DEFAULT 'indigo',
      avatar TEXT DEFAULT 'User',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS visits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visit_date DATE DEFAULT (DATE('now')),
      count INTEGER DEFAULT 0,
      UNIQUE(visit_date)
    );

    CREATE TABLE IF NOT EXISTS library (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      category TEXT,
      url TEXT,
      description TEXT
    );

    CREATE TABLE IF NOT EXISTS designs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      type TEXT,
      description TEXT,
      concept_art TEXT,
      design_sheet TEXT,
      video_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      content TEXT,
      media TEXT, -- JSON array of {url, type, name}
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER,
      user_id INTEGER,
      UNIQUE(post_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER,
      user_id INTEGER,
      content TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS connections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id_1 INTEGER,
      user_id_2 INTEGER,
      status TEXT DEFAULT 'pending', -- 'pending', 'accepted'
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id_1, user_id_2)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER,
      receiver_id INTEGER,
      content TEXT,
      media TEXT, -- JSON array of {url, type, name}
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS saved_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      post_id INTEGER,
      UNIQUE(user_id, post_id)
    );
  `);

  // Initial Library Content
  try {
    // Migration: Add avatar and theme_color if missing
    const tableInfo = db.prepare("PRAGMA table_info(users)").all() as any[];
    const hasAvatar = tableInfo.some(col => col.name === 'avatar');
    const hasThemeColor = tableInfo.some(col => col.name === 'theme_color');
    if (!hasAvatar) db.prepare("ALTER TABLE users ADD COLUMN avatar TEXT DEFAULT 'User'").run();
    if (!hasThemeColor) db.prepare("ALTER TABLE users ADD COLUMN theme_color TEXT DEFAULT 'indigo'").run();

    const commentsInfo = db.prepare("PRAGMA table_info(comments)").all() as any[];
    const hasParentId = commentsInfo.some(col => col.name === 'parent_id');
    if (!hasParentId) db.prepare("ALTER TABLE comments ADD COLUMN parent_id INTEGER DEFAULT NULL").run();

    const libraryCount = db.prepare("SELECT COUNT(*) as count FROM library").get() as { count: number };
    if (libraryCount.count === 0) {
      const initialResources = [
        { title: "No Film School", category: "Blog", url: "https://nofilmschool.com", description: "The leading resource for independent filmmakers." },
        { title: "IndieWire", category: "Blog", url: "https://www.indiewire.com", description: "The voice of creative independence in film and TV." },
        { title: "StudioBinder Blog", category: "Blog", url: "https://www.studiobinder.com/blog", description: "Production management and filmmaking insights." },
        { title: "Every Frame a Painting", category: "Video", url: "https://www.youtube.com/@everyframeapainting", description: "A classic video essay series on film form." },
        { title: "Lessons from the Screenplay", category: "Video", url: "https://www.youtube.com/@LessonsfromtheScreenplay", description: "Analyzing movie scripts to examine how stories are told." },
        { title: "Film Studies For Free", category: "Research Paper", url: "https://filmstudiesforfree.blogspot.com", description: "A web-archive of open-access film and moving image studies." }
      ];
      const insert = db.prepare("INSERT INTO library (title, category, url, description) VALUES (?, ?, ?, ?)");
      initialResources.forEach(res => insert.run(res.title, res.category, res.url, res.description));
    }

    // Seed Users and Posts for Community Feed
    const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
    if (userCount.count <= 1) { // If only demo user or none
      const seedUsers = [
        { id: 2, username: "Sarah_Director", email: "sarah@cinepilot.com", role: "Film Maker", avatar: "Ghost" },
        { id: 3, username: "Mike_Editor", email: "mike@cinepilot.com", role: "Film Maker", avatar: "Zap" },
        { id: 4, username: "Cinematic_Soul", email: "soul@cinepilot.com", role: "Influencer", avatar: "Smile" },
        { id: 5, username: "Alex_Producer", email: "alex@cinepilot.com", role: "Film Maker", avatar: "Star" },
        { id: 6, username: "Elena_Writer", email: "elena@cinepilot.com", role: "Film Maker", avatar: "Heart" }
      ];
      const insertUser = db.prepare("INSERT OR IGNORE INTO users (id, username, email, role, avatar) VALUES (?, ?, ?, ?, ?)");
      seedUsers.forEach(u => insertUser.run(u.id, u.username, u.email, u.role, u.avatar));

      const seedPosts = [
        { user_id: 2, content: "Just finished the first draft of my new sci-fi short! Looking for a concept artist to help visualize the alien landscape. #filmmaking #scifi", media: JSON.stringify([{ url: "https://picsum.photos/seed/scifi/800/400", type: "image/jpeg", name: "Concept.jpg" }]) },
        { user_id: 3, content: "Pro tip: Always double-check your audio levels before hitting record. Saved me hours in post today! 🎬", media: JSON.stringify([]) },
        { user_id: 4, content: "The lighting in the new Dune movie is absolutely breathtaking. A masterclass in visual storytelling. Who else is inspired? ✨", media: JSON.stringify([{ url: "https://picsum.photos/seed/dune/800/400", type: "image/jpeg", name: "Dune.jpg" }]) },
        { user_id: 5, content: "Looking for a dedicated team for a feature-length indie drama. Need a DP, Gaffer, and Sound Mixer. Shooting in LA this summer! 🎥 #hiring #indiefilm", media: JSON.stringify([]) },
        { user_id: 6, content: "Progress update: 50 pages into my new screenplay. It's a psychological thriller set in a remote lighthouse. The tension is building! ✍️ #screenwriting #progress", media: JSON.stringify([{ url: "https://picsum.photos/seed/lighthouse/800/400", type: "image/jpeg", name: "Lighthouse.jpg" }]) },
        { user_id: 3, content: "Just discovered a new color grading technique for night scenes. It gives that perfect 'noir' feel without losing shadow detail. Check it out! 🎞️", media: JSON.stringify([{ url: "https://picsum.photos/seed/noir/800/400", type: "image/jpeg", name: "Noir_Grade.jpg" }]) },
        { user_id: 4, content: "Cinema is not just about what you see, but what you feel. Every frame should tell a story. ❤️ #cinema #art", media: JSON.stringify([]) }
      ];
      const insertPost = db.prepare("INSERT INTO posts (user_id, content, media) VALUES (?, ?, ?)");
      seedPosts.forEach(p => insertPost.run(p.user_id, p.content, p.media));
    }
  } catch (e) {
    console.error("Failed to seed library:", e);
  }

  // Migration: Add rating and comment columns if they don't exist
  const tableInfo = db.prepare("PRAGMA table_info(history)").all() as any[];
  const hasUserId = tableInfo.some(col => col.name === 'user_id');
  const hasRating = tableInfo.some(col => col.name === 'rating');
  const hasComment = tableInfo.some(col => col.name === 'comment');

  const userTableInfo = db.prepare("PRAGMA table_info(users)").all() as any[];
  const hasAvatar = userTableInfo.some(col => col.name === 'avatar');
  if (!hasAvatar) {
    db.exec("ALTER TABLE users ADD COLUMN avatar TEXT");
  }

  if (!hasUserId) {
    db.exec("ALTER TABLE history ADD COLUMN user_id INTEGER");
  }
  if (!hasRating) {
    db.exec("ALTER TABLE history ADD COLUMN rating INTEGER DEFAULT 0");
  }
  if (!hasComment) {
    db.exec("ALTER TABLE history ADD COLUMN comment TEXT");
  }
} catch (error) {
  console.error("Failed to initialize database:", error);
  // Fallback to in-memory database if file-based fails
  db = new Database(":memory:");
  db.exec(`
    CREATE TABLE IF NOT EXISTS history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      type TEXT,
      input TEXT,
      output TEXT,
      emotion TEXT,
      genre TEXT,
      rating INTEGER DEFAULT 0,
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      email TEXT UNIQUE,
      role TEXT,
      theme TEXT DEFAULT 'light',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS visits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visit_date DATE DEFAULT (DATE('now')),
      count INTEGER DEFAULT 0,
      UNIQUE(visit_date)
    );
    CREATE TABLE IF NOT EXISTS library (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      category TEXT,
      url TEXT,
      description TEXT
    );
    CREATE TABLE IF NOT EXISTS designs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      type TEXT,
      description TEXT,
      concept_art TEXT,
      design_sheet TEXT,
      video_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

// Seed library if empty
const libraryCount = db.prepare("SELECT COUNT(*) as count FROM library").get() as { count: number };
if (libraryCount.count === 0) {
  const insert = db.prepare("INSERT INTO library (title, category, url, description) VALUES (?, ?, ?, ?)");
  insert.run("Screenwriting Basics", "Writing", "https://www.youtube.com/watch?v=vG_m_9vX_3Y", "A guide to the fundamentals of screenwriting.");
  insert.run("Cinematography 101", "Filming", "https://www.youtube.com/watch?v=7y9vWp7m2M8", "Learn the basics of camera movement and lighting.");
  insert.run("Editing for Emotion", "Post-Production", "https://www.youtube.com/watch?v=uD4fO9_n_Sg", "How to use editing to enhance the emotional impact of your film.");
}

console.log("Starting server process...");

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  const PORT = 3000;

  // API Routes
  app.post("/api/auth/signup", (req, res) => {
    const { username, email, role } = req.body;
    try {
      const info = db.prepare("INSERT INTO users (username, email, role) VALUES (?, ?, ?)").run(username, email, role);
      res.json({ id: info.lastInsertRowid, username, email, role, theme: 'light', theme_color: 'indigo', avatar: 'User' });
    } catch (e: any) {
      if (e.message.includes('UNIQUE')) {
        res.status(400).json({ error: "Username or email already exists" });
      } else {
        res.status(500).json({ error: e.message });
      }
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { email } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (user) {
      // Track visit
      db.prepare("INSERT INTO visits (visit_date, count) VALUES (DATE('now'), 1) ON CONFLICT(visit_date) DO UPDATE SET count = count + 1").run();
      res.json(user);
    } else {
      res.status(404).json({ error: "User not found. Please sign up." });
    }
  });

  app.get("/api/profile/:id", (req, res) => {
    const userId = req.query.userId;
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    if (user) {
      const historyCount = db.prepare("SELECT COUNT(*) as count FROM history WHERE user_id = ?").get(req.params.id) as { count: number };
      const dailyVisits = db.prepare("SELECT SUM(count) as count FROM visits").get() as { count: number };
      let connection_status = null;
      if (userId && userId !== req.params.id) {
        const conn = db.prepare("SELECT status FROM connections WHERE (user_id_1 = ? AND user_id_2 = ?) OR (user_id_1 = ? AND user_id_2 = ?)").get(userId, req.params.id, req.params.id, userId) as { status: string };
        if (conn) connection_status = conn.status;
      }
      res.json({ ...user, historyCount: historyCount.count, dailyVisits: dailyVisits.count || 0, connection_status });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  app.patch("/api/profile/:id", (req, res) => {
    const { username, role, theme, theme_color, avatar } = req.body;
    db.prepare("UPDATE users SET username = ?, role = ?, theme = ?, theme_color = ?, avatar = ? WHERE id = ?").run(username, role, theme, theme_color, avatar, req.params.id);
    res.sendStatus(200);
  });

  app.get("/api/history", (req, res) => {
    const userId = req.query.userId;
    const history = userId 
      ? db.prepare("SELECT * FROM history WHERE user_id = ? ORDER BY created_at DESC").all(userId)
      : db.prepare("SELECT * FROM history ORDER BY created_at DESC").all();
    res.json(history);
  });

  app.post("/api/history", (req, res) => {
    const { userId, type, input, output, emotion, genre } = req.body;
    const info = db.prepare("INSERT INTO history (user_id, type, input, output, emotion, genre) VALUES (?, ?, ?, ?, ?, ?)").run(userId, type, input, output, emotion, genre);
    res.json({ id: info.lastInsertRowid });
  });

  app.patch("/api/history/:id/feedback", (req, res) => {
    const { rating, comment } = req.body;
    db.prepare("UPDATE history SET rating = ?, comment = ? WHERE id = ?").run(rating, comment, req.params.id);
    res.sendStatus(200);
  });

  app.delete("/api/history/:id", (req, res) => {
    db.prepare("DELETE FROM history WHERE id = ?").run(req.params.id);
    res.sendStatus(200);
  });

  app.get("/api/library", (req, res) => {
    const resources = db.prepare("SELECT * FROM library").all();
    res.json(resources);
  });
  
  app.post("/api/library/search", async (req, res) => {
    const { query, filter } = req.body;
    if (!query) return res.status(400).json({ error: "Query is required" });

    try {
      // We'll use the Gemini API from the client side for search grounding as per guidelines,
      // but we can also provide a server-side proxy if needed.
      // For now, we'll just return a placeholder or implement a simple search if the user wants it server-side.
      // However, the guidelines say "Always call Gemini API from the frontend code".
      // So I will implement the search logic in the frontend LibraryView.
      res.json({ message: "Please use the frontend Gemini integration for search grounding." });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/designs", (req, res) => {
    const userId = req.query.userId;
    if (!userId) return res.status(400).json({ error: "userId is required" });
    const designs = db.prepare("SELECT * FROM designs WHERE user_id = ? ORDER BY created_at DESC").all(userId);
    const mapped = designs.map((d: any) => ({
      id: d.id,
      userId: d.user_id,
      type: d.type,
      description: d.description,
      conceptArt: d.concept_art,
      designSheet: d.design_sheet,
      videoUrl: d.video_url,
      created_at: d.created_at
    }));
    res.json(mapped);
  });

  app.post("/api/designs", (req, res) => {
    const { userId, type, description, conceptArt, designSheet, videoUrl } = req.body;
    const info = db.prepare("INSERT INTO designs (user_id, type, description, concept_art, design_sheet, video_url) VALUES (?, ?, ?, ?, ?, ?)").run(userId, type, description, conceptArt, designSheet, videoUrl);
    res.json({ id: info.lastInsertRowid });
  });

  app.delete("/api/designs/:id", (req, res) => {
    db.prepare("DELETE FROM designs WHERE id = ?").run(req.params.id);
    res.sendStatus(200);
  });

  app.post("/api/generate-video-external", async (req, res) => {
    const { prompt, imageUrl } = req.body;
    
    if (!process.env.FAL_KEY) {
      return res.status(400).json({ error: "FAL_KEY environment variable is not set" });
    }

    try {
      // Using Luma Dream Machine via Fal.ai as an example of a high-quality external API
      const result: any = await fal.subscribe("fal-ai/luma-dream-machine", {
        input: {
          prompt: prompt,
          image_url: imageUrl
        } as any,
        logs: true,
        onQueueUpdate: (update) => {
          console.log(`Fal.ai Queue Update: ${update.status}`);
        },
      });

      res.json({ videoUrl: result.video.url });
    } catch (error: any) {
      console.error("Fal.ai Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate video via Fal.ai" });
    }
  });

  // Social Features API
  app.get("/api/posts", (req, res) => {
    const currentUserId = req.query.userId;
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = parseInt(req.query.offset as string) || 0;
    const sort = req.query.sort as string || 'latest'; // 'latest', 'trending', 'random'
    const targetUserId = req.query.targetUserId;

    let orderBy = "p.created_at DESC";
    if (sort === 'trending') {
      orderBy = "likes_count DESC, p.created_at DESC";
    } else if (sort === 'random') {
      orderBy = "RANDOM()";
    }

    let whereClause = "";
    const params: any[] = [currentUserId, currentUserId, currentUserId, currentUserId];
    
    if (targetUserId) {
      whereClause = "WHERE p.user_id = ?";
      params.push(targetUserId);
    }

    const posts = db.prepare(`
      SELECT p.*, u.username, u.avatar, u.role as user_role,
      (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as likes_count,
      (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count,
      (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND user_id = ?) as is_liked,
      (SELECT COUNT(*) FROM saved_posts WHERE post_id = p.id AND user_id = ?) as is_saved,
      (SELECT status FROM connections WHERE (user_id_1 = ? AND user_id_2 = p.user_id) OR (user_id_1 = p.user_id AND user_id_2 = ?)) as connection_status
      FROM posts p
      JOIN users u ON p.user_id = u.id
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    const postsWithComments = posts.map((post: any) => {
      const comments = db.prepare(`
        SELECT c.*, u.username, u.avatar,
        (SELECT username FROM users WHERE id = (SELECT user_id FROM comments WHERE id = c.parent_id)) as parent_username
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.post_id = ?
        ORDER BY c.created_at ASC
        LIMIT 100 -- Return more comments to include replies
      `).all(post.id);
      return { ...post, comments, media: JSON.parse(post.media || '[]') };
    });

    res.json(postsWithComments);
  });

  app.get("/api/posts/:id/comments", (req, res) => {
    const postId = req.params.id;
    const comments = db.prepare(`
      SELECT c.*, u.username, u.avatar,
      (SELECT username FROM users WHERE id = (SELECT user_id FROM comments WHERE id = c.parent_id)) as parent_username
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
    `).all(postId);
    res.json(comments);
  });

  app.post("/api/posts", (req, res) => {
    const { userId, content, media } = req.body;
    const info = db.prepare("INSERT INTO posts (user_id, content, media) VALUES (?, ?, ?)").run(userId, content, JSON.stringify(media || []));
    res.json({ id: info.lastInsertRowid });
  });

  app.post("/api/posts/:id/like", (req, res) => {
    const { userId } = req.body;
    const postId = req.params.id;
    const existing = db.prepare("SELECT * FROM likes WHERE post_id = ? AND user_id = ?").get(postId, userId);
    if (existing) {
      db.prepare("DELETE FROM likes WHERE post_id = ? AND user_id = ?").run(postId, userId);
      res.json({ liked: false });
    } else {
      db.prepare("INSERT INTO likes (post_id, user_id) VALUES (?, ?)").run(postId, userId);
      res.json({ liked: true });
    }
  });

  app.post("/api/posts/:id/comment", (req, res) => {
    const { userId, content, parentId } = req.body;
    const postId = req.params.id;
    const info = db.prepare("INSERT INTO comments (post_id, user_id, content, parent_id) VALUES (?, ?, ?, ?)").run(postId, userId, content, parentId || null);
    res.json({ id: info.lastInsertRowid });
  });

  app.delete("/api/comments/:id", (req, res) => {
    const { userId } = req.body;
    const commentId = req.params.id;
    const comment = db.prepare("SELECT * FROM comments WHERE id = ?").get(commentId) as any;
    if (!comment) return res.status(404).json({ error: "Comment not found" });
    if (comment.user_id !== userId) return res.status(403).json({ error: "Unauthorized" });
    
    // Also delete replies
    db.prepare("DELETE FROM comments WHERE parent_id = ?").run(commentId);
    db.prepare("DELETE FROM comments WHERE id = ?").run(commentId);
    res.json({ success: true });
  });

  app.post("/api/posts/:id/save", (req, res) => {
    const { userId } = req.body;
    const postId = req.params.id;
    const existing = db.prepare("SELECT * FROM saved_posts WHERE post_id = ? AND user_id = ?").get(postId, userId);
    if (existing) {
      db.prepare("DELETE FROM saved_posts WHERE post_id = ? AND user_id = ?").run(postId, userId);
      res.json({ saved: false });
    } else {
      db.prepare("INSERT INTO saved_posts (post_id, user_id) VALUES (?, ?)").run(postId, userId);
      res.json({ saved: true });
    }
  });

  app.get("/api/connections", (req, res) => {
    const { userId } = req.query;
    const connections = db.prepare(`
      SELECT c.*, u.username, u.avatar, u.id as other_user_id, u.role
      FROM connections c
      JOIN users u ON (CASE WHEN c.user_id_1 = ? THEN c.user_id_2 ELSE c.user_id_1 END) = u.id
      WHERE (c.user_id_1 = ? OR c.user_id_2 = ?) AND c.status = 'accepted'
    `).all(userId, userId, userId);
    res.json(connections);
  });

  app.get("/api/connections/pending", (req, res) => {
    const { userId } = req.query;
    const requests = db.prepare(`
      SELECT c.*, u.username, u.avatar, u.id as other_user_id, u.role,
      CASE WHEN c.user_id_1 = ? THEN 'outgoing' ELSE 'incoming' END as direction
      FROM connections c
      JOIN users u ON (CASE WHEN c.user_id_1 = ? THEN c.user_id_2 ELSE c.user_id_1 END) = u.id
      WHERE (c.user_id_1 = ? OR c.user_id_2 = ?) AND c.status = 'pending'
    `).all(userId, userId, userId, userId);
    res.json(requests);
  });

  app.post("/api/connections/request", (req, res) => {
    const { userId, targetUserId } = req.body;
    try {
      db.prepare("INSERT INTO connections (user_id_1, user_id_2, status) VALUES (?, ?, 'pending')").run(userId, targetUserId);
      res.json({ success: true });
    } catch (e) {
      res.status(400).json({ error: "Request already exists or error occurred" });
    }
  });

  app.post("/api/connections/accept", (req, res) => {
    const { userId, requesterId } = req.body;
    db.prepare("UPDATE connections SET status = 'accepted' WHERE (user_id_1 = ? AND user_id_2 = ?) OR (user_id_1 = ? AND user_id_2 = ?)").run(userId, requesterId, requesterId, userId);
    res.json({ success: true });
  });

  app.get("/api/messages/:otherUserId", (req, res) => {
    const { userId } = req.query;
    const { otherUserId } = req.params;
    const messages = db.prepare(`
      SELECT * FROM messages
      WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
      ORDER BY created_at ASC
    `).all(userId, otherUserId, otherUserId, userId);
    
    const messagesWithMedia = messages.map((m: any) => ({
      ...m,
      media: JSON.parse(m.media || '[]')
    }));
    
    res.json(messagesWithMedia);
  });

  app.post("/api/messages", (req, res) => {
    const { senderId, receiverId, content, media } = req.body;
    
    // Check connection status
    const connection = db.prepare("SELECT status FROM connections WHERE (user_id_1 = ? AND user_id_2 = ?) OR (user_id_1 = ? AND user_id_2 = ?)").get(senderId, receiverId, receiverId, senderId) as { status: string } | undefined;
    
    if (!connection || connection.status !== 'accepted') {
      // Count messages sent by this user to this receiver
      const count = db.prepare("SELECT COUNT(*) as count FROM messages WHERE sender_id = ? AND receiver_id = ?").get(senderId, receiverId) as { count: number };
      if (count.count >= 15) {
        return res.status(403).json({ error: "Message limit reached. Connect to send unlimited messages." });
      }
    }

    const info = db.prepare("INSERT INTO messages (sender_id, receiver_id, content, media) VALUES (?, ?, ?, ?)").run(senderId, receiverId, content, JSON.stringify(media || []));
    res.json({ id: info.lastInsertRowid });
  });

  // Error handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error(err.stack);
    res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
