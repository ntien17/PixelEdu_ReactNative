import { useCallback, useState } from 'react';
import { FlatList } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import LessonCard from '../../components/home/LessonCard';
import ScreenState from '../../components/ScreenState';
import { COLORS } from '../../constants/theme';
import { getLessons, type Lesson } from '../../services/lessonService';
export default function LessonsScreen() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setLessons(await getLessons()); }
    catch (error) { setError(error instanceof Error ? error.message : 'Không thể tải bài học.'); }
    finally { setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  if (loading) return <ScreenState title="Đang tải bài học..." loading />;
  if (error) return <ScreenState title={error} onAction={() => void load()} />;
  return <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: COLORS.background }}>
    <FlatList data={lessons} keyExtractor={item => item.id} contentContainerStyle={{ padding: 20, flexGrow: 1 }}
      refreshing={loading} onRefresh={() => void load()}
      ListEmptyComponent={<ScreenState title="Chưa có bài học" onAction={() => void load()} actionLabel="Tải lại" />}
      renderItem={({ item }) => <LessonCard lesson={item} onPress={lesson => router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } })} />} />
  </SafeAreaView>;
}
