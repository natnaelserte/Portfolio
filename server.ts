import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import multer from "multer";
import bcrypt from "bcryptjs";

dotenv.config();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "default-secret-key-12345";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
// Default password is 'password123' hashed
const DEFAULT_PASSWORD_HASH = bcrypt.hashSync(process.env.ADMIN_PASSWORD || "password123", 10);

app.use(express.json());
app.use(cookieParser());

// Data storage (simple JSON files)
const DATA_DIR = path.join(process.cwd(), "data");
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const PORTFOLIO_FILE = path.join(DATA_DIR, "portfolio.json");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");
const ANALYTICS_FILE = path.join(DATA_DIR, "analytics.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);

// Initialize files if they don't exist
if (!fs.existsSync(MESSAGES_FILE)) fs.writeFileSync(MESSAGES_FILE, JSON.stringify([], null, 2));
if (!fs.existsSync(ANALYTICS_FILE)) fs.writeFileSync(ANALYTICS_FILE, JSON.stringify({ views: 0, dailyViews: {}, projectClicks: {} }, null, 2));

// Serve uploads statically
app.use("/uploads", express.static(UPLOADS_DIR));

const defaultData = {
  profile: {
    name: "Natnael Serte",
    role: "Full-Stack Web Developer",
    bio: "I am a passionate and solution-oriented Full-Stack Web Developer with a strong focus on building secure, scalable, and user-friendly digital systems.",
    email: "nattysertse@gmail.com",
    avatar: "https://picsum.photos/seed/natnael/400/400"
  },
  skills: [
    { category: "Frontend", items: ["HTML5", "CSS3", "JavaScript", "React", "Tailwind CSS", "TypeScript"] },
    { category: "Backend", items: ["Node.js", "Express", "PHP", "MySQL", "PostgreSQL", "Firebase"] },
    { category: "Tools", items: ["Git", "Docker", "Vite", "Postman", "Figma"] }
  ],
  services: [
    { title: "Web Development", description: "Building responsive, high-performance, and interactive websites using modern frameworks." },
    { title: "Backend Systems", description: "Designing secure and scalable server-side architectures and RESTful APIs." },
    { title: "UI/UX Design", description: "Creating intuitive and visually appealing user interfaces for a seamless user experience." }
  ],
  projects: [
    { 
      id: 1, 
      title: "Online Voting System", 
      description: "A secure and transparent platform for digital elections, featuring real-time results and multi-factor authentication.", 
      tags: ["PHP", "MySQL", "Security"],
      image: "https://picsum.photos/seed/voting/800/500"
    },
    { 
      id: 2, 
      title: "E-Commerce Platform", 
      description: "A full-featured online store with product management, shopping cart, and secure payment integration.", 
      tags: ["React", "Node.js", "Stripe"],
      image: "https://picsum.photos/seed/ecommerce/800/500"
    }
  ],
  testimonials: [
    { name: "John Doe", role: "CEO, TechCorp", content: "Natnael is an exceptional developer who delivered our project ahead of schedule and with outstanding quality." },
    { name: "Jane Smith", role: "Product Manager", content: "His attention to detail and ability to solve complex problems is truly impressive. Highly recommended!" }
  ],
  experience: [
    { id: 1, company: "Tech Solutions Inc.", role: "Senior Full-Stack Developer", period: "2024 - Present", description: "Leading the development of secure e-commerce platforms and implementing biometric authentication systems." },
    { id: 2, company: "WebCraft Agency", role: "Full-Stack Developer", period: "2022 - 2024", description: "Developed responsive web applications and optimized database performance for high-traffic sites." }
  ],
  blog: [
    { id: 1, title: "The Future of Web Security", excerpt: "Exploring the integration of blockchain and biometric authentication in modern web systems.", date: "2026-03-15", image: "https://picsum.photos/seed/security/800/500" },
    { id: 2, title: "Mastering React Performance", excerpt: "Tips and tricks for building blazing fast user interfaces with React and Vite.", date: "2026-03-10", image: "https://picsum.photos/seed/react/800/500" }
  ],
  announcements: [
    { date: "2026-03-29", title: "New Portfolio Launched", content: "I've just launched my new dynamic portfolio! Feel free to explore my latest projects." }
  ]
};

if (!fs.existsSync(PORTFOLIO_FILE)) {
  fs.writeFileSync(PORTFOLIO_FILE, JSON.stringify(defaultData, null, 2));
}

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) return cb(null, true);
    cb(new Error("Only images are allowed!"));
  }
});

