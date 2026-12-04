# Giao diện đăng nhập và đăng ký PixelEdu

## Giao diện

- Logo thật của PixelEdu được giữ nguyên và hiển thị lớn hơn; nền trắng hồng pastel, minh họa sách/ngôi sao/mặt cười bằng Feather có sẵn.
- Form căn giữa, giới hạn chiều rộng 560dp, cuộn được trên màn hình nhỏ; KeyboardAvoidingView cho iOS/Android.
- Input dùng theme, cao tối thiểu 56dp, focus rõ ràng; font hệ thống và font scaling mặc định. Nút hiện/ẩn mật khẩu có vùng chạm 48dp, nhãn accessibility phù hợp.
- Trường đang xử lý bị khóa; nút gửi có spinner và nhãn loading. Chuyển đăng nhập/đăng ký cũng được khóa khi request đang chạy.
- Thông báo lỗi nằm ngay trong form, dùng câu ngắn và màu danger; không hiện raw response hoặc chi tiết nội bộ.
- Quên mật khẩu tiếp tục là hướng dẫn hỗ trợ; không giả lập chức năng gửi email đặt lại mật khẩu.

## Xác thực

- Login vẫn gọi `signInWithEmail` → `POST /api/auth/login`.
- Register vẫn gọi `signUpWithEmail` → `POST /api/auth/register`.
- Quy tắc tài khoản không có `@` → bỏ khoảng trắng + `@pixeledu.vn` được giữ nguyên. Payload đăng ký vẫn gồm email, password, fullName.
- Không thêm request trực tiếp hoặc Supabase client trong màn hình/component/hook.
- `authService.ts` chỉ xóa duy nhất dòng log toàn bộ response đăng nhập theo xác nhận của người dùng. Không đổi endpoint, schema, lưu/xóa session hoặc logic xác thực.
- Không log dữ liệu form, response, password hay access token trong UI mới. Không dùng global console override.
- Đăng nhập: phải có access_token không rỗng, đọc lại session bằng AuthContext rồi để root guard điều hướng về Trang chủ và xóa auth history.
- Đăng ký có session hợp lệ từ Backend: đọc lại session và để guard xử lý điều hướng. Không suy luận trạng thái xác minh email từ `success: true`.
- Đăng ký không có session: giữ trạng thái guest, hiện yêu cầu đã được tiếp nhận và lời nhắc có điều kiện về email xác nhận; người dùng chủ động chọn đến đăng nhập. Không tự tạo session hay giả định email đã xác thực.
- Lỗi Backend có thể gộp “sai thông tin hoặc chưa xác thực”; UI giữ hai khả năng, không tự kết luận rằng email chưa xác nhận.
- Khóa ref trong `useAuthSubmission` chặn cả hai lần gửi xảy ra trước khi React commit loading, bao gồm nút gửi và phím Enter. Có cleanup tránh cập nhật loading/error sau khi màn hình unmount.
- Đăng xuất tiếp tục dùng AuthContext/service hiện có, không thay đổi.

## File thay đổi

| File | Thay đổi |
| --- | --- |
| `src/screens/auth/LoginScreen.tsx` | Form mới, loading/error/help, xử lý submit và bàn phím, handoff về root guard. |
| `src/screens/auth/RegisterScreen.tsx` | Form mới, validation, loading/error/success; phân biệt có/không session. |
| `src/components/auth/AuthInput.tsx` | Input dùng chung, forwardRef, hiện/ẩn mật khẩu, editable, autocomplete và trạng thái lỗi. |
| `src/components/auth/AuthScaffold.tsx` | Thêm khung auth dùng chung, logo, minh họa, card, switch đăng nhập/đăng ký. |
| `src/components/auth/AuthNotice.tsx` | Thêm notice error/info/success có accessibility. |
| `src/hooks/useAuthSubmission.ts` | Thêm trạng thái submit, lỗi thân thiện và khóa gửi lặp. |
| `src/utils/authForm.ts` | Tách chuẩn hóa tài khoản và ánh xạ lỗi an toàn. |
| `src/services/authService.ts` | Chỉ xóa dòng log response chứa session/token theo xác nhận. |
| `AUTH_UI.md` | Báo cáo này. |

Không sửa Backend, Admin, database, route, theme hoặc cơ chế guard.

## Kiểm tra

- `npx tsc --noEmit`: thành công.
- Expo export Web: thành công, 915 module.
- Bundle Android: thành công, 1.353 module; bundle iOS: thành công, 1.229 module.
- `node .expo/check-auth.cjs`: thành công. Test gọi mã service thật với fetch/AsyncStorage giả lập **chỉ trong test cô lập**, kiểm tra đúng POST và payload; không đổi kết nối của ứng dụng.
- Đã kiểm tra login thành công, lưu/đọc session, logout; sai mật khẩu, lỗi auth gộp từ Backend hiện tại, email chưa xác nhận, lỗi mạng và response thiếu session; tất cả thoát loading đúng cách.
- Đã kiểm tra submit lặp trước render chỉ tạo một request, form read-only khi loading, đăng ký có/không session, validation mật khẩu, lỗi mạng và nút đến đăng nhập.
- Đã kiểm tra hiện/ẩn mật khẩu và toggle bị disable khi đang xử lý. Console capture trong test không chứa password/access token.
- `node .expo/check-auth-render.cjs`: React Native Web SSR cho cả hai màn hình ở 320/768/1440; logo, maxWidth, safe area, tab auth, password masking và nút hiện mật khẩu được render. Icon được dùng placeholder trong SSR; bundle dùng icon thật.
- Local imports/assets hợp lệ; không có màu hex, fetch hoặc console trong UI/hook/utility auth mới.
- Không có tài khoản thật được cung cấp nên chưa đăng nhập E2E với Backend thật. Công cụ browser không khả dụng trong phiên này, nên chưa kiểm tra screenshot hoặc thao tác UI trực tiếp; chưa kiểm thử thiết bị thật/VoiceOver/TalkBack.
