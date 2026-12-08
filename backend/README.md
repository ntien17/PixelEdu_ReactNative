# PixelEdu Backend API

REST API trung tâm cho **PixelEdu**, xây dựng bằng **Node.js + Express** và kết nối **Supabase** (Authentication & PostgreSQL).

---

## 1. Cấu trúc thư mục

```text
backend/
├── src/
│   ├── config/
│   │   ├── supabase.js                 # Service Role Client (DB + Admin Auth)
│   │   └── supabaseAuth.js             # Publishable Client (Login/Register)
│   ├── constants/
│   │   ├── curriculum.js               # 5 khối lớp, 6 môn học, 4 mục học tập
│   │   └── gamification.js             # Level tiers, caps điểm game, ngưỡng sao & mở khóa
│   ├── controllers/
│   │   ├── authController.js           # register, login (bắt lỗi user_banned), profile
│   │   ├── lessonController.js         # fetchAllLessonsRows phân trang, curriculum, mở khóa tuần tự
│   │   ├── progressController.js       # saveProgress, getMyProgress, summary
│   │   ├── gameController.js           # getGameQuestions (mở khóa full), my-scores, saveGameScore
│   │   ├── leaderboardController.js    # Bảng xếp hạng XP & Trò chơi
│   │   ├── supportController.js        # Chat hỗ trợ + sửa/thu hồi/xóa tin nhắn (Student & Admin)
│   │   └── admin*Controller.js         # adminAuth, adminUser (bao gồm resetUserPassword), adminProgress, adminSettings
│   ├── middleware/
│   │   ├── authMiddleware.js           # Kiểm tra JWT & trạng thái khóa tài khoản
│   │   └── requireAdmin.js             # Kiểm tra JWT + role admin (gán req.admin)
│   ├── routes/                         # /api/* và /api/admin/*
│   ├── scripts/
│   │   ├── curriculumBanks.js
│   │   └── seedCurriculumLessons.js    # Import ~1.012 bài học (46 bài/môn) & 10.120+ câu hỏi
│   ├── services/
│   │   └── achievementService.js
│   └── app.js
├── sql/                                # 001_lesson_attempts.sql, 002_achievements.sql & rollback
├── .env
└── package.json
```

---

## 2. API Endpoints chính

| Nhóm | Method & Endpoint | Mô tả |
| --- | --- | --- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login` | Đăng ký, đăng nhập (trả HTTP `403 ACCOUNT_LOCKED` nếu tài khoản bị khóa) |
| **Auth** | `GET/PATCH /api/auth/profile` | Xem và cập nhật hồ sơ (`fullName`, `nickname`, `grade`, `avatar`) |
| **Lessons** | `GET /api/lessons/curriculum`, `GET /api/lessons` | Cấu trúc 5 lớp & toàn bộ bài học (tự động phân trang > 1.000 dòng) |
| **Progress** | `GET /api/progress/me`, `GET /api/progress/summary`, `POST /api/progress` | Lưu và thống kê tiến độ học tập |
| **Games** | `GET /api/games/questions` | Ngân hàng câu hỏi mở khóa toàn bộ theo `grade` & `subjectId` |
| **Games** | `GET /api/games/my-scores`, `POST /api/games/scores` | Kỷ lục điểm trò chơi |
| **Leaderboard** | `GET /api/leaderboard` | Bảng xếp hạng học tập & trò chơi |
| **Support** | `GET/POST /api/support/messages` | Chat hỗ trợ học sinh |
| **Support** | `PATCH /api/support/messages/:messageId`, `POST .../recall`, `DELETE ...` | Học sinh sửa, thu hồi, xóa tin nhắn của chính mình |
| **Admin** | `/api/admin/users/:id/password` (`PATCH`) | Đổi hoặc reset mật khẩu ngẫu nhiên cho học sinh |
| **Admin** | `/api/admin/support/messages/:messageId` (`PATCH`, `POST .../recall`, `DELETE`) | Admin sửa, thu hồi, xóa tin nhắn chat |

---

## 3. Cấu hình & Cách chạy

```env
PORT=5000
HOST=0.0.0.0
SUPABASE_URL=https://<your-project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

```powershell
cd backend
npm install
npm run dev     # Chạy nodemon trên cổng 5000
npm start       # Chạy production

# Import dữ liệu bài học (~1.012 bài) vào Supabase:
node src/scripts/seedCurriculumLessons.js
```
