# PixelEdu Frontend (Expo / React Native)

Ứng dụng học tập đa nền tảng (Web, Android, iOS) cho học sinh tiểu học từ **Lớp 1 đến Lớp 5**, xây dựng với **Expo Router**, **TypeScript** và hệ thống **Design System** tập trung.

---

## 1. Cấu trúc thư mục

```text
frontend/
├── app/                        # Expo Router file-based routing
│   ├── _layout.tsx             # Root layout + Stack.Protected theo phiên đăng nhập
│   ├── index.tsx               # Điều hướng khởi đầu
│   ├── (auth)/                 # login.tsx, register.tsx
│   ├── (tabs)/                 # home.tsx, lessons.tsx, progress.tsx, profile.tsx
│   └── lesson/                 # [id].tsx, learn/[id].tsx, result/[id].tsx
├── assets/images/              # Logo và tài nguyên hình ảnh
├── src/
│   ├── components/
│   │   ├── app-tab.tsx         # Bottom tab bar (Trang chủ, Bài học, Tiến độ, Cá nhân)
│   │   ├── curriculum/         # GradeCard.tsx, SubjectCard.tsx, SectionCard.tsx
│   │   ├── home/               # LessonCard.tsx
│   │   ├── auth/               # AuthScaffold, AuthInput, AuthButton, AuthNotice
│   │   └── ui/                 # AppButton, AppCard, AppHeader, Loading/Empty/ErrorState
│   ├── constants/
│   │   ├── theme.ts            # PALETTE, COLORS, ACCENT_THEMES, SPACING, TYPOGRAPHY, SHADOWS
│   │   └── curriculum.ts       # Định nghĩa 5 khối lớp, 6 môn học, 4 mục học tập
│   ├── contexts/
│   │   └── AuthContext.tsx     # Quản lý session, refreshSession, logout
│   ├── screens/
│   │   ├── auth/               # LoginScreen, RegisterScreen
│   │   ├── home/               # HomeScreen (5 thẻ lớp + bảng thành tích)
│   │   ├── lesson/             # LessonsScreen (3 cấp), LessonDetail, LessonLearning, LessonResult
│   │   ├── progress/           # ProgressScreen
│   │   └── profile/            # ProfileScreen (thông tin, thành tích, cài đặt hồ sơ)
│   └── services/
│       ├── authService.ts      # Đăng ký, đăng nhập, getProfile, updateProfile
│       ├── lessonService.ts    # getLessons(filters), getLessonById
│       └── progressService.ts  # getMyProgress, saveProgress
├── .env                        # EXPO_PUBLIC_API_URL
├── DESIGN_SYSTEM.md
└── package.json
```

---

## 2. Chức năng & Workflow màn hình

1. **Xác thực (`(auth)`)**:
   - Đăng nhập / Đăng ký lưu `pixeledu_session` vào `AsyncStorage`.
   - `RootNavigator` tự động bảo vệ route bằng `Stack.Protected`.
2. **Trang chủ (`HomeScreen`)**:
   - Hiển thị 5 thẻ chọn lớp (`Lớp 1` – `Lớp 5`), đánh dấu `★ Lớp của bạn` theo lớp học sinh đã chọn trong Hồ sơ.
   - Hiển thị **Bảng thành tích của bạn** (số bài hoàn thành, câu trả lời đúng, tổng XP).
3. **Bài học (`LessonsScreen` – 3 cấp)**:
   - **Cấp 1 — Chọn môn học**: Thanh chuyển nhanh `Lớp 1` – `Lớp 5` và danh sách môn học tương ứng từng lớp (Lớp 1–2: 3 môn; Lớp 3: 4 môn; Lớp 4–5: 6 môn).
   - **Cấp 2 — Chọn phần con muốn học**: `Học bài mới` (`MIỄN PHÍ`), `Ôn tập cơ bản` (`CƠ BẢN`), `Ôn tập nâng cao` (`NÂNG CAO`), và `Ôn tập hè` (`ÔN TẬP HÈ`).
   - **Cấp 3 — Danh sách bài học**: Chọn bài học → `LessonDetailScreen` → `LessonLearningScreen` (làm bài trắc nghiệm) → `LessonResultScreen` (lưu tiến độ & nhận XP).
4. **Tiến độ (`ProgressScreen`)**:
   - Tổng hợp số bài đã hoàn thành, tổng XP, tỷ lệ chính xác và lịch sử làm bài.
5. **Hồ sơ (`ProfileScreen`)**:
   - Xem thông tin học sinh (avatar, tên hiển thị, biệt danh, lớp học, ngày tham gia, ID học sinh).
   - Truy cập nhanh bảng thành tích, báo cáo học tập, chương trình lớp đang học, bộ sưu tập huy hiệu.
   - Cài đặt: **Đổi avatar**, **Đổi tên & biệt danh**, **Đổi lớp (Lớp 1–5)**, **Đăng xuất**.

---

## 3. Cấu hình & Cách chạy

### Cấu hình `.env`
Tạo/kiểm tra `frontend/.env`:
```env
EXPO_PUBLIC_API_URL=http://<IPv4_hoặc_localhost>:5000/api
```
*(Đảm bảo Backend đang chạy ở cổng `5000`.)*

### Lệnh chạy
```powershell
cd frontend
npm install

# Khởi động Expo (khuyến nghị -c khi vừa sửa .env)
npx expo start -c

# Chạy trực tiếp trên Web
npm run web

# Chạy trên Android / iOS
npm run android
npm run ios

# Kiểm tra TypeScript
npx tsc --noEmit
```
