# PixelEdu Admin Dashboard

Trang quản trị web cho **PixelEdu**, xây dựng bằng **Node.js + Express + EJS**, gọi **Backend API** qua Axios.

---

## 1. Cấu trúc thư mục

```text
admin/
├── config/session.js
├── constants/curriculum.js         # 5 khối lớp, 6 môn học, 4 mục học tập
├── controllers/
│   ├── authController.js           # Đăng nhập / đăng xuất Admin
│   ├── dashboardController.js      # Tổng quan & biểu đồ thống kê
│   ├── lessonController.js         # CRUD bài học, lọc theo lớp/môn/mục học tập
│   ├── questionController.js       # Quản lý câu hỏi & bài tập
│   ├── userController.js           # Quản lý học sinh (tạo, sửa email, đổi/reset mật khẩu, khóa/mở khóa, xóa)
│   ├── progressController.js       # Theo dõi tiến độ học tập
│   ├── settingsController.js       # Cài đặt hệ thống
│   └── supportController.js        # Hộp thư hỗ trợ & sửa/thu hồi/xóa tin nhắn
├── middleware/adminAuth.js         # Kiểm tra session, idle timeout 15 phút
├── public/                         # CSS & JS (question-editor, charts)
├── routes/
├── services/apiService.js
├── views/                          # auth, dashboard, lessons, questions, users, progress, settings, support
├── app.js
├── .env
└── package.json
```

---

## 2. Chức năng & Workflow quản trị

1. **Quản lý bài học & bài tập (`/lessons`, `/lessons/:id/questions`)**:
   - Lọc theo **Khối lớp (Lớp 1–5)**, **Môn học**, **Mục học tập** (`Học bài mới`, `Ôn tập cơ bản`, `Ôn tập nâng cao`, `Ôn tập hè`).
   - Dropdown môn học tự động cập nhật theo khối lớp khi tạo/sửa bài.
   - Trình soạn thảo câu hỏi trực quan hiển thị số câu hiện có và giữ nguyên `content.section`.
2. **Quản lý người dùng (`/users`, `/users/:id`)**:
   - Tạo tài khoản học sinh, sửa email, **Khóa / Mở khóa** tài khoản, **Xóa vĩnh viễn** (yêu cầu xác nhận mật khẩu Admin).
   - **Quản lý mật khẩu**: nhập mật khẩu mới (`Đổi mật khẩu`) hoặc bấm **Reset mật khẩu ngẫu nhiên** để sinh mật khẩu tạm thời (`Pixel@XXXXXX`).
3. **Hỗ trợ & Chat trực tiếp (`/support`)**:
   - Xem hội thoại theo thời gian thực (poll mỗi 5 giây), gửi phản hồi kèm ảnh.
   - Nhấn chuột phải vào bất kỳ tin nhắn nào để **Sửa**, **Thu hồi**, hoặc **Xóa** tin nhắn.

---

## 3. Cấu hình & Cách chạy

*(Khởi động Backend ở `http://127.0.0.1:5000` trước khi chạy Admin.)*

```env
PORT=3000
BACKEND_API_URL=http://127.0.0.1:5000/api
SESSION_SECRET=<your-session-secret>
NODE_ENV=development
```

```powershell
cd admin
npm install
npm run dev     # Chạy nodemon trên cổng 3000
npm start       # Chạy production
```
Truy cập: `http://localhost:3000`.
