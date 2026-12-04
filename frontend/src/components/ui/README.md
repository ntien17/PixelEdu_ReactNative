# PixelEdu UI

Import component và props từ `@/src/components/ui` hoặc trực tiếp từ file tương ứng. Tất cả dùng token trong `src/constants/theme.ts`, React Native primitives và thư viện đã có; không thêm dependency, CSS riêng cho Web, API call hoặc route.

| Component | Props chính | Hành vi |
| --- | --- | --- |
| `AppButton` | `title`, `onPress`, `variant`, `disabled`, `loading`, `loadingLabel`, `icon`, `fullWidth` | Variant `primary`, `secondary`, `outline`. Disabled/loading chặn thao tác; hiển thị busy cho trợ năng; có focus/pressed feedback. |
| `AppCard` | `children`, `variant`, `onPress?`, `disabled` | Variant `elevated`, `outlined`, `soft`. Card thường là View; có onPress thì là button. Không lồng button khác vào card có onPress. |
| `AppHeader` | `title`, `subtitle?`, `onBack?`, `right?` | Title có role header; chỉ hiển thị nút quay lại khi truyền callback. Không phụ thuộc Expo Router. |
| `ProgressBar` | `value`, `label?`, `showPercentage`, `variant` | Variant `primary`, `secondary`, `success`. Clamp 0–100; NaN → 0, -Infinity → 0, +Infinity → 100. Giá trị trợ năng khớp thanh tiến độ. |
| `LoadingState` | `title?`, `description?` | Spinner và trạng thái busy; mặc định “Đang tải...”. |
| `EmptyState` | `title?`, `description?`, `onAction?`, `actionLabel?` | Chỉ có nút hành động khi truyền onAction. |
| `ErrorState` | `title?`, `description?`, `onRetry`, `retryLabel?`, `retrying?` | Nội dung có role alert; nút thử lại độc lập trong cây accessibility. retrying chặn bấm lại. |
| `ResponsiveScreen` | `children`, `scroll`, `maxWidth`, `edges`, `contentContainerStyle` | Safe area; tự cuộn mặc định; căn giữa, maxWidth mặc định 960. Padding 16 dưới 600, 24 từ 600, 32 từ 1024. |

Mọi component nhận `accessibilityLabel`, `accessibilityRole` và `style`. `AppButton` còn nhận các PressableProps như `accessibilityHint`, `testID`, `onLongPress`. Header nhận `backAccessibilityLabel`; các state nhận label riêng cho action/retry. Style override là tùy chọn; giữ vùng chạm tối thiểu khi tùy biến.

## Ví dụ sử dụng

```tsx
import { router } from 'expo-router';
import { AppButton, AppCard, AppHeader, ProgressBar, ResponsiveScreen } from '@/src/components/ui';

// completedPercent và onContinue do màn hình cung cấp từ nghiệp vụ hiện có.
function LessonOverview({ completedPercent, onContinue }: {
  completedPercent: number;
  onContinue: () => void;
}) {
  return (
    <ResponsiveScreen>
      <AppHeader title="Bài học" onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace('/(tabs)/lessons');
      }} />
      <AppCard variant="outlined">
        <ProgressBar value={completedPercent} label="Tiến độ của bé" />
      </AppCard>
      <AppButton title="Học tiếp" onPress={onContinue} fullWidth />
    </ResponsiveScreen>
  );
}
```

## Lưu ý tích hợp

- `ResponsiveScreen` cần `SafeAreaProvider` phía trên (Expo Router đã cung cấp). Ở app/test độc lập, bọc bằng SafeAreaProvider. Dùng edges phù hợp nếu navigator đã xử lý phần đáy.
- Khi chứa FlatList/SectionList, truyền `scroll={false}` để tránh lồng hai vùng cuộn. Có thể đặt `contentContainerStyle={{ padding: 0 }}` và tự padding nội dung list.
- Header không tự cộng safe area; đặt trong ResponsiveScreen hoặc một container đã xử lý insets.
- Chữ được xuống dòng và giữ font scaling mặc định; nút dùng minHeight 48, không khóa chiều cao. Nút back chỉ có icon cần accessibilityLabel (AppHeader đã đặt mặc định).
- Component chỉ hiển thị và gọi callback. Màn hình chịu trách nhiệm request, lưu dữ liệu và xử lý lỗi trong callback async. Truyền `loading`/`retrying` từ state của màn hình.
- Không thay thế component/màn hình cũ trong bước tạo bộ UI này.

## Kiểm tra

- `npx tsc --noEmit`: thành công.
- Bundle Android trực tiếp từ `src/components/ui/index.ts`: thành công (628 module, 19 asset), dùng icon và thư viện safe area thật.
- Kiểm tra React DOM server render trên React Native Web: variant và disabled/loading của button, card có/không onPress, header có/không nút back, loading/empty/error, giá trị trợ năng và các biên progress.
- Kiểm tra ResponsiveScreen với safe area ở 320/768/1440, cả scroll bật/tắt.
- Kiểm tra handler: button thường chuyển onPress; disabled/loading loại onPress và đặt disabled.
- Smoke test Web dùng placeholder cho icon font; không thay thế kiểm tra font/icon trên thiết bị. Script kiểm tra tạm ở `.expo/check-ui.cjs`; không thêm thư viện test.
- Chưa kiểm thử tương tác trực tiếp bằng VoiceOver/TalkBack hoặc trên thiết bị thật.
