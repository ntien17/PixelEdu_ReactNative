import { useCallback, useState } from 'react';
import { Text } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import ScreenState from '../../components/ScreenState';
import { getMyProgress, type UserProgress } from '../../services/progressService';
export default function LessonResultScreen() {
  const { id, progressId } = useLocalSearchParams<{ id: string; progressId?: string }>();
  const [result, setResult] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError(''); setResult(null);
    try {
      const data = await getMyProgress();
      const matches = data.filter(item => item.lessonId === id && item.completed && (!progressId || item.id === progressId));
      matches.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
      setResult(matches[0] || null);
    } catch (error) { setError(error instanceof Error ? error.message : 'Không thể tải kết quả.'); }
    finally { setLoading(false); }
  }, [id, progressId]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  if (loading) return <ScreenState title="Đang tải kết quả..." loading />;
  if (error) return <ScreenState title={error} onAction={() => void load()} />;
  if (!result) return <ScreenState title="Chưa có kết quả đã lưu cho bài học này" actionLabel="Về bài học" onAction={() => router.replace('/(tabs)/lessons')} />;
  const percentage = result.totalQuestions > 0 ? Math.round(result.correctAnswers / result.totalQuestions * 100) : 0;
  return <ScreenState title="Hoàn thành! 🎉" actionLabel="Về trang chủ" onAction={() => router.replace('/(tabs)/home')}>
    <Text>{result.lesson?.title}</Text>
    <Text style={{ fontSize: 40, fontWeight: '700' }}>{percentage}%</Text>
    <Text>Bạn trả lời đúng {result.correctAnswers}/{result.totalQuestions} câu</Text>
    <Text>⭐ +{result.xpEarned} XP</Text>
  </ScreenState>;
}
