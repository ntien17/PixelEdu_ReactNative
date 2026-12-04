import { ActivityIndicator } from 'react-native';
import { COLORS } from '../../constants/theme';
import StateLayout, { type StateLayoutProps } from './StateLayout';

export interface LoadingStateProps extends Omit<StateLayoutProps, 'visual' | 'action' | 'busy' | 'title'> {
  title?: string;
}

export default function LoadingState({ title = 'Đang tải...', accessibilityRole = 'progressbar', ...props }: LoadingStateProps) {
  return <StateLayout {...props} title={title} accessibilityRole={accessibilityRole} busy
    visual={<ActivityIndicator size="large" color={COLORS.textBrand} accessible={false} />} />;
}
