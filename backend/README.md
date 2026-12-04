# PixelEdu Backend API

REST API trung tâm cho **PixelEdu**, xây dựng bằng **Node.js + Express** và kết nối **Supabase** (Authentication & PostgreSQL).

---

## 1. Cấu trúc thư mục

```text
backend/
├── src/
│   ├── config/
│   │   ├── supabase.js         # Supabase client dùng Service Role Key (DB & Admin Auth)
│   │   └── supabaseAuth.js     # Supabase client dùng Publishable Key (Đăng nhập/Đăng ký)
│   ├── constants/
│   │   └── curriculum.js       # Chuẩn hóa 5 khối lớp, 6 môn học, 4 mục học tập
│   ├── controllers/
│   │   ├── authController.js           # register, login, getProfile, updateProfile
│   │   ├── lessonController.js         # getCurriculum, getAllLessons, getLessonById, CRUD
│   │   ├── progressController.js       # getMyProgress, saveProgress
│   │   ├── adminAuthController.js      # Đăng nhập/kiểm tra quyền admin
│   │   ├── adminUserController.js      # Quản lý học sinh
│   │   ├── adminProgressController.js  # Thống kê tiến độ toàn hệ thống
│   │   └── adminSettingsController.js  # Cài đặt hệ thống
│   ├── middleware/
│   │   ├── authMiddleware.js   # Xác thực Bearer JWT cho học sinh
│   │   └── requireAdmin.js     # Xác thực JWT + role admin
│   ├── routes/                 # Định nghĩa route /api/* và /api/admin/*
│   └── app.js                  # Cấu hình Express, CORS, mount routes
├── .env
└── package.json
```

---

## 2. API Endpoints chính

| Nhóm | Method | Endpoint | Mô tả |
| --- | --- | --- | --- |
| **Health** | `GET` | `/` | Kiểm tra API hoạt động |
| **Health** | `GET` | `/api/test-supabase` | Kiểm tra kết nối Supabase |
| **Auth** | `POST` | `/api/auth/register` | Đăng ký tài khoản học sinh |
| **Auth** | `POST` | `/api/auth/login` | Đăng nhập, trả về `user` & `session` |
| **Auth** | `GET` | `/api/auth/profile` | Lấy hồ sơ học sinh (yêu cầu JWT) |
| **Auth** | `PATCH` | `/api/auth/profile` | Cập nhật `fullName`, `nickname`, `grade`, `avatar` |
| **Lessons** | `GET` | `/api/lessons/curriculum` | Cây chương trình 5 lớp + môn + mục học tập |
| **Lessons** | `GET` | `/api/lessons` | Lấy bài học (hỗ trợ `?grade=&subjectId=&section=`) |
| **Lessons** | `GET` | `/api/lessons/:id` | Chi tiết bài học & câu hỏi |
| **Lessons** | `POST/PATCH/DELETE` | `/api/lessons` | Tạo / cập nhật / xóa bài học |
| **Progress** | `GET` | `/api/progress/me` | Tiến độ học tập của user hiện tại |
| **Progress** | `POST` | `/api/progress` | Lưu kết quả hoàn thành bài học |
| **Admin** | `*` | `/api/admin/*` | Các API quản trị (bảo vệ bởi `requireAdmin`) |

---

## 3. Workflow & Quy chuẩn dữ liệu

- **Xác thực**: Client gửi header `Authorization: Bearer <access_token>`. `authMiddleware` gọi `supabase.auth.getUser(token)` để xác thực.
- **Validation chương trình học (`curriculum.js`)**:
  - `grade`: chỉ chấp nhận `Lớp 1` – `Lớp 5`.
  - `subjectId`: phải thuộc danh sách môn học hợp lệ của khối lớp đó (`Lớp 1–2`: `math`, `vietnamese`, `english`; `Lớp 3`: thêm `science`; `Lớp 4–5`: thêm `history`, `geography`).
  - `section`: lưu trong `lessons.content.section` (`new_lesson`, `basic_review`, `advanced_review`, `summer_review`) để tương thích trực tiếp với bảng `lessons` hiện có trên Supabase.
- **CORS**: Cho phép các origin từ `localhost`, `127.0.0.1` và mạng LAN (`192.168.x.x`, `10.x.x.x`) trên mọi cổng phục vụ Expo Web.

---

## 4. Cấu hình & Cách chạy

### Cấu hình `.env`
```env
PORT=5000
HOST=0.0.0.0
SUPABASE_URL=https://<your-project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

### Lệnh chạy
```powershell
cd backend
npm install

# Chạy chế độ phát triển (nodemon)
npm run dev

# Chạy production
npm start
```
API mặc định lắng nghe tại `http://0.0.0.0:5000`.
