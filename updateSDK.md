Hướng dẫn cách tự nâng cấp & sửa lỗi Expo SDK sau này

Khi Expo Go trên iPhone/Android cập nhật lên SDK mới (ví dụ SDK 59, 60...), bạn làm theo đúng 5 bước sau trong thư mục frontend/:

Nâng gói expo lên phiên bản mới:
powershell
npm install expo@latest
Đồng bộ toàn bộ thư viện tương thích với SDK mới:
powershell
npx expo install --fix
(Nếu npm báo lỗi xung đột ERESOLVE peer dependency như expo-router với @expo/ui, chạy: npm install --legacy-peer-deps, sau đó chạy npx expo install --check để kiểm tra lại xem còn gói nào lệch phiên bản không).
Kiểm tra cấu hình dự án bằng Expo Doctor:
powershell
npx expo-doctor
Đọc các mục báo ✖ (thường là thay đổi schema trong app.json, đổi từ thuộc tính root sang plugins, hoặc định dạng icon .png).
Kiểm tra lỗi TypeScript và ESLint:
powershell
npx tsc --noEmit
npm run lint
Nếu lỗi ref trên TextInput/ScrollView: dùng ComponentRef<typeof Component> thay vì useRef<Component>.
Nếu lỗi react-hooks/refs với Animated.Value: dùng useState(() => new Animated.Value(...))[0].
Nếu lỗi react-hooks/set-state-in-effect: đẩy setState đồng bộ trong useEffect vào Promise.resolve().then(...) hoặc setTimeout(..., 0) kèm biến hủy active.
Xóa cache và test trên Expo Go iOS & Android:
powershell
npx expo start -c
