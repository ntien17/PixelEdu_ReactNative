import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { COLORS, SPACING } from '../../constants/theme';

export interface ResponsiveScreenProps extends PropsWithChildren<Pick<ViewProps, 'accessibilityLabel' | 'accessibilityRole' | 'testID'>> {
  /** Disable scrolling when the child owns scrolling, e.g. FlatList. */
  scroll?: boolean;
  maxWidth?: number;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export default function ResponsiveScreen({ children, scroll = true, maxWidth = 960, edges = ['top', 'bottom', 'left', 'right'], style, contentContainerStyle, ...props }: ResponsiveScreenProps) {
  const { width } = useWindowDimensions();
  const padding = width >= 1024 ? SPACING.xxxl : width >= 600 ? SPACING.xxl : SPACING.lg;
  const contentStyle: StyleProp<ViewStyle> = [
    styles.content, { maxWidth: Number.isFinite(maxWidth) && maxWidth > 0 ? maxWidth : 960, padding },
    contentContainerStyle,
  ];
  return (
    <SafeAreaView {...props} edges={edges} style={[styles.screen, style]}>
      {scroll ? (
        <ScrollView style={styles.flex} contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={contentStyle}>{children}</View>
        </ScrollView>
      ) : <View style={[contentStyle, styles.flex]}>{children}</View>}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  content: { width: '100%', alignSelf: 'center', flexGrow: 1, gap: SPACING.lg },
});
