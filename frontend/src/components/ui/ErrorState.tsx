import { Ionicons } from '@expo/vector-icons';
import { COLORS, TOUCH_TARGETS } from '../../constants/theme';
import AppButton from './AppButton';
import StateLayout, { type StateLayoutProps } from './StateLayout';

export interface ErrorStateProps extends Omit<StateLayoutProps, 'visual' | 'action' | 'busy' | 'title'> {
  title?: string;
  onRetry: () => void;
  retryLabel?: string;
  retryAccessibilityLabel?: string;
  retrying?: boolean;
}

export default function ErrorState({ title = 'Chưa thể tải dữ liệu', onRetry, retryLabel = 'Thử lại', retryAccessibilityLabel, retrying = false, accessibilityRole = 'alert', ...props }: ErrorStateProps) {
  return <StateLayout {...props} title={title} accessibilityRole={accessibilityRole}
    visual={<Ionicons name="alert-circle-outline" size={TOUCH_TARGETS.comfortable} color={COLORS.dangerText} />}
    action={<AppButton title={retryLabel} accessibilityLabel={retryAccessibilityLabel} onPress={onRetry} loading={retrying} loadingLabel="Đang thử lại..." />} />;
}
