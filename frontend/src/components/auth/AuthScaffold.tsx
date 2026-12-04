import type { PropsWithChildren } from 'react';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { AppButton, AppCard, ResponsiveScreen } from '../ui';
import { BORDER_RADIUS, COLORS, CONTROL_STYLES, SPACING, TYPOGRAPHY } from '../../constants/theme';

type Props = PropsWithChildren<{
  mode: 'login' | 'register';
  title: string;
  description: string;
  loading?: boolean;
}>;

export default function AuthScaffold({ mode, title, description, loading = false, children }: Props) {
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}>
      <ResponsiveScreen maxWidth={560} contentContainerStyle={styles.content}>
        <View style={styles.brand}>
          <Image source={require('../../../assets/images/logo.jpg')} resizeMode="contain" style={styles.logo} accessibilityLabel="Logo PixelEdu" />
          <Text style={styles.name}>PixelEdu</Text>
          <Text style={styles.slogan}>Mỗi ngày một điều hay!</Text>
        </View>

        <View style={styles.illustration} accessible={false} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={styles.star}><Feather name="star" size={24} color={COLORS.warningText} /></View>
          <View style={styles.book}><Feather name="book-open" size={40} color={COLORS.secondaryText} /></View>
          <View style={styles.smile}><Feather name="smile" size={24} color={COLORS.infoText} /></View>
        </View>

        <AppCard style={styles.card}>
          <View accessibilityRole="tablist" style={styles.tabs}>
            {(['login', 'register'] as const).map(tab => {
              const label = tab === 'login' ? 'Đăng nhập' : 'Đăng ký';
              return mode === tab ? (
                <View key={tab} accessible accessibilityRole="tab" accessibilityState={{ selected: true }} aria-selected style={styles.selectedTab}>
                  <Text style={styles.selectedLabel}>{label}</Text>
                </View>
              ) : (
                <AppButton key={tab} title={label} variant="outline" style={styles.tab}
                  accessibilityRole="tab" accessibilityState={{ selected: false }} aria-selected={false}
                  disabled={loading} onPress={() => router.replace(tab === 'login' ? '/(auth)/login' : '/(auth)/register')} />
              );
            })}
          </View>
          <View style={styles.intro}>
            <Text accessibilityRole="header" style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
          </View>
          {children}
        </AppCard>
        <Text style={styles.footer}>Ba mẹ cùng bé bắt đầu hành trình khám phá nhé!</Text>
      </ResponsiveScreen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { justifyContent: 'center', gap: SPACING.lg },
  brand: { alignItems: 'center', gap: SPACING.xs },
  logo: { width: 104, height: 104, borderRadius: BORDER_RADIUS.xl, backgroundColor: COLORS.surface },
  name: { ...TYPOGRAPHY.display, color: COLORS.textBrand },
  slogan: { ...TYPOGRAPHY.label, color: COLORS.textSecondary, textAlign: 'center' },
  illustration: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.lg },
  book: { padding: SPACING.lg, borderRadius: BORDER_RADIUS.xl, backgroundColor: COLORS.secondaryLight, transform: [{ rotate: '-8deg' }] },
  star: { padding: SPACING.md, backgroundColor: COLORS.warningLight, borderRadius: BORDER_RADIUS.pill, transform: [{ rotate: '-12deg' }] },
  smile: { padding: SPACING.md, backgroundColor: COLORS.infoLight, borderRadius: BORDER_RADIUS.pill, transform: [{ rotate: '12deg' }] },
  card: { padding: SPACING.xl, gap: SPACING.lg, borderRadius: BORDER_RADIUS.xl },
  tabs: { flexDirection: 'row', gap: SPACING.sm },
  tab: { flex: 1, paddingHorizontal: SPACING.sm },
  selectedTab: { ...CONTROL_STYLES.button, flex: 1, backgroundColor: COLORS.primaryLight, borderRadius: BORDER_RADIUS.md, padding: SPACING.sm },
  selectedLabel: { ...TYPOGRAPHY.button, color: COLORS.textBrand, textAlign: 'center' },
  intro: { gap: SPACING.xs },
  title: { ...TYPOGRAPHY.heading, color: COLORS.textHeading },
  description: { ...TYPOGRAPHY.body, color: COLORS.textSecondary },
  footer: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary, textAlign: 'center' },
});
