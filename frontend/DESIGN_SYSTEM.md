# PixelEdu Design System

Nguồn token duy nhất: `src/constants/theme.ts`. Đơn vị kích thước là logical unit của React Native (dp trên mobile, CSS px trên web). Không có font hoặc thư viện mới phải tải.

## Token tái sử dụng

| Export | Công dụng |
| --- | --- |
| `PALETTE` | Màu gốc: hồng `#E96399`, tím `#7C6DE8`, xanh dương `#65C8EE`, xanh lá, vàng và đỏ pastel. |
| `COLORS` | Màu theo vai trò: background/surface, text, border, focus, disabled, trạng thái và chữ trên nền màu. |
| `TYPOGRAPHY` | `display`, `heading`, `title`, `bodyLarge`, `body`, `label`, `caption`, `button`; mỗi kiểu có fontSize, lineHeight, fontWeight. |
| `FONT_SIZES`, `FONT_WEIGHTS` | Kích thước 12–32 và độ đậm 400–800. |
| `SPACING` | `none`, `xxs`, `xs`, `sm`, `md`, `lg`, `xl`, `xxl`, `xxxl`, `huge`, `section`: 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48. |
| `BORDER_RADIUS` | `none`, `xs`, `sm`, `md`, `lg`, `xl`, `pill`: 0, 8, 12, 16, 20, 24, 999. |
| `BORDERS` | `thin`, `control`, `focus`: 1, 1.5, 2. |
| `SHADOWS` | `none`, `sm`, `md`, `lg`; chọn CSS boxShadow cho Web, elevation cho Android, native shadow cho iOS. |
| `TOUCH_TARGETS` | Tối thiểu 44; khuyến nghị 48; lớn 56; hitSlop 4 mỗi cạnh cho wrapper icon 40. |
| `CONTROL_STYLES` | Style dùng chung cho `button`, `iconButton`, `input`, `focus`, `disabled`. |
| `THEME` | Gom các nhóm token vào một object. |
| `SIZES`, `FONTS` | Giữ export và giá trị cũ để các import hiện có hoạt động. |

## Chọn màu

- Dùng `COLORS.primary` cho nền nút hồng và `COLORS.onPrimary` cho chữ trên nền đó. Không dùng chữ trắng nhỏ trên màu primary: tương phản chỉ 3,13:1; cặp onPrimary/primary đạt 4,93:1.
- Với nền secondary/info/success/warning/danger, chọn `onSecondary`/`onInfo`/`onSuccess`/`onWarning`/`onDanger` tương ứng.
- Trên nền trắng hoặc hồng nhạt: dùng `text`, `textHeading`, `textSecondary`, `textMuted`; chữ nhấn và liên kết dùng `textBrand`.
- Trạng thái: nền `successLight`, chữ `successText`, viền `borderSuccess`; áp dụng tương tự cho danger. Màu pastel gốc không dành cho chữ nội dung nhỏ trên nền trắng.
- Input dùng `borderStrong` để nhận biết ranh giới; focus dùng `borderFocus`. `border` nhạt dành cho đường phân cách/card trang trí.
- Disabled dùng `disabledBackground`, `disabledText`, `disabledBorder`; tránh giảm opacity cả khối làm chữ khó đọc.
- Dùng font hệ thống, giữ font scaling mặc định. Các token không tự áp style lên toàn ứng dụng: cần spread chúng trong style của component.

```tsx
import { BORDER_RADIUS, COLORS, CONTROL_STYLES, SPACING, TYPOGRAPHY } from '@/src/constants/theme';

const styles = StyleSheet.create({
  button: {
    ...CONTROL_STYLES.button,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  label: { ...TYPOGRAPHY.button, color: COLORS.onPrimary },
});
```

## Phạm vi thay đổi bước này

- Mở rộng `src/constants/theme.ts`; giữ các khóa `COLORS` cũ và export `SIZES`, `FONTS`.
- Cập nhật component: `auth/AuthButton.tsx`, `auth/AuthInput.tsx`, `home/LessonCard.tsx`, `ScreenState.tsx`, `app-tab.tsx`.
- Trong sáu màn hình hiện có (`LoginScreen`, `RegisterScreen`, `HomeScreen`, `ProgressScreen`, `LessonDetailScreen`, `LessonLearningScreen`), chỉ thay màu cứng/màu chữ bằng token và áp kích thước vùng chạm. Thanh chọn đăng nhập/đăng ký tăng chiều cao tối thiểu để chứa control 48 cùng padding, tránh tràn khung.
- Input có trạng thái focus; AuthButton có style disabled, phản hồi nhấn và hỗ trợ chữ nhiều dòng bằng minHeight thay vì height cố định.
- Không thay nghiệp vụ, service, API, xác thực hoặc route. Không tổ chức lại bố cục màn hình.

## Kiểm tra

- `npx tsc --noEmit`: thành công.
- `npx expo export --platform web --output-dir .expo/design-system-check`: thành công (902 module).
- Kiểm tra import/asset và 10 URL route duy nhất: thành công; các lời gọi điều hướng giữ nguyên.
- Kiểm tra số học 20 cặp chữ/nền token: tất cả >= 4,5:1. Ví dụ text/background 10,61:1; textSecondary/background 5,52:1; onPrimary/primary 4,93:1; onSecondary/secondary 4,77:1.
- Viền input và focus so với nền input: >= 3:1.
- Kiểm tra nhánh token shadow Web/iOS/Android, kích thước control và export tương thích: thành công.
- Không còn giá trị hex/rgb hardcode trong `app/`, `src/screens/`, `src/components/`.
- Các số tương phản áp dụng cho cặp token màu đặc đã kiểm tra, không khẳng định toàn bộ UI đạt chuẩn khi có opacity hoặc nền khác. Chưa kiểm thử trực quan trên thiết bị thật.
