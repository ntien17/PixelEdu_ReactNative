# PixelEdu

Ứng dụng học tập tương tác dành cho học sinh tiểu học (**Lớp 1 – Lớp 5**), gồm 3 phân hệ:
- **Frontend (`frontend/`)**: Ứng dụng đa nền tảng (Android, iOS, Web) xây dựng bằng Expo Router, React Native & TypeScript.
- **Backend (`backend/`)**: REST API Node.js + Express kết nối Supabase (Auth + PostgreSQL).
- **Admin (`admin/`)**: Trang quản trị web Express + EJS quản lý bài học, bài tập, người dùng, tiến độ và hỗ trợ trực tiếp.

---

## 1. Cấu trúc thư mục

```text
PixelEdu/
├── frontend/                   # Ứng dụng học tập Expo (React Native + Expo Router)
│   ├── app/                    # Định tuyến ((auth), (tabs), lesson)
│   ├── src/
│   │   ├── components/         # badges, curriculum, games, home, leaderboard, lesson, profile, support, ui
│   │   ├── constants/          # theme.ts, curriculum.ts, badges.ts, games.ts
│   │   ├── contexts/           # AuthContext.tsx
│   │   ├── screens/            # Home, Lessons (3 cấp), Games, Progress, Profile, Auth
│   │   ├── services/           # auth, lesson, progress, game, leaderboard, support
│   │   └── utils/              # authForm, quizScoring, sessionEvents
│   ├── .env                    # EXPO_PUBLIC_API_URL
│   └── README.md
│
├── backend/                    # REST API (Express + Supabase)
│   ├── src/
│   │   ├── config/             # supabase.js, supabaseAuth.js
│   │   ├── constants/          # curriculum.js, gamification.js
│   │   ├── controllers/        # auth, lesson, progress, game, leaderboard, support, admin*
│   │   ├── middleware/         # authMiddleware.js, requireAdmin.js
│   │   ├── routes/             # /api/* và /api/admin/*
│   │   ├── scripts/            # seedCurriculumLessons.js (~1.012 bài / 10.120+ câu hỏi)
│   │   ├── services/           # achievementService.js
│   │   └── app.js
│   ├── sql/                    # Migration & rollback SQL (001_lesson_attempts, 002_achievements)
│   ├── .env                    # PORT, HOST, SUPABASE_*
│   └── README.md
│
├── admin/                      # Trang quản trị Web (Express + EJS)
│   ├── config/                 # session.js
│   ├── constants/              # curriculum.js
│   ├── controllers/            # auth, dashboard, lesson, question, user, progress, settings, support
│   ├── middleware/             # adminAuth.js
│   ├── public/                 # CSS, JS (question-editor, charts)
│   ├── routes/
│   ├── services/               # apiService.js
│   ├── views/                  # Giao diện EJS
│   ├── .env                    # PORT, BACKEND_API_URL, SESSION_SECRET
│   └── README.md
│
└── README.md
```

---

## 2. Chương trình học & Chức năng chính

### Chương trình 5 khối lớp (1.180+ bài học trên Supabase)
| Khối lớp | Số môn | Danh sách môn học |
| --- | :---: | --- |
| **Lớp 1** | 3 | Toán (`math`), Tiếng Việt (`vietnamese`), Tiếng Anh (`english`) |
| **Lớp 2** | 3 | Toán (`math`), Tiếng Việt (`vietnamese`), Tiếng Anh (`english`) |
| **Lớp 3** | 4 | Toán (`math`), Tiếng Việt (`vietnamese`), Tiếng Anh (`english`), Khoa học (`science`) |
| **Lớp 4** | 6 | Toán, Tiếng Việt, Tiếng Anh, Khoa học, Lịch sử (`history`), Địa lý (`geography`) |
| **Lớp 5** | 6 | Toán, Tiếng Việt, Tiếng Anh, Khoa học, Lịch sử, Địa lý |

Mỗi môn học chia thành **4 mục học tập**: `Học bài mới` (`new_lesson`), `Ôn tập cơ bản` (`basic_review`), `Ôn tập nâng cao` (`advanced_review`), và `Ôn tập hè` (`summer_review`).

### Tính năng nổi bật
- **Học tập & Trả lời thông minh**:
  - Trả lời đúng tự động chúc mừng và chuyển câu tiếp theo; trả lời sai thanh đáp án lắc qua lại (`ShakeView`), trừ dần điểm câu (`100% → 75% → 50% → 25%`) và chỉ hiện gợi ý khi sai quá 2 lần.
  - Hỗ trợ **Nộp bài sớm** bất kỳ lúc nào và xem lại các câu sai kèm lời giải thích.
- **Pixel Trò Chơi & Bảng xếp hạng**:
  - 10 chế độ chơi theo Lớp & Môn học (và Tổng hợp lớp): **Pixel Runner: Săn Đáp Án**, **Đập Chuột Tri Thức** (chạy/đập chuột, nhặt sao XP, vật phẩm hồi năng lượng, random chu kỳ câu hỏi, hỗ trợ màn hình rộng Laptop & xoay ngang Mobile), Đấu Trường Tổng Hợp, Nối Từ, Điền Từ, Xếp Thẻ, Nhanh Tay Nhanh Mắt, Lật Thẻ, Đoán Từ Vựng, Quiz Thử Tài.
  - Mở khóa toàn bộ ngân hàng câu hỏi (`GET /api/games/questions`) không bị giới hạn bởi tiến độ bài học.
- **Huy hiệu Pixel & Hồ sơ**:
  - 8 Huy hiệu Pixel vinh danh theo XP, số bài, độ chính xác cùng thông tin cá nhân (đổi avatar, tên/biệt danh, lớp học).
- **Chat hỗ trợ trực tiếp (Học sinh ↔ Admin)**:
  - Bong bóng chat + chuông thông báo nhắc nhở học tập, gửi ảnh chụp màn hình, và nhấn chuột phải (hoặc nhấn giữ trên mobile) để **Sửa, Thu hồi, Xóa** tin nhắn.
- **Quản trị Admin**:
  - Dashboard biểu đồ, quản lý bài học theo Lớp/Môn/Mục học tập, trình soạn thảo câu hỏi, quản lý người dùng (khóa/mở khóa, **đổi & reset mật khẩu ngẫu nhiên**, xóa), và hộp thư hỗ trợ trực tiếp.

---

## 3. Cách cài đặt và chạy toàn bộ hệ thống

### Bước 1: Cài đặt dependencies
```powershell
cd backend; npm install
cd ../admin; npm install
cd ../frontend; npm install
```

### Bước 2: Chạy Backend API (cổng `5000` — chạy trước)
```powershell
cd backend
npm run dev
```

### Bước 3: Chạy Admin Web (cổng `3000`)
```powershell
cd admin
npm run dev
```

### Bước 4: Chạy Frontend Expo (cổng `8081`)
Kiểm tra `frontend/.env` có đúng IPv4 máy hiện tại và cổng `:5000`:
```env
EXPO_PUBLIC_API_URL=http://<IPv4_của_máy>:5000/api
```
```powershell
cd frontend
npx expo start -c
```

---

## Tài liệu chi tiết từng phân hệ
- [Frontend README](frontend/README.md)
- [Backend README](backend/README.md)
- [Admin README](admin/README.md)
