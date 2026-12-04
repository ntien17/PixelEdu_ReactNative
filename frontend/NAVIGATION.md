# Điều hướng chính PixelEdu

## Bottom tabs

`app/(tabs)/_layout.tsx` dùng component `src/components/app-tab.tsx` với đúng bốn tab:

| Nhãn | URL | Feather icon |
| --- | --- | --- |
| Trang chủ | `/home` | `home` |
| Bài học | `/lessons` | `book-open` |
| Tiến độ | `/progress` | `bar-chart-2` |
| Cá nhân | `/profile` | `user` |

Tab đang chọn có nền `COLORS.primary` (`#E96399`), icon và chữ `onPrimary` để giữ tương phản. Nhãn luôn nằm dưới icon trên điện thoại, tablet và Web. Vùng chạm cao tối thiểu 56dp; thanh tab tính thêm bottom safe area và tăng chiều cao theo fontScale. Dùng Feather đã có trong `@expo/vector-icons`, không thêm dependency. Các tab có accessibility label và testID `tab-home`, `tab-lessons`, `tab-progress`, `tab-profile`.

`initialRouteName="home"`; `backBehavior="history"` cho nút Back quay lại tab vừa truy cập. Thanh tab ẩn khi bàn phím mở trên nền tảng hỗ trợ.

## Guard và chuyển hướng

Guard nằm tập trung trong `app/_layout.tsx`. Không thêm guard/Redirect lặp lại trong từng tab.

| Trạng thái | Kết quả |
| --- | --- |
| Đang đọc session | Render LoadingState; chưa mount navigator hoặc gọi chuyển hướng. |
| Chưa đăng nhập | Chỉ cho phép `(auth)` và entry `/`. Vào tab/lesson bị chặn và về entry rồi đăng nhập. |
| Đã có session | Cho phép `(tabs)` và `lesson`; chặn nhóm auth. Entry `/` đưa về Trang chủ. |
| Đăng nhập thành công | Màn hình đọc lại session đã lưu; root guard bỏ nhóm auth khỏi lịch sử rồi entry đưa về Trang chủ. |
| Đăng xuất thành công | Xóa session bằng service hiện có; guard bỏ tabs/lesson khỏi lịch sử rồi entry đưa về đăng nhập. |
| Đăng ký có session | Guard đưa về Trang chủ. |
| Đăng ký không có session | Callback thông báo thành công chuyển đến đăng nhập. |

`app/index.tsx` là entry phân luồng và luôn chuyển đến nhóm đang được guard cho phép, không chuyển về chính nó. Đã bỏ các lệnh `router.replace` dư sau đăng nhập và đăng xuất để tránh hai nguồn điều hướng cùng chạy.

`AuthContext` kiểm tra access_token lưu local là chuỗi không rỗng, kết thúc loading cả khi storage lỗi. Bộ đếm request ngăn một lần đọc session cũ ghi đè lần đọc mới hoặc khôi phục lại session sau khi đã đăng xuất. Provider không thực hiện điều hướng.

Service xác thực giữ nguyên; guard đọc session local, không thêm API kiểm tra/refresh token. Xử lý token hết hạn hoặc lỗi 401 từ Backend vẫn theo cơ chế service hiện có.

## Route bài học và URL cũ

`lesson` là nhánh Stack cùng cấp với `(tabs)`, nên chi tiết, luyện tập và kết quả không có thanh tab:

```text
app/
  _layout.tsx
  index.tsx
  (auth)/login.tsx
  (auth)/register.tsx
  (tabs)/_layout.tsx
  (tabs)/home.tsx
  (tabs)/lessons.tsx
  (tabs)/progress.tsx
  (tabs)/profile.tsx
  lesson/_layout.tsx
  lesson/[id].tsx
  lesson/learn/[id].tsx
  lesson/result/[id].tsx
```

Giữ nguyên `/`, `/register`, `/home`, `/progress`, `/lesson/[id]`, `/lesson/learn/[id]`. Nhóm trong ngoặc không xuất hiện trong URL; không thêm route alias tạo URL trùng. Nút Back trên màn hình bài học vẫn có đích dự phòng về danh sách khi mở trực tiếp qua deep link.

## File thay đổi ở bước này

- `app/(tabs)/_layout.tsx`: layout tab rõ ràng, dùng AppTabs.
- `src/components/app-tab.tsx`: bốn tab, icon, màu chọn, vùng chạm, safe area, font scaling, lịch sử và trợ năng.
- `app/_layout.tsx`: dùng LoadingState trong lúc kiểm tra phiên; giữ guard tập trung.
- `src/contexts/AuthContext.tsx`: kiểm tra session local và xử lý các lần đọc bất đồng bộ.
- `src/screens/auth/LoginScreen.tsx`: bỏ chuyển hướng dư sau refreshSession.
- `src/screens/home/HomeScreen.tsx`: bỏ chuyển hướng dư sau logout.
- `src/screens/auth/RegisterScreen.tsx`: chỉ chuyển đến đăng nhập khi không nhận session.
- Báo cáo này. Không sửa service, Backend, Admin hoặc database.

## Kiểm tra

- `npx tsc --noEmit`: thành công.
- Expo export Web: thành công, 904 module.
- Bundle Android: thành công, 1.342 module; bundle iOS: thành công, 1.218 module.
- Kiểm tra bằng TabRouter thật của React Navigation: khởi đầu Trang chủ, chuyển qua cả bốn tab và Back theo lịch sử.
- Kiểm tra bằng StackRouter thật: loại tabs và lesson khỏi lịch sử khi quyền truy cập thay đổi sang guest.
- Kiểm tra descriptor layout/guard: loading chưa mount navigator; guest/member chỉ có nhóm được cho phép; đích Redirect thuộc nhóm được cho phép và không tạo chu trình.
- React Navigation path parser kết hợp route lấy từ filesystem: 10 URL duy nhất, các URL cũ và URL bài học được nhận đúng.
- Kiểm tra context trong môi trường cô lập: session rỗng/sai kiểu, storage lỗi, restore thành công, đọc session hoàn tất sau logout, hai lần đọc hoàn tất ngược thứ tự. Service chỉ được mock trong script test `.expo/check-navigation.cjs`.
- Kiểm tra local import/asset và vị trí route: thành công; đúng bốn route trong nhóm tabs, lesson ngoài tabs.
- Chưa kiểm thử thao tác trên thiết bị thật hoặc đăng nhập bằng tài khoản Backend thật; các kiểm tra trên không thay thế kiểm thử E2E.