// Middleware to check if user is admin
const authenticateToken = (req: any, res: any, next: any) => {
  const token = req.cookies.token;
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Auth Routes
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_USERNAME && bcrypt.compareSync(password, DEFAULT_PASSWORD_HASH)) {
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: "24h" });
    res.cookie("token", token, { 
      httpOnly: true, 
      secure: true, 
      sameSite: "none",
      maxAge: 24 * 60 * 60 * 1000 
    });
    return res.json({ success: true });
  }
  res.status(401).json({ error: "Invalid credentials" });
});

app.post("/api/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ success: true });
});

app.get("/api/me", authenticateToken, (req, res) => {
  res.json({ username: (req as any).user.username });
});

// Portfolio Routes
app.get("/api/portfolio", (req, res) => {
  try {
    const data = fs.readFileSync(PORTFOLIO_FILE, "utf-8");
    res.json(JSON.parse(data));
  } catch (err) {
    res.status(500).json({ error: "Failed to read portfolio data" });
  }
});

app.post("/api/portfolio", authenticateToken, (req, res) => {
  try {
    fs.writeFileSync(PORTFOLIO_FILE, JSON.stringify(req.body, null, 2));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to save portfolio data" });
  }
});

// Message Routes
app.post("/api/contact", (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) return res.status(400).json({ error: "All fields are required" });
    
    const messages = JSON.parse(fs.readFileSync(MESSAGES_FILE, "utf-8"));
    const newMessage = { id: Date.now(), name, email, message, date: new Date().toISOString() };
    messages.push(newMessage);
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to send message" });
  }
});

app.get("/api/messages", authenticateToken, (req, res) => {
  try {
    const messages = fs.readFileSync(MESSAGES_FILE, "utf-8");
    res.json(JSON.parse(messages));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

app.delete("/api/messages/:id", authenticateToken, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    let messages = JSON.parse(fs.readFileSync(MESSAGES_FILE, "utf-8"));
    messages = messages.filter((m: any) => m.id !== id);
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete message" });
  }
});

// Analytics Routes
app.get("/api/analytics", authenticateToken, (req, res) => {
  try {
    const analytics = fs.readFileSync(ANALYTICS_FILE, "utf-8");
    res.json(JSON.parse(analytics));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

app.post("/api/analytics/view", (req, res) => {
  try {
    const analytics = JSON.parse(fs.readFileSync(ANALYTICS_FILE, "utf-8"));
    const today = new Date().toISOString().split("T")[0];
    analytics.views += 1;
    analytics.dailyViews = analytics.dailyViews || {};
    analytics.dailyViews[today] = (analytics.dailyViews[today] || 0) + 1;
    fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(analytics, null, 2));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to track view" });
  }
});

app.post("/api/analytics/click/:projectId", (req, res) => {
  try {
    const projectId = req.params.projectId;
    const analytics = JSON.parse(fs.readFileSync(ANALYTICS_FILE, "utf-8"));
    analytics.projectClicks[projectId] = (analytics.projectClicks[projectId] || 0) + 1;
    fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(analytics, null, 2));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to track click" });
  }
});

// File Upload Route
app.post("/api/upload", authenticateToken, upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const imageUrl = `/uploads/${req.file.filename}`;
  res.json({ imageUrl });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
