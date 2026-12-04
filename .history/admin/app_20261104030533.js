require("dotenv").config();

const express = require("express");
const path = require("path");
const helmet = require("helmet");
const session = require("express-session");
const crypto = require("crypto");

const app = express();

/* =====================================
   TRUST PROXY
===================================== */

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

/* =====================================
   VIEW ENGINE
===================================== */

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

/* =====================================
   SECURITY HEADERS
===================================== */

app.use(
  helmet({
    contentSecurityPolicy: false,
    hidePoweredBy: true,
    frameguard: {
      action: "deny",
    },
    referrerPolicy: {
      policy: "same-origin",
    },
  }),
);

/* =====================================
   PARSERS
===================================== */

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

/* =====================================
   STATIC FILES
===================================== */

app.use(express.static(path.join(__dirname, "public")));

/* =====================================
   SESSION
===================================== */

app.use(
  session({
    name: "pixeledu.sid",

    secret: process.env.SESSION_SECRET,

    resave: false,
    saveUninitialized: false,

    cookie: {
      httpOnly: true,

      secure: process.env.NODE_ENV === "production",

      sameSite: "lax",

      maxAge: 1000 * 60 * 60 * 2,
    },
  }),
);

/* =====================================
   NO CACHE FOR ADMIN PAGES
===================================== */

app.use((req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, private",
  );

  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");

  next();
});

/* =====================================
   CSRF TOKEN
===================================== */

app.use((req, res, next) => {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  }

  res.locals.csrfToken = req.session.csrfToken;
  req.csrfToken = () => req.session.csrfToken;

  if (req.method === "GET" && req.path === "/login") {
    console.log("LOGIN PAGE SESSION:", {
      sessionID: req.sessionID,
      hasCsrfToken: !!req.session.csrfToken,
    });
  }

  next();
});

/* =====================================
   GLOBAL VIEW VARIABLES
===================================== */

app.use((req, res, next) => {
  res.locals.admin = req.session.admin || null;
  res.locals.activePage = "";

  next();
});

/* =====================================
   ROUTES
===================================== */

const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const lessonRoutes = require("./routes/lessonRoutes");
const questionRoutes = require("./routes/questionRoutes");
const userRoutes = require("./routes/userRoutes");
const progressRoutes = require("./routes/progressRoutes");
const settingsRoutes = require("./routes/settingsRoutes");

/*
  Middleware bảo vệ Admin.
  Nếu bạn đã có file middleware/adminAuth.js
  thì dùng middleware đó thay thế.
*/
const requireAdmin = require("./middleware/adminAuth");

/* ---------- PUBLIC ROUTES ---------- */

app.use("/", authRoutes);

/* ---------- PROTECTED ROUTES ---------- */

app.use("/dashboard", requireAdmin, dashboardRoutes);

app.use("/lessons", requireAdmin, lessonRoutes);

app.use("/lessons", requireAdmin, questionRoutes);

app.use("/users", requireAdmin, userRoutes);

app.use("/progress", requireAdmin, progressRoutes);

app.use("/settings", requireAdmin, settingsRoutes);

/* =====================================
   404
===================================== */

app.use((req, res) => {
  res.status(404).render("errors/404", {
    title: "Không tìm thấy trang",
  });
});

/* =====================================
   ERROR HANDLER
===================================== */

app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).render("errors/500", {
    title: "Lỗi hệ thống",
  });
});

/* =====================================
   START SERVER
===================================== */

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("================================");
  console.log("PixelEdu Admin Web đang chạy");
  console.log(`http://localhost:${PORT}`);
  console.log("NODE_ENV:", process.env.NODE_ENV);
  console.log("================================");
});
