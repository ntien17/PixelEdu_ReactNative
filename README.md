# PixelEdu

Ứng dụng học tập tương tác dành cho học sinh tiểu học (Lớp 1 – Lớp 5), gồm 3 thành phần:
- **Frontend (`frontend/`)**: Ứng dụng học tập đa nền tảng (Android, iOS, Web) xây dựng bằng Expo & React Native.
- **Backend (`backend/`)**: REST API Node.js + Express kết nối Supabase (Auth + PostgreSQL).
- **Admin (`admin/`)**: Trang quản trị web Express + EJS quản lý bài học, bài tập/câu hỏi, học sinh và tiến độ.

---

## 1. Cấu trúc thư mục

```text
PixelEdu/
├── frontend/                   # Ứng dụng học tập Expo (React Native + Expo Router)
│   ├── app/                    # Định tuyến Expo Router ((auth), (tabs), lesson)
│   ├── src/
│   │   ├── components/         # UI dùng chung (curriculum, home, auth, ui)
│   │   ├── constants/          # theme.ts (Design System) & curriculum.ts (5 lớp, môn, mục học)
│   │   ├── contexts/           # AuthContext.tsx
│   │   ├── screens/            # HomeScreen, LessonsScreen, LessonDetail/Learning/Result, Progress, Profile
│   │   ├── services/           # authService, lessonService, progressService
│   │   └── utils/
│   ├── .env                    # EXPO_PUBLIC_API_URL
│   └── README.md
│
├── backend/                    # REST API (Express + Supabase)
│   ├── src/
│   │   ├── config/             # supabase.js, supabaseAuth.js
│   │   ├── constants/          # curriculum.js (quy chuẩn 5 lớp, môn học, mục học tập)
│   │   ├── controllers/        # auth, lesson, progress, admin*
│   │   ├── middleware/         # authMiddleware, requireAdmin
│   │   ├── routes/             # /api/auth, /api/lessons, /api/progress, /api/admin/*
│   │   └── app.js
│   ├── .env                    # PORT, HOST, SUPABASE_*
│   └── README.md
│
├── admin/                      # Trang quản trị Web (Express + EJS)
│   ├── config/                 # session.js
│   ├── constants/              # curriculum.js
│   ├── controllers/            # auth, dashboard, lesson, question, user, progress, settings
│   ├── middleware/             # adminAuth.js
│   ├── public/                 # CSS, JS (question-editor, charts)
│   ├── routes/
│   ├── services/               # apiService.js (gọi Backend /api/admin/*)
│   ├── views/                  # Giao diện EJS
│   ├── .env                    # PORT, BACKEND_API_URL, SESSION_SECRET
│   └── README.md
│
└── README.md
```

---

## 2. Cấu trúc chương trình học & Chức năng chính

### Chương trình 5 khối lớp
| Khối lớp | Số môn | Danh sách môn học |
| --- | :---: | --- |
| **Lớp 1** | 3 | Toán (`math`), Tiếng Việt (`vietnamese`), Tiếng Anh (`english`) |
| **Lớp 2** | 3 | Toán (`math`), Tiếng Việt (`vietnamese`), Tiếng Anh (`english`) |
| **Lớp 3** | 4 | Toán (`math`), Tiếng Việt (`vietnamese`), Tiếng Anh (`english`), Khoa học (`science`) |
| **Lớp 4** | 6 | Toán, Tiếng Việt, Tiếng Anh, Khoa học, Lịch sử (`history`), Địa lý (`geography`) |
| **Lớp 5** | 6 | Toán, Tiếng Việt, Tiếng Anh, Khoa học, Lịch sử, Địa lý |

### Mục học tập trong mỗi môn
- **Học bài mới** (`new_lesson` — `MIỄN PHÍ`)
- **Ôn tập cơ bản** (`basic_review` — `CƠ BẢN`)
- **Ôn tập nâng cao** (`advanced_review` — `NÂNG CAO`)
- **Ôn tập hè** (`summer_review` — `ÔN TẬP HÈ`, hiển thị cho Tiếng Anh hoặc khi môn có bài ôn tập hè)

