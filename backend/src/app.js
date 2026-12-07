require("dotenv").config();

const express = require("express");
const cors = require("cors");

const supabase = require("./config/supabase");

const authRoutes = require("./routes/authRoutes");
const lessonRoutes = require("./routes/lessonRoutes");

const app = express();

const progressRoutes = require("./routes/progressRoutes");
const gameRoutes = require("./routes/gameRoutes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const supportRoutes = require("./routes/supportRoutes");

const adminAuthRoutes = require("./routes/adminAuthRoutes");
const adminLessonRoutes = require("./routes/adminLessonRoutes");
const adminUserRoutes = require("./routes/adminUserRoutes");
const adminProgressRoutes = require("./routes/adminProgressRoutes");
const adminSettingsRoutes = require("./routes/adminSettingsRoutes");
const adminSupportRoutes = require("./routes/adminSupportRoutes");

// ==============================
// ROOT
// ==============================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "PixelEdu Backend API is running",
  });
});

// ==============================
// TEST SUPABASE
// ==============================

app.get("/api/test-supabase", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("lessons")
      .select("id")
      .limit(1);

    if (error) {
      console.error("Supabase error:", error);

      return res.status(500).json({
        success: false,
        message: "Kết nối Supabase thất bại",
        error: error.message,
      });
    }

    return res.json({
      success: true,
      message: "Kết nối Supabase thành công",
      data,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// ==============================
// CORS CONFIGURATION
// ==============================

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/.test(
          origin,
        )
      ) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ==============================
// ROUTES
// ==============================
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

app.use("/api/auth", authRoutes);

app.use("/api/lessons", lessonRoutes);

app.use("/api/progress", progressRoutes);

app.use("/api/games", gameRoutes);

app.use("/api/leaderboard", leaderboardRoutes);

app.use("/api/support", supportRoutes);

app.use("/api/admin/auth", adminAuthRoutes);

app.use("/api/admin/lessons", adminLessonRoutes);

app.use("/api/admin/users", adminUserRoutes);

app.use("/api/admin/progress", adminProgressRoutes);

app.use("/api/admin/settings", adminSettingsRoutes);

app.use("/api/admin/support", adminSupportRoutes);

// Trang không tồn tại
app.use((req, res) => {
  res.status(404).send("Không tìm thấy trang yêu cầu");
});

// ==============================
// Cổng kết nối SERVER
// ==============================

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`PixelEdu Backend running on port ${PORT}`);
});
