import type { AccentColorKey } from './theme';

export type BadgeRarity = 'Phổ thông' | 'Hiếm' | 'Sử thi' | 'Huyền thoại';

export interface PixelBadgeConfig {
  id: string;
  title: string;
  icon: string;
  description: string;
  colorKey: AccentColorKey;
  rarity: BadgeRarity;
  minXP?: number;
  minCompleted?: number;
  minAccuracy?: number;
  requirementLabel: string;
}

export interface EvaluatedPixelBadge extends PixelBadgeConfig {
  unlocked: boolean;
}

export interface PixelBadgeSummary {
  allBadges: EvaluatedPixelBadge[];
  earnedBadges: EvaluatedPixelBadge[];
  lockedBadges: EvaluatedPixelBadge[];
  currentRank: PixelBadgeConfig;
  nextBadge: PixelBadgeConfig | null;
  xpToNext: number;
  progressToNextPercent: number;
}

export const PIXEL_BADGES: PixelBadgeConfig[] = [
  {
    id: 'pixel_starter',
    title: 'Tân Binh Pixel',
    icon: '🌱',
    description: 'Hoàn thành bài học đầu tiên trên PixelEdu',
    colorKey: 'green',
    rarity: 'Phổ thông',
    minCompleted: 1,
    requirementLabel: 'Hoàn thành 1 bài học',
  },
  {
    id: 'pixel_explorer',
    title: 'Nhà Thám Hiểm',
    icon: '🔭',
    description: 'Tích lũy 150 điểm kinh nghiệm XP',
    colorKey: 'blue',
    rarity: 'Phổ thông',
    minXP: 150,
    requirementLabel: 'Đạt 150 XP',
  },
  {
    id: 'pixel_scholar',
    title: 'Học Giả Nhí',
    icon: '📘',
    description: 'Tích lũy 300 điểm kinh nghiệm XP',
    colorKey: 'purple',
    rarity: 'Hiếm',
    minXP: 300,
    requirementLabel: 'Đạt 300 XP',
  },
  {
    id: 'pixel_knight',
    title: 'Hiệp Sĩ Tri Thức',
    icon: '🛡️',
    description: 'Tích lũy 600 điểm kinh nghiệm XP',
    colorKey: 'orange',
    rarity: 'Hiếm',
    minXP: 600,
    requirementLabel: 'Đạt 600 XP',
  },
  {
    id: 'pixel_sharpshooter',
    title: 'Thiện Xạ 90%',
    icon: '🎯',
    description: 'Đạt độ chính xác từ 90% trở lên (tối thiểu 3 bài)',
    colorKey: 'pink',
    rarity: 'Sử thi',
    minCompleted: 3,
    minAccuracy: 90,
    requirementLabel: 'Chính xác ≥ 90% (≥ 3 bài)',
  },
  {
    id: 'pixel_master',
    title: 'Bậc Thầy Pixel',
    icon: '🧙‍♂️',
    description: 'Tích lũy 1.000 điểm kinh nghiệm XP',
    colorKey: 'purple',
    rarity: 'Sử thi',
    minXP: 1000,
    requirementLabel: 'Đạt 1.000 XP',
  },
  {
    id: 'pixel_champion',
    title: 'Quán Quân Học Tập',
    icon: '🏆',
    description: 'Tích lũy 2.000 điểm kinh nghiệm XP',
    colorKey: 'red',
    rarity: 'Huyền thoại',
    minXP: 2000,
    requirementLabel: 'Đạt 2.000 XP',
  },
  {
    id: 'pixel_legend',
    title: 'Huyền Thoại Pixel',
    icon: '👑',
    description: 'Tích lũy 3.500 điểm kinh nghiệm XP',
    colorKey: 'orange',
    rarity: 'Huyền thoại',
    minXP: 3500,
    requirementLabel: 'Đạt 3.500 XP',
  },
];

const DEFAULT_RANK: PixelBadgeConfig = {
  id: 'pixel_newcomer',
  title: 'Mầm Non Pixel',
  icon: '✨',
  description: 'Bắt đầu hành trình chinh phục tri thức',
  colorKey: 'blue',
  rarity: 'Phổ thông',
  minXP: 0,
  requirementLabel: '0 XP',
};

export function evaluatePixelBadges(metrics: {
  totalXP: number;
  completedCount: number;
  accuracy: number;
}): PixelBadgeSummary {
  const { totalXP, completedCount, accuracy } = metrics;

  const allBadges: EvaluatedPixelBadge[] = PIXEL_BADGES.map((badge) => {
    const okXP = badge.minXP === undefined || totalXP >= badge.minXP;
    const okCompleted =
      badge.minCompleted === undefined || completedCount >= badge.minCompleted;
    const okAccuracy =
      badge.minAccuracy === undefined || accuracy >= badge.minAccuracy;
    return {
      ...badge,
      unlocked: okXP && okCompleted && okAccuracy,
    };
  });

  const earnedBadges = allBadges.filter((b) => b.unlocked);
  const lockedBadges = allBadges.filter((b) => !b.unlocked);

  // Rank dựa theo huy hiệu XP cao nhất đã đạt (hoặc Tân Binh / Mầm Non)
  const xpEarnedBadges = earnedBadges.filter((b) => b.minXP !== undefined);
  const currentRank =
    xpEarnedBadges.length > 0
      ? xpEarnedBadges[xpEarnedBadges.length - 1]
      : earnedBadges.length > 0
        ? earnedBadges[0]
        : DEFAULT_RANK;

  // Huy hiệu XP tiếp theo cần chinh phục
  const nextBadge =
    lockedBadges.find((b) => b.minXP !== undefined) || lockedBadges[0] || null;

  const targetXP = nextBadge?.minXP ?? totalXP;
  const prevXP = currentRank.minXP ?? 0;
  const xpToNext = nextBadge?.minXP ? Math.max(0, nextBadge.minXP - totalXP) : 0;

  let progressToNextPercent = 100;
  if (nextBadge?.minXP !== undefined && targetXP > prevXP) {
    progressToNextPercent = Math.min(
      100,
      Math.max(0, Math.round(((totalXP - prevXP) / (targetXP - prevXP)) * 100)),
    );
  } else if (nextBadge && nextBadge.minXP === undefined) {
    progressToNextPercent = completedCount > 0 ? 50 : 0;
  }

  return {
    allBadges,
    earnedBadges,
    lockedBadges,
    currentRank,
    nextBadge,
    xpToNext,
    progressToNextPercent,
  };
}
