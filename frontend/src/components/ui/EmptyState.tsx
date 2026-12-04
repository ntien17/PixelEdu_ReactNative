import { Ionicons } from '@expo/vector-icons';
import { COLORS, TOUCH_TARGETS } from '../../constants/theme';
import AppButton from './AppButton';
import StateLayout, { type StateLayoutProps } from './StateLayout';

export interface EmptyStateProps extends Omit<StateLayoutProps, 'visual' | 'action' | 'busy' | 'title'> {
  title?: string;
  actionLabel?: string;
  actionAccessibilityLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ title = 'Chưa có dữ liệu', actionLabel = 'Tải lại', actionAccessibilityLabel, onAction, ...props }: EmptyStateProps) {
  return <StateLayout {...props} title={title}
    visual={<Ionicons name="book-outline" size={TOUCH_TARGETS.comfortable} color={COLORS.secondaryText} />}
    action={onAction ? <AppButton title={actionLabel} accessibilityLabel={actionAccessibilityLabel} onPress={onAction} /> : undefined} />;
}
