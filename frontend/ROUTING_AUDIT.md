# PixelEdu — rà soát Frontend và tổ chức route

## Hiện trạng trước khi sửa

- `app/` có 7 file (gồm layout), 6 route; không có URL trùng. Các file route chỉ bọc màn hình trong `src/screens/`.
- `/` mở `LoginScreen`; `/register`, `/home`, `/progress` nằm ngang hàng. Hai route học tập là `/lesson/[id]` và `/lesson/learn/[id]`.
- Root layout chỉ khai báo `index` và `register`; các route khác được Expo Router tự nhận diện. Chưa có nhóm auth/tabs hoặc guard xác thực.
- Sáu màn hình: đăng nhập, đăng ký, trang chủ, tiến độ, chi tiết và luyện tập. Kết quả được render bằng state `finished` bên trong luyện tập, chưa có route riêng.
- `AuthInput` và `AuthButton` được hai màn hình auth sử dụng. `LessonCard` và `app-tab` chưa được nối vào route.
- `app-tab` import `Colors` không tồn tại (theme chỉ export `COLORS`, `SIZES`, `FONTS`), dùng route `student` không tồn tại và hai asset tab không tồn tại. TypeScript trước khi sửa báo TS2724 tại component này.
- Asset ứng dụng hiện có là `assets/images/logo.jpg`; các require logo hợp lệ.
- Không có lời gọi `Link` hoặc React Navigation imperative trong mã ứng dụng; điều hướng dùng `router`.

## Service và dữ liệu

| Service | Cách sử dụng |
| --- | --- |
| `authService.ts` | Backend `/auth/login`, `/auth/register`; lưu session tại `pixeledu_session`, đọc access token, đăng xuất bằng xóa session local. |
| `lessonService.ts` | Trang chủ/danh sách gọi `getLessons`; chi tiết/luyện tập gọi `getLessonById`. Các hàm create/update/delete hiện chưa được màn hình dùng. |
| `progressService.ts` | Luyện tập gọi `saveProgress`; tiến độ và kết quả gọi `getMyProgress`. |

Ba service giữ nguyên nội dung. Frontend vẫn gọi Backend với Bearer token; không thêm Supabase client hoặc service-role key. Không thay Backend, Admin hay database.

## Cấu trúc sau khi sửa

```text
app/
  _layout.tsx
  index.tsx                 # quyết định đích theo session
  (auth)/
    _layout.tsx
    login.tsx
    register.tsx
  (tabs)/
    _layout.tsx
    home.tsx
    lessons.tsx
    progress.tsx
    profile.tsx
  lesson/
    _layout.tsx
    [id].tsx
    learn/[id].tsx
    result/[id].tsx
```

Nhóm trong ngoặc không tạo segment URL. Các URL `/home`, `/register`, `/progress`, `/lesson/[id]`, `/lesson/learn/[id]` được giữ nguyên. `/` chuyển hướng theo session, thay vì luôn render form đăng nhập. Các URL mới là `/login`, `/lessons`, `/profile`, `/lesson/result/[id]`.

Các wrapper cũ `app/home.tsx`, `app/register.tsx`, `app/progress.tsx` được thay bằng wrapper trong nhóm tương ứng. Các lời gọi router và import đã được rà soát; không giữ hai file cùng tạo một URL.

## Điều hướng và phiên đăng nhập

