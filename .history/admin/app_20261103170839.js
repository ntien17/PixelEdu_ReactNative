require("dotenv").config();

const express = require("express");
const path = require("path");
const helmet = require("helmet");

const app = express();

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

// Routes
const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const lessonRoutes = require("./routes/lessonRoutes");

app.use("/", authRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/lessons", lessonRoutes);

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
