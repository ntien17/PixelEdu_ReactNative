import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BORDER_RADIUS, BORDERS, COLORS, SPACING, TOUCH_TARGETS, TYPOGRAPHY } from '../constants/theme';

const TAB_ITEMS = [
  { name: 'home', title: 'Trang chủ', icon: 'home' },
  { name: 'lessons', title: 'Bài học', icon: 'book-open' },
  { name: 'games', title: 'Trò chơi', icon: 'play-circle' },
  { name: 'progress', title: 'Tiến độ', icon: 'bar-chart-2' },
  { name: 'profile', title: 'Cá nhân', icon: 'user' },
] as const;

export default function AppTabs() {
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const bottomPadding = Math.max(insets.bottom, SPACING.sm);
  const itemHeight = Math.max(TOUCH_TARGETS.large, 24 + TYPOGRAPHY.caption.lineHeight * fontScale + SPACING.md);

  return (
    <Tabs backBehavior="history" screenOptions={{
      headerShown: false,
      tabBarPosition: 'bottom',
      tabBarLabelPosition: 'below-icon',
      tabBarShowLabel: true,
      tabBarHideOnKeyboard: true,
      tabBarActiveTintColor: COLORS.onPrimary,
      tabBarActiveBackgroundColor: COLORS.primary,
      tabBarInactiveTintColor: COLORS.textSecondary,
      tabBarInactiveBackgroundColor: COLORS.transparent,
      tabBarStyle: {
        backgroundColor: COLORS.surface,
        borderTopColor: COLORS.border,
        borderTopWidth: BORDERS.thin,
        height: itemHeight + SPACING.sm + bottomPadding,
        paddingTop: SPACING.sm,
        paddingBottom: bottomPadding,
        paddingHorizontal: SPACING.xs,
      },
      tabBarLabelStyle: { ...TYPOGRAPHY.caption, fontWeight: TYPOGRAPHY.label.fontWeight },
      tabBarItemStyle: {
        minHeight: itemHeight,
        minWidth: TOUCH_TARGETS.comfortable,
        borderRadius: BORDER_RADIUS.md,
        marginHorizontal: SPACING.xxs,
      },
    }}>
      {TAB_ITEMS.map(tab => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{
          title: tab.title,
          tabBarAccessibilityLabel: tab.title,
          tabBarButtonTestID: `tab-${tab.name}`,
          tabBarIcon: ({ color }) => <Feather name={tab.icon} color={typeof color === 'string' ? color : undefined} size={24} />,
        }} />
      ))}
    </Tabs>
  );
}