- `AuthProvider` đọc lại session thông qua `getStoredSession`, không gọi API xác thực mới. Trong lúc đọc storage, hiển thị loading và chưa mount màn hình học tập.
- `Stack.Protected` cho phép nhóm auth khi thiếu session; cho phép tabs và lesson khi có access token. Khi guard thay đổi, Expo Router loại màn hình không còn được phép khỏi lịch sử.
- `/` chuyển đến `/(auth)/login` hoặc `/(tabs)/home`. Mở nhóm học tập khi chưa đăng nhập sẽ về entry rồi đến đăng nhập. Mở auth khi đã đăng nhập sẽ về entry rồi đến trang chủ.
- Đăng nhập thành công đọc lại session vừa được service lưu rồi vào trang chủ. Đăng xuất gọi đúng `signOut` hiện có rồi cập nhật trạng thái điều hướng.
- Đăng ký vẫn gửi payload cũ. Sau thông báo thành công, đọc lại storage: nếu Backend trả session thì vào trang chủ; nếu không có session (ví dụ cần xác nhận email) thì đến đăng nhập.
- Điều hướng chi tiết/luyện tập/kết quả dùng object `pathname` + `params`, tránh ghép ID trực tiếp vào URL.
- Nút quay lại trên màn hình bài học có đích dự phòng về danh sách khi mở bằng deep link mà không có lịch sử. Tiến độ về trang chủ trong tabs.
- Luyện tập giữ cách tính điểm, XP và payload lưu tiến độ; chặn nhấn hoàn thành trong lúc lưu. Chỉ mở kết quả sau khi lưu thành công. Route kết quả tải bản ghi thật từ API tiến độ, có loading/error/empty/retry và hiển thị XP đã lưu.

## File thay đổi

- Sửa: `app/_layout.tsx`, `app/index.tsx`, `src/components/app-tab.tsx`.
- Sửa điều hướng ở sáu màn hình hiện có: `LoginScreen`, `RegisterScreen`, `HomeScreen`, `ProgressScreen`, `LessonDetailScreen`, `LessonLearningScreen`.
- Chuyển wrapper: `app/home.tsx` → `app/(tabs)/home.tsx`, `app/progress.tsx` → `app/(tabs)/progress.tsx`, `app/register.tsx` → `app/(auth)/register.tsx`.
- Thêm layout: `app/(auth)/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/lesson/_layout.tsx`.
- Thêm wrapper: `app/(auth)/login.tsx`, `app/(tabs)/lessons.tsx`, `app/(tabs)/profile.tsx`, `app/lesson/result/[id].tsx`.
- Thêm: `src/contexts/AuthContext.tsx`, `src/components/ScreenState.tsx`, `src/screens/lesson/LessonsScreen.tsx`, `src/screens/lesson/LessonResultScreen.tsx`, `src/screens/profile/ProfileScreen.tsx`, báo cáo này.

## Kiểm tra

- `npx tsc --noEmit` chạy tại `frontend/`: **PASS**, không lỗi.
- `npx expo export --platform web --output-dir .expo/route-check`: **PASS**, Metro bundle 902 module thành công.
- Rà soát URL sau khi bỏ tên nhóm: **PASS**, 10 route có URL duy nhất.
- Kiểm tra đường dẫn local import/export và asset require: **PASS**, không thiếu file.
- Rà soát tất cả `router.push`, `router.replace`, `router.back`, `Redirect`: đích tồn tại; không có `Link` cần cập nhật.
- Chưa chạy tương tác bằng tài khoản thật hoặc thiết bị Android/iOS. Kết quả compile và bundle không thay thế kiểm thử runtime với Backend.

## Các điểm giữ nguyên ngoài phạm vi bước này

- Service hiện chưa có refresh token tự động hoặc thông báo tập trung khi Backend trả 401. Guard dựa trên access token đã lưu, không chứng thực lại token trên server. Token hết hạn vẫn được service/API hiện tại xử lý như trước.
- Trang chủ đang có hai giá trị thống kê `0` viết cứng. Không thêm dữ liệu giả mới; chưa đổi phần thống kê trong bước tổ chức route này.
- `package.json` có script `reset-project` trỏ đến `scripts/reset-project.js` không có trong frontend và script `server` trỏ đến `server/db.json` không có. Chưa thay script vì Backend Express chạy riêng.
- Giao diện cũ, cách thông báo lỗi hiện có và các style chưa dùng sau khi tách kết quả chưa được thiết kế lại toàn bộ trong bước này.
