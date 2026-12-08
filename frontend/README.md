# PixelEdu Frontend (Expo / React Native)

Ứng dụng học tập đa nền tảng (Web, Android, iOS) cho học sinh từ **Lớp 1 đến Lớp 5**, sử dụng **Expo Router**, **TypeScript** và hệ thống **Design System** trong `src/constants/theme.ts`.

---

## 1. Cấu trúc thư mục

```text
frontend/
├── app/                            # Expo Router
│   ├── _layout.tsx                 # Root layout + Stack.Protected + SupportChatBubble
│   ├── index.tsx
│   ├── (auth)/                     # login.tsx, register.tsx
│   ├── (tabs)/                     # home.tsx, lessons.tsx, games.tsx, progress.tsx, profile.tsx
│   └── lesson/                     # [id].tsx, learn/[id].tsx, result/[id].tsx
├── src/
│   ├── components/
│   │   ├── app-tab.tsx             # 5 tab: Trang chủ, Bài học, Trò chơi, Tiến độ, Cá nhân
│   │   ├── badges/                 # PixelBadgeBoard.tsx
│   │   ├── curriculum/             # GradeCard.tsx, SubjectCard.tsx, SectionCard.tsx
│   │   ├── games/                  # GamePlayModal.tsx, PixelRunnerGame.tsx, WhackAMoleGame.tsx
│   │   ├── home/                   # LessonCard.tsx
│   │   ├── leaderboard/            # LeaderboardModal.tsx
│   │   ├── lesson/                 # AchievementUnlockedModal.tsx
│   │   ├── profile/                # AvatarPickerModal, EditNameModal, GradePickerModal, BadgesModal
│   │   ├── support/                # SupportChatBubble.tsx (chat + chuông thông báo)
│   │   └── ui/                     # ShakeView.tsx, AppButton, AppCard, AppHeader, GamificationCard, ...
│   ├── constants/                  # theme.ts, curriculum.ts, badges.ts, games.ts
│   ├── contexts/                   # AuthContext.tsx
│   ├── screens/
│   │   ├── auth/                   # LoginScreen.tsx, RegisterScreen.tsx
│   │   ├── home/                   # HomeScreen.tsx
│   │   ├── lesson/                 # LessonsScreen.tsx, LessonDetail/Learning/ResultScreen.tsx
│   │   ├── games/                  # GamesScreen.tsx
│   │   ├── progress/               # ProgressScreen.tsx
│   │   └── profile/                # ProfileScreen.tsx
│   ├── services/                   # authService, lessonService, progressService, gameService, leaderboardService, supportService
│   └── utils/                      # authForm.ts, quizScoring.ts, sessionEvents.ts
├── .env                            # EXPO_PUBLIC_API_URL
└── package.json
```

---

## 2. Chức năng & Workflow chính

1. **Đăng nhập / Bảo vệ tài khoản (`authForm.ts`)**:
   - Hiển thị thông báo rõ ràng khi tài khoản bị Admin khóa: `"Tài khoản đã bị khóa, vui lòng liên hệ admin để mở khóa."`.
2. **Trang chủ & Bài học 3 cấp (`HomeScreen`, `LessonsScreen`)**:
   - Chọn **Lớp (1–5)** → **Môn học** → **Mục học tập** (`Học bài mới`, `Ôn tập cơ bản`, `Ôn tập nâng cao`, `Ôn tập hè`) → **Bài học**.
3. **Cơ chế làm bài (`LessonLearningScreen`, `LessonResultScreen`)**:
   - Chọn đúng: tự động chúc mừng và chuyển câu tiếp theo.
   - Chọn sai: lắc đáp án (`ShakeView`), trừ dần điểm (`100% → 75% → 50% → 25%`), sai quá 2 lần mới hiện gợi ý.
   - Hỗ trợ **Nộp bài sớm** và xem lại câu sai kèm giải thích.
4. **Pixel Trò Chơi (`GamesScreen`, `GamePlayModal`)**:
   - Gồm 10 chế độ chơi (**Pixel Runner: Săn Đáp Án**, **Đập Chuột Tri Thức**, Đấu Trường Tổng Hợp, Nối Từ, Điền Từ, Xếp Thẻ, Nhanh Tay Nhanh Mắt, Lật Thẻ, Đoán Từ Vựng, Quiz Thử Tài).
   - Dùng ngân hàng câu hỏi mở khóa toàn bộ từ server (`getGameQuestions`), lưu kỷ lục & xem Bảng xếp hạng (`LeaderboardModal`).
5. **Tiến độ, Huy hiệu Pixel & Hồ sơ (`ProgressScreen`, `ProfileScreen`)**:
   - Theo dõi tiến độ, 8 Huy hiệu Pixel vinh danh theo XP, đổi avatar/tên/lớp học.
6. **Bong bóng Chat hỗ trợ (`SupportChatBubble`)**:
   - Nhắn tin, gửi ảnh (`expo-image-picker`), chuông nhắc mục tiêu học tập, và nhấn chuột phải (`onContextMenu` trên Web) hoặc nhấn giữ (`onLongPress` trên Mobile) để **Sửa, Thu hồi, Xóa** tin nhắn của mình.

---

## 3. Cấu hình & Cách chạy

```powershell
# frontend/.env
EXPO_PUBLIC_API_URL=http://<IPv4_hoặc_localhost>:5000/api
```

```powershell
cd frontend
npm install
npx expo start -c     # Chạy Expo (khuyên dùng -c sau khi sửa .env)
npm run web           # Chạy Web
npx tsc --noEmit      # Kiểm tra TypeScript
```
