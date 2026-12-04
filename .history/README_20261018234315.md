PixelEdu/
├── frontend/ # Ứng dụng học tập Expo
│ ├── app/ # Expo Router, các route
│ ├── src/
│ │ ├── screens/
│ │ │ ├── auth/
│ │ │ │ └── LoginScreen.tsx
│ │ │ └── lesson/
│ │ │ └── LessonLearningScreen.tsx
│ │ ├── services/
│ │ │ ├── authService.ts
│ │ │ ├── lessonService.ts
│ │ │ └── progressService.ts
│ │ ├── components/ # Thành phần giao diện dùng chung
│ │ └── constants/ # Màu sắc, cấu hình giao diện
│ ├── assets/
│ ├── .env # EXPO_PUBLIC_API_URL
│ └── package.json
│
├── backend/ # REST API
│ ├── src/
│ │ ├── config/
│ │ │ ├── supabaseAuth.js
│ │ │ └── supabase.js
│ │ ├── controllers/
│ │ │ ├── authController.js
│ │ │ ├── lessonController.js
│ │ │ └── progressController.js
│ │ ├── routes/
│ │ │ ├── authRoutes.js
│ │ │ ├── lessonRoutes.js
│ │ │ └── progressRoutes.js
│ │ ├── middleware/
│ │ │ └── authMiddleware.js
│ │ ├── services/ # Nghiệp vụ dùng chung nếu cần
│ │ └── app.js
│ ├── .env # Khóa bí mật chỉ ở backend
│ └── package.json
│
├── admin/ # Trang quản trị web
│ ├── views/ # Giao diện EJS
│ ├── public/ # CSS, JS, hình ảnh
│ ├── routes/
│ ├── controllers/
│ ├── middleware/
│ ├── app.js
│ ├── .env # Cấu hình riêng nếu cần
│ └── package.json
│
└── README.md
