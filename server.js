// Vishal Agarwal — simple personal/mentorship site
// Plain Node + Express. Data in data.json. Image uploads to /uploads.
const express = require("express");
const cookieParser = require("cookie-parser");
const multer = require("multer");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// --- config ---
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "@#VishalGlobal@#0407";
const AUTH_SECRET = process.env.AUTH_SECRET || "change-this-secret-in-production-please";
const DATA_FILE = path.join(__dirname, "data.json");
const UPLOAD_DIR = path.join(__dirname, "uploads");

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// --- tiny JSON "database" ---
function loadData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return { settings: {}, achievements: [], goals: [], videos: [] };
  }
}
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}
function id() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// --- auth ---
function makeToken() {
  return crypto.createHmac("sha256", AUTH_SECRET).update("admin-ok").digest("hex");
}
const VALID_TOKEN = makeToken();

function requireAuth(req, res, next) {
  if (req.cookies && req.cookies.va_admin === VALID_TOKEN) return next();
  return res.status(401).json({ error: "Unauthorized" });
}

// --- middleware ---
app.use(express.json({ limit: "5mb" }));
app.use(cookieParser());
app.use("/uploads", express.static(UPLOAD_DIR));
app.use(express.static(path.join(__dirname, "public")));

// --- uploads ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || "";
    cb(null, id() + ext);
  },
});
const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024 } });

// ====================== PUBLIC API ======================
app.get("/api/content", (req, res) => {
  const d = loadData();
  res.json({
    settings: d.settings,
    achievements: (d.achievements || []).filter((a) => a.visible !== false),
    goals: (d.goals || []).filter((g) => g.visible !== false),
    videos: (d.videos || []).filter((v) => v.visible !== false),
  });
});

// ====================== AUTH ======================
app.post("/api/login", (req, res) => {
  const { username, password } = req.body || {};
  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    res.cookie("va_admin", VALID_TOKEN, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.json({ ok: true });
  }
  res.status(401).json({ error: "Invalid username or password" });
});

app.post("/api/logout", (req, res) => {
  res.clearCookie("va_admin");
  res.json({ ok: true });
});

app.get("/api/me", (req, res) => {
  res.json({ authed: req.cookies && req.cookies.va_admin === VALID_TOKEN });
});

// ====================== ADMIN API ======================
app.get("/api/admin/content", requireAuth, (req, res) => {
  res.json(loadData());
});

app.put("/api/admin/settings", requireAuth, (req, res) => {
  const d = loadData();
  d.settings = { ...d.settings, ...(req.body || {}) };
  saveData(d);
  res.json({ settings: d.settings });
});

// generic collection helpers for achievements / goals / videos
function collection(name) {
  // create
  app.post(`/api/admin/${name}`, requireAuth, (req, res) => {
    const d = loadData();
    d[name] = d[name] || [];
    const item = { id: id(), visible: true, ...(req.body || {}) };
    d[name].unshift(item);
    saveData(d);
    res.json({ item });
  });
  // update
  app.patch(`/api/admin/${name}/:id`, requireAuth, (req, res) => {
    const d = loadData();
    const list = d[name] || [];
    const i = list.findIndex((x) => x.id === req.params.id);
    if (i === -1) return res.status(404).json({ error: "Not found" });
    list[i] = { ...list[i], ...(req.body || {}) };
    saveData(d);
    res.json({ item: list[i] });
  });
  // delete
  app.delete(`/api/admin/${name}/:id`, requireAuth, (req, res) => {
    const d = loadData();
    d[name] = (d[name] || []).filter((x) => x.id !== req.params.id);
    saveData(d);
    res.json({ ok: true });
  });
}
collection("achievements");
collection("goals");
collection("videos");

// upload
app.post("/api/admin/upload", requireAuth, upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file" });
  res.json({ url: "/uploads/" + req.file.filename });
});

// --- seed defaults on first run ---
function seedIfEmpty() {
  if (fs.existsSync(DATA_FILE)) return;
  const seed = {
    settings: {
      name: "Vishal Agarwal",
      tagline: "Business Mentor & Consultant",
      heroBadge: "Vishal Agarwal · Global",
      heroTitle1: "Build the Business",
      heroTitle2: "You Were Born to Lead",
      heroSubtitle:
        "Practical mentorship and consultancy for founders ready to scale with clarity.",
      bio: "I'm Vishal Agarwal — entrepreneur, mentor, and consultant. I help ambitious founders turn scattered effort into focused, profitable growth.",
      heroImage: "assets/vishal-1.jpg",
      aboutImage: "assets/vishal-2.jpg",
      contactEmail: "vishalagarwalglobal@gmail.com",
      whatsapp: "",
      socialFacebookPage: "https://www.facebook.com/iamvishalagarwal",
      socialFacebookPersonal: "https://www.facebook.com/vishal.agarwal.9275",
      socialInstagram: "https://www.instagram.com/iamvishalagarwal",
      socialInstagramPersonal: "https://www.instagram.com/mvishal_agarwal",
      socialYoutube: "https://www.youtube.com/@iamvishalagarwal",
    },
    achievements: [
      {
        id: id(),
        visible: true,
        title: "Mentored 100+ founders",
        category: "Milestone",
        body: "Sample achievement. Edit or delete from the admin panel.",
        image: "",
      },
    ],
    goals: [
      {
        id: id(),
        visible: true,
        title: "2026 Goal — Mentor 500 founders",
        body: "Sample goal. Tick tasks to move the progress bar.",
        tasks: [
          { title: "Launch website", done: true },
          { title: "Open enrollment", done: false },
          { title: "Publish 50 lessons", done: false },
        ],
      },
    ],
    videos: [],
  };
  saveData(seed);
}
seedIfEmpty();

// fallback to index.html for the root
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Vishal site running at http://localhost:${PORT}`);
});
