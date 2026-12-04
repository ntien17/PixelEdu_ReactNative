# PixelEdu Admin Dashboard

Trang quản trị web cho **PixelEdu**, xây dựng bằng **Node.js + Express + EJS**, giao tiếp với **Backend API** qua Axios.

---

## 1. Cấu trúc thư mục

```text
admin/
├── config/
│   └── session.js              # Cấu hình express-session
├── constants/
│   └── curriculum.js           # Danh sách 5 khối lớp, 6 môn học, 4 mục học tập
├── controllers/
│   ├── authController.js       # Đăng nhập / đăng xuất admin
│   ├── dashboardController.js  # Tổng quan & biểu đồ thống kê
│   ├── lessonController.js     # CRUD bài học, lọc theo lớp/môn/mục học tập
│   ├── questionController.js   # Thêm/sửa/xóa câu hỏi & bài tập trong bài học
│   ├── userController.js       # Quản lý danh sách học sinh
│   ├── progressController.js   # Theo dõi tiến độ học tập
│   └── settingsController.js   # Cài đặt hệ thống
├── middleware/
│   └── adminAuth.js            # Kiểm tra session đăng nhập admin & CSRF
├── public/
│   ├── css/                    # admin.css, style.css
│   └── js/                     # question-editor.js, dashboard-charts.js, progress-charts.js
├── routes/                     # Định tuyến /login, /, /lessons, /users, /progress, /settings
├── services/
│   └── apiService.js           # Axios client gọi Backend API
├── views/                      # Giao diện EJS (layouts, partials, lessons, questions, ...)
├── app.js                      # Entry point
├── .env
└── package.json
```

---

## 2. Chức năng & Workflow quản trị

1. **Đăng nhập & Bảo mật**:
   - Admin đăng nhập tại `/login` → gọi Backend `POST /api/admin/auth/login`.
   - Lưu `accessToken` trong `express-session` và bảo vệ các form POST bằng CSRF token.
2. **Quản lý bài học (`/lessons`)**:
   - Lọc danh sách bài học theo **Khối lớp (Lớp 1–5)**, **Môn học**, **Mục học tập**, và tìm kiếm theo tên.
   - Khi thêm/sửa bài học (`/lessons/create`, `/lessons/:id/edit`):
     - Chọn **Khối lớp** → danh sách **Môn học** tự động cập nhật đúng môn của lớp đó.
     - Chọn **Mục học tập** (`Học bài mới`, `Ôn tập cơ bản`, `Ôn tập nâng cao`, `Ôn tập hè`).
     - Thiết lập XP, số sao, huy hiệu, trạng thái mở khóa và mô tả.
3. **Quản lý bài tập & câu hỏi (`/lessons/:id/questions`)**:
   - Danh sách bài học hiển thị số lượng bài tập hiện có (`📝 Bài tập (X)`).
   - Trình soạn thảo trực quan (`question-editor.js`) cho phép thêm, sửa, sắp xếp, xóa câu hỏi trắc nghiệm 4 đáp án và chọn đáp án đúng; tự động giữ nguyên `content.section` của bài học.
4. **Thống kê & Người dùng**:
   - Dashboard tổng quan số học sinh, bài học, lượt hoàn thành, tổng XP và biểu đồ phân bố theo môn học (tên môn tiếng Việt).
   - Xem chi tiết người dùng (`/users`) và tiến độ học tập (`/progress`).

---

## 3. Cấu hình & Cách chạy

### Cấu hình `.env`
```env
PORT=3000
BACKEND_API_URL=http://127.0.0.1:5000/api
SESSION_SECRET=<your-session-secret>
NODE_ENV=development
```

### Lệnh chạy
*(Đảm bảo Backend đang chạy ở `http://127.0.0.1:5000` trước khi khởi động Admin.)*

```powershell
cd admin
npm install

# Chạy chế độ phát triển (nodemon)
npm run dev

# Chạy production
npm start
```
Truy cập trang quản trị tại: `http://localhost:3000`.
