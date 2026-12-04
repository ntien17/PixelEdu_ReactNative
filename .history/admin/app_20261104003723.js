require("dotenv").config();

const express = require("express");
const path = require("path");
const helmet = require("helmet");

const app = express();

const crypto = require("crypto");
const questionRoutes = require("./routes/questionRoutes");

// Cấu hình EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(
  helmet({
    contentSecurityPolicy: false,
  }),
);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

// Session
const session = require("express-session");

app.use(
  session({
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

// Middleware để tạo CSRF token
app.use((req, res, next) => {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  }

  res.locals.csrfToken = req.session.csrfToken;
  next();
});

// Middleware để truyền thông tin admin và activePage vào views
app.use((req, res, next) => {
  res.locals.admin = req.session.admin || null;
  res.locals.activePage = "";
  next();
});

// Routes
const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const lessonRoutes = require("./routes/lessonRoutes");
const userRoutes = require("./routes/userRoutes");
const progressRoutes = require("./routes/progressRoutes");
const settingsRoutes = require("./routes/settingsRoutes");

app.use("/", authRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/lessons", lessonRoutes);
app.use("/lessons", questionRoutes);
app.use("/users", userRoutes);
app.use("/progress", progressRoutes);
app.use("/settings", settingsRoutes);

// Trang không tồn tại
app.use((req, res) => {
  res.status(404).send("Không tìm thấy trang yêu cầu");
});

// Khởi chạy
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("================================");
  console.log("PixelEdu Admin Web đang chạy");
  console.log(`http://localhost:${PORT}`);
  console.log("================================");
});
