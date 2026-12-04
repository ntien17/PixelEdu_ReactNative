import { StyleSheet } from 'react-native';

import {
  ACCENT_THEMES,
  BORDER_RADIUS,
  BORDERS,
  COLORS,
  SPACING,
  TOUCH_TARGETS,
  TYPOGRAPHY,
} from '../../constants/theme';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  innerContainer: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    gap: SPACING.md,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  pageTitle: {
    ...TYPOGRAPHY.heading,
    color: COLORS.textHeading,
  },
  noticeBanner: {
    borderRadius: BORDER_RADIUS.md,
    borderWidth: BORDERS.thin,
    padding: SPACING.md,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.borderDanger,
  },
  errorBannerText: {
    ...TYPOGRAPHY.label,
    color: COLORS.dangerText,
  },
  successBanner: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.borderSuccess,
  },
  successBannerText: {
    ...TYPOGRAPHY.label,
    color: COLORS.successText,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDERS.control,
    borderColor: ACCENT_THEMES.blue.border,
  },
  avatarEmoji: {
    fontSize: 30,
  },
  profileIdentity: {
    flex: 1,
  },
  studentName: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  studentRole: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  gradeBadge: {
    borderWidth: BORDERS.thin,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  gradeBadgeText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  infoList: {
    borderTopWidth: BORDERS.thin,
    borderTopColor: COLORS.border,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: BORDERS.thin,
    borderBottomColor: COLORS.progressTrack,
  },
  infoRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  infoLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
  },
  infoValue: {
    ...TYPOGRAPHY.label,
    color: COLORS.text,
    fontWeight: '700',
  },
  menuGroup: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
    marginBottom: SPACING.md,
  },
  settingsList: {
    gap: SPACING.sm,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    minHeight: TOUCH_TARGETS.large,
    gap: SPACING.md,
  },
  menuRowCompact: {
    backgroundColor: COLORS.surfaceMuted,
  },
  menuRowDanger: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.borderDanger,
  },
  staticRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  pressed: {
    opacity: 0.88,
  },
  rowIconBox: {
    width: TOUCH_TARGETS.minimum,
    height: TOUCH_TARGETS.minimum,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconText: {
    fontSize: 20,
  },
  rowContent: {
    flex: 1,
  },
  rowTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '700',
  },
  rowTitleDanger: {
    color: COLORS.dangerText,
  },
  rowSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  rowSubtitleDanger: {
    color: COLORS.dangerText,
  },
  chevron: {
    ...TYPOGRAPHY.title,
    color: COLORS.textSecondary,
  },
});

