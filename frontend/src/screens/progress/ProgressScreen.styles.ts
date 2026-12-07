import { StyleSheet } from 'react-native';

import { COLORS, TOUCH_TARGETS } from '../../constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },

  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: COLORS.textSecondary,
  },

  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backText: {
    fontSize: 36,
    color: COLORS.textBrand,
    lineHeight: 40,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },

  headerSpace: {
    width: 40,
  },

  content: {
    padding: 16,
    paddingBottom: 40,
    width: '100%',
    maxWidth: 1080,
    alignSelf: 'center',
  },

  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    marginBottom: 16,
  },

  heroEmoji: {
    fontSize: 42,
    marginRight: 14,
  },

  heroInfo: {
    flex: 1,
  },

  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },

  heroSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  statCard: {
    width: '48%',
    padding: 16,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  statEmoji: {
    fontSize: 25,
    marginBottom: 5,
  },

  statValue: {
    fontSize: 25,
    fontWeight: '800',
    color: COLORS.textBrand,
  },

  statLabel: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  progressCard: {
    padding: 18,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },

  percent: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textBrand,
  },

  progressTrack: {
    height: 12,
    borderRadius: 10,
    backgroundColor: COLORS.progressTrack,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: 10,
    backgroundColor: COLORS.primary,
  },

  progressDescription: {
    marginTop: 9,
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  lessonSection: {
    marginBottom: 20,
  },

  lessonCard: {
    marginTop: 12,
    padding: 15,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  lessonTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  lessonIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  lessonIconText: {
    fontSize: 18,
  },

  lessonInfo: {
    flex: 1,
  },

  lessonTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },

  lessonScore: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.textMuted,
  },

  resultBadge: {
    minWidth: 48,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  resultText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textBrand,
  },

  lessonProgressTrack: {
    height: 7,
    marginTop: 13,
    borderRadius: 10,
    backgroundColor: COLORS.progressTrack,
    overflow: 'hidden',
  },

  lessonProgressFill: {
    height: '100%',
    borderRadius: 10,
    backgroundColor: COLORS.primary,
  },

  lessonBottom: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  xpText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.warningText,
  },

  statusText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  completedAtText: {
    marginTop: 8,
    fontSize: 11,
    color: COLORS.textMuted,
  },

  emptyCard: {
    marginTop: 12,
    padding: 25,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  emptyEmoji: {
    fontSize: 42,
    marginBottom: 10,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },

  emptyText: {
    marginTop: 6,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },

  startButton: {
    minWidth: TOUCH_TARGETS.comfortable,
    minHeight: TOUCH_TARGETS.comfortable,
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
  },

  startButtonText: {
    color: COLORS.onPrimary,
    fontWeight: '800',
  },

  errorCard: {
    padding: 20,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },

  errorIcon: {
    fontSize: 38,
    marginBottom: 8,
  },

  errorTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.dangerText,
  },

  errorText: {
    marginTop: 8,
    textAlign: 'center',
    color: COLORS.textSecondary,
    lineHeight: 20,
  },

  retryButton: {
    minWidth: TOUCH_TARGETS.comfortable,
    minHeight: TOUCH_TARGETS.comfortable,
    marginTop: 15,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },

  retryText: {
    color: COLORS.onPrimary,
    fontWeight: '700',
  },

  attemptCard: {
    marginTop: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  attemptTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  attemptTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },

  attemptStars: {
    fontSize: 14,
  },

  attemptMetaRow: {
    marginTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  attemptMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});