### Chức năng nổi bật
- **Học sinh (Frontend)**: Đăng ký/Đăng nhập, chọn khối lớp (Lớp 1–5), chọn môn học, chọn mục học tập, làm bài tập trắc nghiệm tính điểm XP & sao, xem bảng thành tích/tiến độ, và quản lý Hồ sơ (đổi avatar, tên/biệt danh, lớp học, xem bộ sưu tập huy hiệu).
- **Quản trị viên (Admin)**: Dashboard biểu đồ thống kê, CRUD bài học gắn với Lớp/Môn/Mục học tập, trình soạn thảo câu hỏi & bài tập trắc nghiệm, quản lý người dùng và theo dõi tiến độ.

---

## 3. Workflow hệ thống

1. **Luồng học tập (Frontend → Backend → Supabase)**:
   - Học sinh đăng nhập qua `POST /api/auth/login` để nhận JWT session từ Supabase Auth.
   - Ở `HomeScreen`, học sinh chọn khối lớp (`Lớp 1` – `Lớp 5`) → chuyển sang `LessonsScreen` theo 3 cấp: **Môn học → Mục học tập → Danh sách bài học**.
   - Khi hoàn thành bài học, `LessonLearningScreen` gửi kết quả lên `POST /api/progress` để lưu điểm, XP, số câu đúng và trạng thái hoàn thành.
2. **Luồng hồ sơ (Profile)**:
   - `ProfileScreen` lấy thông tin qua `GET /api/auth/profile` và cập nhật avatar, tên/biệt danh, lớp học qua `PATCH /api/auth/profile` (lưu vào `user_metadata` của Supabase).
3. **Luồng quản trị (Admin → Backend → Supabase)**:
   - Admin đăng nhập trên giao diện EJS (`http://localhost:3000`), session lưu JWT admin.
   - Mọi thao tác tạo/sửa/xóa bài học và quản lý câu hỏi đi qua `admin/services/apiService.js` → Backend `/api/admin/*` (kiểm tra `requireAdmin`) → Supabase.

---

## 4. Cách cài đặt và chạy toàn bộ hệ thống

### Yêu cầu
- Node.js >= 18
- Tài khoản & project Supabase (đã cấu hình bảng `lessons`, `user_progress` và Supabase Auth)

### Bước 1: Cài đặt dependencies
Chạy tại từng thư mục `backend/`, `admin/`, `frontend/`:
```powershell
cd backend; npm install
cd ../admin; npm install
cd ../frontend; npm install
```

### Bước 2: Chạy Backend API (cổng `5000`)
```powershell
cd backend
npm run dev
```
Kiểm tra: mở `http://localhost:5000` (hoặc `http://localhost:5000/api/test-supabase`).

### Bước 3: Chạy Admin Web (cổng `3000`)
Mở terminal mới:
```powershell
cd admin
npm run dev
```
Truy cập: `http://localhost:3000`.

### Bước 4: Chạy Frontend Expo (cổng `8081`)
Kiểm tra file `frontend/.env`:
```env
EXPO_PUBLIC_API_URL=http://<IPv4_của_máy>:5000/api
```
*(Nếu chỉ chạy Web trên cùng máy có thể dùng `http://localhost:5000/api`; nếu chạy trên điện thoại Expo Go cần dùng IPv4 LAN của máy tính kèm `:5000`.)*

Mở terminal mới:
```powershell
cd frontend
npx expo start -c
```
Nhấn `w` để mở trên trình duyệt Web hoặc quét mã QR bằng ứng dụng **Expo Go**.

---

## Chi tiết từng phân hệ
- [Frontend README](frontend/README.md)
- [Backend README](backend/README.md)
- [Admin README](admin/README.md)
