import {
  getSubjectsForGrade,
  type GradeName,
  type SubjectId,
} from './curriculum';
import type { AccentColorKey } from './theme';

export type GameModeId =
  | 'pixel_runner'
  | 'whack_a_mole'
  | 'match_words'
  | 'fill_blank'
  | 'drag_drop_cards'
  | 'quick_hands'
  | 'memory_flip'
  | 'guess_vocab'
  | 'quiz_battle'
  | 'mixed_challenge';

export interface GameDefinition {
  id: GameModeId;
  title: string;
  subtitle: string;
  icon: string;
  colorKey: AccentColorKey;
  badgeText: string;
  supportedSubjects: (SubjectId | 'all')[];
}

export interface MatchPair {
  id: string;
  left: string;
  right: string;
}

export interface FillBlankItem {
  id: string;
  prompt: string;
  answer: string;
  chips: string[];
  explanation: string;
}

export interface DragDropItem {
  id: string;
  prompt: string;
  slots: string[];
  correctOrder: string[];
  explanation: string;
}

export interface QuizArcadeItem {
  id: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface VocabGuessItem {
  id: string;
  clue: string;
  word: string;
  hint: string;
}

export const GAME_DEFINITIONS: GameDefinition[] = [
  {
    id: 'pixel_runner',
    title: 'Pixel Runner: Săn Đáp Án',
    subtitle: 'Chạy qua lại nhặt sao, năng lượng và bắt đáp án câu hỏi để nhận XP',
    icon: '🏃',
    colorKey: 'blue',
    badgeText: 'PHIÊU LƯU',
    supportedSubjects: ['all', 'math', 'vietnamese', 'english', 'science', 'history', 'geography'],
  },
  {
    id: 'whack_a_mole',
    title: 'Đập Chuột Tri Thức',
    subtitle: 'Đập chuột nhận XP, nạp năng lượng, né bom và đập đúng chuột đáp án',
    icon: '🔨',
    colorKey: 'orange',
    badgeText: 'ĐẬP CHUỘT',
    supportedSubjects: ['all', 'math', 'vietnamese', 'english', 'science', 'history', 'geography'],
  },
  {
    id: 'mixed_challenge',
    title: 'Đấu Trường Tổng Hợp',
    subtitle: 'Thử thách tổng hợp tất cả các môn trong lớp',
    icon: '🌟',
    colorKey: 'orange',
    badgeText: 'TỔNG HỢP',
    supportedSubjects: ['all'],
  },
  {
    id: 'match_words',
    title: 'Nối Từ Siêu Tốc',
    subtitle: 'Ghép đôi kiến thức bên trái và bên phải chính xác',
    icon: '🔗',
    colorKey: 'blue',
    badgeText: 'NỐI TỪ',
    supportedSubjects: ['math', 'vietnamese', 'english', 'science', 'history', 'geography'],
  },
  {
    id: 'fill_blank',
    title: 'Điền Từ Thông Minh',
    subtitle: 'Chọn hoặc điền từ còn thiếu vào chỗ trống',
    icon: '✍️',
    colorKey: 'green',
    badgeText: 'ĐIỀN TỪ',
    supportedSubjects: ['math', 'vietnamese', 'english', 'science', 'history', 'geography'],
  },
  {
    id: 'drag_drop_cards',
    title: 'Xếp Thẻ Đáp Án',
    subtitle: 'Chạm xếp các thẻ đáp án vào đúng vị trí',
    icon: '🧩',
    colorKey: 'purple',
    badgeText: 'THẺ ĐÁP ÁN',
    supportedSubjects: ['math', 'vietnamese', 'english', 'science', 'history', 'geography'],
  },
  {
    id: 'quick_hands',
    title: 'Nhanh Tay Nhanh Mắt',
    subtitle: 'Trả lời thật nhanh trong 30 giây để đạt combo',
    icon: '⚡',
    colorKey: 'red',
    badgeText: '30 GIÂY',
    supportedSubjects: ['math', 'vietnamese', 'english', 'science', 'history', 'geography'],
  },
  {
    id: 'memory_flip',
    title: 'Lật Thẻ Ghi Nhớ',
    subtitle: 'Lật thẻ tìm các cặp kiến thức giống nhau',
    icon: '🃏',
    colorKey: 'pink',
    badgeText: 'GHI NHỚ',
    supportedSubjects: ['math', 'vietnamese', 'english', 'science', 'history', 'geography'],
  },
  {
    id: 'guess_vocab',
    title: 'Đoán Từ Vựng',
    subtitle: 'Xem gợi ý và ghép chữ cái thành từ đúng',
    icon: '🔤',
    colorKey: 'blue',
    badgeText: 'TỪ VỰNG',
    supportedSubjects: ['english', 'vietnamese', 'science', 'history', 'geography'],
  },
  {
    id: 'quiz_battle',
    title: 'Quiz Thử Tài',
    subtitle: 'Chinh phục chuỗi câu hỏi trắc nghiệm có giải thích',
    icon: '🎯',
    colorKey: 'green',
    badgeText: 'QUIZ',
    supportedSubjects: ['math', 'vietnamese', 'english', 'science', 'history', 'geography'],
  },
];

export function getGamesForFilter(
  grade: GradeName,
  subjectFilter: SubjectId | 'all',
): GameDefinition[] {
  if (subjectFilter === 'all') {
    return GAME_DEFINITIONS;
  }
  return GAME_DEFINITIONS.filter(
    (g) => g.supportedSubjects.includes(subjectFilter),
  );
}

// ==================================================
// DỮ LIỆU TRÒ CHƠI THEO TỪNG LỚP & MÔN HỌC
// ==================================================

function shuffleList<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function randOffset(max: number): number {
  return Math.floor(Math.random() * max);
}

export function getMatchPairs(
  grade: GradeName,
  subject: SubjectId | 'all',
): MatchPair[] {
  const gradeNum = Number(grade.replace('Lớp ', ''));

  if (subject === 'math') {
    const base = gradeNum * 3 + randOffset(5);
    const pool: MatchPair[] = [
      { id: 'm1', left: `${base} + ${gradeNum + 2}`, right: `${base + gradeNum + 2}` },
      { id: 'm2', left: `${base + 12} - ${gradeNum + 1}`, right: `${base + 11 - gradeNum}` },
      { id: 'm3', left: `${gradeNum + 1} × 4`, right: `${(gradeNum + 1) * 4}` },
      { id: 'm4', left: `${(gradeNum + 2) * 3} : 3`, right: `${gradeNum + 2}` },
      { id: 'm5', left: `${base * 2} + 5`, right: `${base * 2 + 5}` },
      { id: 'm6', left: `1 giờ`, right: `60 phút` },
      { id: 'm7', left: `1 dm`, right: `10 cm` },
      { id: 'm8', left: `Hình tam giác`, right: `3 cạnh` },
      { id: 'm9', left: `Hình vuông`, right: `4 cạnh bằng nhau` },
      { id: 'm10', left: `${gradeNum * 5} + ${gradeNum * 5}`, right: `${gradeNum * 10}` },
    ];
    return shuffleList(pool).slice(0, 5);
  }

  if (subject === 'vietnamese') {
    const pool: MatchPair[] = gradeNum <= 2
      ? [
          { id: 'v1', left: 'Chăm chỉ', right: 'Từ chỉ đặc điểm' },
          { id: 'v2', left: 'Đọc sách', right: 'Từ chỉ hoạt động' },
          { id: 'v3', left: 'Quyển vở', right: 'Từ chỉ sự vật' },
          { id: 'v4', left: 'Dấu ?', right: 'Cuối câu hỏi' },
          { id: 'v5', left: 'i, e, ê', right: 'Đi sau k, gh, ngh' },
          { id: 'v6', left: 'Dấu !', right: 'Cuối câu cảm' },
          { id: 'v7', left: 'Xanh ngắt', right: 'Từ chỉ màu sắc' },
          { id: 'v8', left: 'Chạy bộ', right: 'Từ chỉ hoạt động' },
          { id: 'v9', left: 'Ông bà', right: 'Người thân gia đình' },
          { id: 'v10', left: 'Bầu trời', right: 'Viết đúng với tr' },
        ]
      : [
          { id: 'v1', left: 'Dũng cảm ↔ Can đảm', right: 'Từ đồng nghĩa' },
          { id: 'v2', left: 'Siêng năng ↔ Lười biếng', right: 'Từ trái nghĩa' },
          { id: 'v3', left: 'Tròn như quả bóng', right: 'So sánh' },
          { id: 'v4', left: 'Chị Ong Nâu', right: 'Nhân hóa' },
          { id: 'v5', left: 'Vì... nên...', right: 'Nguyên nhân – Kết quả' },
          { id: 'v6', left: 'Tuy... nhưng...', right: 'Tương phản' },
          { id: 'v7', left: 'Long lanh', right: 'Từ láy' },
          { id: 'v8', left: 'Quần áo', right: 'Từ ghép' },
          { id: 'v9', left: 'Chín (quả) ↔ Chín (điểm)', right: 'Từ đồng âm' },
          { id: 'v10', left: 'Chân bàn ↔ Chân người', right: 'Từ nhiều nghĩa' },
        ];
    return shuffleList(pool).slice(0, 5);
  }

  if (subject === 'english') {
    const pool: MatchPair[] = gradeNum <= 2
      ? [
          { id: 'e1', left: 'Apple', right: 'Quả táo' },
          { id: 'e2', left: 'Blue', right: 'Màu xanh dương' },
          { id: 'e3', left: 'Cat', right: 'Con mèo' },
          { id: 'e4', left: 'Book', right: 'Quyển sách' },
          { id: 'e5', left: 'Eight', right: 'Số tám' },
          { id: 'e6', left: 'Dog', right: 'Con chó' },
          { id: 'e7', left: 'Yellow', right: 'Màu vàng' },
          { id: 'e8', left: 'Pen', right: 'Cái bút' },
          { id: 'e9', left: 'Sun', right: 'Mặt Trời' },
          { id: 'e10', left: 'Teacher', right: 'Giáo viên' },
        ]
      : [
          { id: 'e1', left: 'Library', right: 'Thư viện' },
          { id: 'e2', left: 'Yesterday', right: 'Hôm qua' },
          { id: 'e3', left: 'Weather', right: 'Thời tiết' },
          { id: 'e4', left: 'Bicycle', right: 'Xe đạp' },
          { id: 'e5', left: 'Environment', right: 'Môi trường' },
          { id: 'e6', left: 'Breakfast', right: 'Bữa sáng' },
          { id: 'e7', left: 'Mountain', right: 'Ngọn núi' },
          { id: 'e8', left: 'Hospital', right: 'Bệnh viện' },
          { id: 'e9', left: 'Summer', right: 'Mùa hè' },
          { id: 'e10', left: 'Delicious', right: 'Ngon miệng' },
        ];
    return shuffleList(pool).slice(0, 5);
  }

  if (subject === 'science') {
    const pool: MatchPair[] = [
      { id: 's1', left: 'Phổi', right: 'Trao đổi khí (hô hấp)' },
      { id: 's2', left: 'Rễ cây', right: 'Hút nước và muối khoáng' },
      { id: 's3', left: 'Quang hợp', right: 'Cây xanh tạo chất hữu cơ' },
      { id: 's4', left: 'Nhựa khô', right: 'Vật liệu cách điện' },
      { id: 's5', left: 'Mặt Trời', right: 'Nguồn sáng tự nhiên' },
      { id: 's6', left: 'Tim', right: 'Co bóp đẩy máu tuần hoàn' },
      { id: 's7', left: 'Bay hơi', right: 'Lỏng chuyển sang hơi' },
      { id: 's8', left: 'Khí ni-tơ', right: 'Chiếm ~78% không khí' },
      { id: 's9', left: 'Chất bột đường', right: 'Cung cấp năng lượng chính' },
      { id: 's10', left: 'Gió & Mặt Trời', right: 'Năng lượng sạch tái tạo' },
    ];
    return shuffleList(pool).slice(0, 5);
  }

  if (subject === 'history') {
    const pool: MatchPair[] = [
      { id: 'h1', left: 'Năm 40', right: 'Khởi nghĩa Hai Bà Trưng' },
      { id: 'h2', left: 'Năm 938', right: 'Ngô Quyền thắng Bạch Đằng' },
      { id: 'h3', left: 'Năm 1010', right: 'Lý Thái Tổ dời đô Thăng Long' },
      { id: 'h4', left: 'Năm 1789', right: 'Quang Trung đại phá quân Thanh' },
      { id: 'h5', left: '30/4/1975', right: 'Giải phóng miền Nam' },
      { id: 'h6', left: 'Năm 968', right: 'Đinh Bộ Lĩnh thống nhất đất nước' },
      { id: 'h7', left: 'Năm 1911', right: 'Bác Hồ ra đi tìm đường cứu nước' },
      { id: 'h8', left: '2/9/1945', right: 'Đọc Tuyên ngôn Độc lập' },
      { id: 'h9', left: 'Năm 1954', right: 'Chiến thắng Điện Biên Phủ' },
      { id: 'h10', left: 'Nhà Trần', right: 'Hội nghị Diên Hồng' },
    ];
    return shuffleList(pool).slice(0, 5);
  }

  if (subject === 'geography') {
    const pool: MatchPair[] = [
      { id: 'g1', left: 'Phan-xi-păng', right: 'Đỉnh núi cao nhất Việt Nam' },
      { id: 'g2', left: 'Tây Nguyên', right: 'Vùng đất đỏ ba-zan trồng cà phê' },
      { id: 'g3', left: 'Đồng bằng Nam Bộ', right: 'Vựa lúa lớn nhất cả nước' },
      { id: 'g4', left: 'Hà Nội', right: 'Thủ đô Việt Nam' },
      { id: 'g5', left: 'Hoàng Sa, Trường Sa', right: 'Hai quần đảo xa bờ Việt Nam' },
      { id: 'g6', left: 'Đông Nam Á', right: 'Khu vực của Việt Nam' },
      { id: 'g7', left: 'Châu Á', right: 'Châu lục rộng và đông dân nhất' },
      { id: 'g8', left: 'Thái Bình Dương', right: 'Đại dương lớn nhất Trái Đất' },
      { id: 'g9', left: 'Sông Hồng', right: 'Bồi đắp Đồng bằng Bắc Bộ' },
      { id: 'g10', left: 'Gió mùa Đông Bắc', right: 'Gây mùa đông lạnh miền Bắc' },
    ];
    return shuffleList(pool).slice(0, 5);
  }

  // 'all' - Tổng hợp ngẫu nhiên từ các môn của lớp
  const subjects = getSubjectsForGrade(grade);
  const mixed: MatchPair[] = [];
  for (const s of subjects) {
    const subPairs = getMatchPairs(grade, s.id);
    for (const pair of subPairs.slice(0, 2)) {
      mixed.push({
        ...pair,
        id: `${s.id}-${pair.id}`,
      });
    }
  }
  return shuffleList(mixed).slice(0, 5);
}

export function getFillBlankItems(
  grade: GradeName,
  subject: SubjectId | 'all',
): FillBlankItem[] {
  const gradeNum = Number(grade.replace('Lớp ', ''));

  const bySubject: Record<SubjectId, FillBlankItem[]> = {
    math: [
      {
        id: 'fb-m1',
        prompt: `${gradeNum * 5} + ___ = ${gradeNum * 5 + 8}`,
        answer: '8',
        chips: ['6', '8', '9', '10'],
        explanation: `${gradeNum * 5 + 8} - ${gradeNum * 5} = 8.`,
      },
      {
        id: 'fb-m2',
        prompt: `Hình vuông có 4 cạnh bằng nhau, mỗi cạnh ${gradeNum + 2} cm thì chu vi là ___ cm.`,
        answer: `${(gradeNum + 2) * 4}`,
        chips: [`${(gradeNum + 2) * 2}`, `${(gradeNum + 2) * 4}`, `${(gradeNum + 2) * 3}`, `${gradeNum + 6}`],
        explanation: `Chu vi hình vuông = cạnh × 4 = ${gradeNum + 2} × 4 = ${(gradeNum + 2) * 4} cm.`,
      },
      {
        id: 'fb-m3',
        prompt: `1 giờ có ___ phút.`,
        answer: '60',
        chips: ['30', '45', '60', '100'],
        explanation: `1 giờ luôn bằng 60 phút.`,
      },
    ],
    vietnamese: [
      {
        id: 'fb-v1',
        prompt: `Chữ "gh" chỉ đứng trước các nguyên âm i, e, ___.`,
        answer: 'ê',
        chips: ['a', 'o', 'ê', 'u'],
        explanation: `Quy tắc chính tả: gh đứng trước i, e, ê.`,
      },
      {
        id: 'fb-v2',
        prompt: `Từ trái nghĩa với "dũng cảm" là ___.`,
        answer: 'nhút nhát',
        chips: ['can đảm', 'nhút nhát', 'mạnh mẽ', 'chăm chỉ'],
        explanation: `'Nhút nhát' mang nghĩa trái ngược với 'dũng cảm'.`,
      },
      {
        id: 'fb-v3',
        prompt: `Tên riêng địa danh Việt Nam phải ___ chữ cái đầu mỗi tiếng.`,
        answer: 'viết hoa',
        chips: ['viết thường', 'viết hoa', 'gạch chân', 'in nghiêng'],
        explanation: `Tên riêng địa danh luôn viết hoa chữ cái đầu mỗi tiếng (ví dụ: Hà Nội).`,
      },
    ],
    english: [
      {
        id: 'fb-e1',
        prompt: `She ___ a good student.`,
        answer: 'is',
        chips: ['am', 'is', 'are', 'be'],
        explanation: `Chủ ngữ 'She' đi với động từ to be 'is'.`,
      },
      {
        id: 'fb-e2',
        prompt: `There are ___ days in a week.`,
        answer: 'seven',
        chips: ['five', 'six', 'seven', 'ten'],
        explanation: `Một tuần có 7 ngày (seven days).`,
      },
      {
        id: 'fb-e3',
        prompt: `I go to ___ every morning to learn.`,
        answer: 'school',
        chips: ['school', 'zoo', 'bed', 'park'],
        explanation: `'School' nghĩa là trường học.`,
      },
    ],
    science: [
      {
        id: 'fb-s1',
        prompt: `Cây xanh hấp thụ khí các-bô-níc và thải ra khí ___ khi quang hợp.`,
        answer: 'ô-xi',
        chips: ['ni-tơ', 'ô-xi', 'hi-đrô', 'hơi nước'],
        explanation: `Nhờ quang hợp, cây xanh cung cấp khí ô-xi cho sự sống.`,
      },
      {
        id: 'fb-s2',
        prompt: `Nước chuyển từ thể lỏng sang thể hơi gọi là sự ___.`,
        answer: 'bay hơi',
        chips: ['đông đặc', 'bay hơi', 'ngưng tụ', 'nóng chảy'],
        explanation: `Nước lỏng gặp nhiệt độ cao sẽ bay hơi thành hơi nước.`,
      },
    ],
    history: [
      {
        id: 'fb-h1',
        prompt: `Ngô Quyền đánh thắng quân Nam Hán trên sông ___ năm 938.`,
        answer: 'Bạch Đằng',
        chips: ['Hồng', 'Bạch Đằng', 'Cửu Long', 'Hương'],
        explanation: `Chiến thắng Bạch Đằng năm 938 chấm dứt hơn 1000 năm Bắc thuộc.`,
      },
      {
        id: 'fb-h2',
        prompt: `Ngày 2/9/1945, Bác Hồ đọc bản ___ tại Quảng trường Ba Đình.`,
        answer: 'Tuyên ngôn Độc lập',
        chips: ['Chiếu dời đô', 'Tuyên ngôn Độc lập', 'Hịch tướng sĩ', 'Bình Ngô đại cáo'],
        explanation: `Bản Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hòa.`,
      },
    ],
    geography: [
      {
        id: 'fb-g1',
        prompt: `Đỉnh núi cao nhất Việt Nam là ___.`,
        answer: 'Phan-xi-păng',
        chips: ['Bà Đen', 'Phan-xi-păng', 'Ngọc Linh', 'Tản Viên'],
        explanation: `Đỉnh Phan-xi-păng cao 3.143m thuộc dãy Hoàng Liên Sơn.`,
      },
      {
        id: 'fb-g2',
        prompt: `Việt Nam nằm ở khu vực ___ của châu Á.`,
        answer: 'Đông Nam Á',
        chips: ['Đông Bắc Á', 'Đông Nam Á', 'Nam Á', 'Tây Á'],
        explanation: `Việt Nam thuộc bán đảo Đông Dương, khu vực Đông Nam Á.`,
      },
    ],
  };

  if (subject === 'all') {
    const subjects = getSubjectsForGrade(grade);
    const pool = subjects.flatMap((s) => bySubject[s.id]);
    return shuffleList(pool).slice(0, 6);
  }
  return shuffleList(bySubject[subject]).slice(0, 6);
}

export function getDragDropItems(
  grade: GradeName,
  subject: SubjectId | 'all',
): DragDropItem[] {
  const gradeNum = Number(grade.replace('Lớp ', ''));

  const bySubject: Record<SubjectId, DragDropItem[]> = {
    math: [
      {
        id: 'dd-m1',
        prompt: 'Xếp các số sau theo thứ tự TĂNG DẦN:',
        slots: [`${gradeNum * 10 + 5}`, `${gradeNum * 10 + 1}`, `${gradeNum * 10 + 9}`, `${gradeNum * 10 + 3}`],
        correctOrder: [`${gradeNum * 10 + 1}`, `${gradeNum * 10 + 3}`, `${gradeNum * 10 + 5}`, `${gradeNum * 10 + 9}`],
        explanation: 'Thứ tự tăng dần là từ số bé nhất đến số lớn nhất.',
      },
      {
        id: 'dd-m2',
        prompt: 'Xếp các bước để tính chu vi hình chữ nhật:',
        slots: ['Nhân tổng với 2', 'Lấy dài cộng rộng', 'Ghi đáp số'],
        correctOrder: ['Lấy dài cộng rộng', 'Nhân tổng với 2', 'Ghi đáp số'],
        explanation: 'Công thức chu vi hình chữ nhật: P = (dài + rộng) × 2.',
      },
    ],
    vietnamese: [
      {
        id: 'dd-v1',
        prompt: 'Xếp các thẻ từ thành câu hoàn chỉnh:',
        slots: ['học bài', 'chăm chỉ', 'Em', 'mỗi ngày'],
        correctOrder: ['Em', 'chăm chỉ', 'học bài', 'mỗi ngày'],
        explanation: 'Câu hoàn chỉnh gồm Chủ ngữ ("Em") + Vị ngữ ("chăm chỉ học bài mỗi ngày").',
      },
      {
        id: 'dd-v2',
        prompt: 'Xếp các bước viết một đoạn văn ngắn:',
        slots: ['Viết câu kết', 'Tìm ý chính', 'Viết câu mở đoạn'],
        correctOrder: ['Tìm ý chính', 'Viết câu mở đoạn', 'Viết câu kết'],
        explanation: 'Ta cần tìm ý trước, sau đó viết câu mở đoạn rồi kết đoạn.',
      },
      {
        id: 'dd-v3',
        prompt: 'Xếp các thẻ từ thành câu tục ngữ đúng:',
        slots: ['thầy', 'Mày', 'tày', 'Không', 'đố', 'làm nên'],
        correctOrder: ['Không', 'thầy', 'đố', 'mày', 'làm nên'],
        explanation: 'Tục ngữ: "Không thầy đố mày làm nên".',
      },
    ],
    english: [
      {
        id: 'dd-e1',
        prompt: 'Xếp các thẻ từ thành câu tiếng Anh đúng:',
        slots: ['a', 'is', 'student', 'She'],
        correctOrder: ['She', 'is', 'a', 'student'],
        explanation: 'Cấu trúc câu đúng: Subject (She) + to be (is) + a student.',
      },
      {
        id: 'dd-e2',
        prompt: 'Xếp các ngày trong tuần theo đúng thứ tự:',
        slots: ['Wednesday', 'Monday', 'Tuesday'],
        correctOrder: ['Monday', 'Tuesday', 'Wednesday'],
        explanation: 'Thứ tự: Monday (Thứ 2) → Tuesday (Thứ 3) → Wednesday (Thứ 4).',
      },
    ],
    science: [
      {
        id: 'dd-s1',
        prompt: 'Xếp đúng thứ tự vòng tuần hoàn của nước:',
        slots: ['Mưa rơi xuống đất', 'Nước bay hơi', 'Ngưng tụ thành mây'],
        correctOrder: ['Nước bay hơi', 'Ngưng tụ thành mây', 'Mưa rơi xuống đất'],
        explanation: 'Nước bay hơi lên cao, ngưng tụ thành mây rồi tạo thành mưa rơi xuống.',
      },
      {
        id: 'dd-s2',
        prompt: 'Xếp đúng thứ tự chuỗi thức ăn tự nhiên:',
        slots: ['Cáo', 'Cỏ xanh', 'Thỏ'],
        correctOrder: ['Cỏ xanh', 'Thỏ', 'Cáo'],
        explanation: 'Cỏ xanh là thức ăn của Thỏ, Thỏ là thức ăn của Cáo.',
      },
      {
        id: 'dd-s3',
        prompt: 'Xếp quá trình phát triển của cây có hoa:',
        slots: ['Ra hoa kết quả', 'Hạt nảy mầm', 'Cây con lớn lên'],
        correctOrder: ['Hạt nảy mầm', 'Cây con lớn lên', 'Ra hoa kết quả'],
        explanation: 'Hạt nảy mầm → Cây con lớn lên → Ra hoa kết quả.',
      },
    ],
    history: [
      {
        id: 'dd-h1',
        prompt: 'Xếp các sự kiện lịch sử theo thứ tự thời gian:',
        slots: ['Ngô Quyền (938)', 'Hai Bà Trưng (40)', 'Lý Thái Tổ dời đô (1010)'],
        correctOrder: ['Hai Bà Trưng (40)', 'Ngô Quyền (938)', 'Lý Thái Tổ dời đô (1010)'],
        explanation: 'Năm 40 → Năm 938 → Năm 1010.',
      },
      {
        id: 'dd-h2',
        prompt: 'Xếp các mốc lịch sử cận đại theo thứ tự:',
        slots: ['Điện Biên Phủ (1954)', 'Tìm đường cứu nước (1911)', 'Quốc khánh (1945)'],
        correctOrder: ['Tìm đường cứu nước (1911)', 'Quốc khánh (1945)', 'Điện Biên Phủ (1954)'],
        explanation: '1911 → 1945 → 1954.',
      },
    ],
    geography: [
      {
        id: 'dd-g1',
        prompt: 'Xếp các vùng miền Việt Nam từ Bắc vào Nam:',
        slots: ['Nam Bộ', 'Bắc Bộ', 'Trung Bộ'],
        correctOrder: ['Bắc Bộ', 'Trung Bộ', 'Nam Bộ'],
        explanation: 'Theo bản đồ Việt Nam từ Bắc vào Nam: Bắc Bộ → Trung Bộ → Nam Bộ.',
      },
      {
        id: 'dd-g2',
        prompt: 'Xếp các thành phố từ Bắc vào Nam:',
        slots: ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng'],
        correctOrder: ['Hà Nội', 'Đà Nẵng', 'TP. Hồ Chí Minh'],
        explanation: 'Hà Nội (miền Bắc) → Đà Nẵng (miền Trung) → TP. Hồ Chí Minh (miền Nam).',
      },
    ],
  };

  if (subject === 'all') {
    const subjects = getSubjectsForGrade(grade);
    const pool = subjects.flatMap((s) => bySubject[s.id]);
    return shuffleList(pool).slice(0, 5);
  }
  return shuffleList(bySubject[subject]).slice(0, 5);
}

export function getQuizItems(
  grade: GradeName,
  subject: SubjectId | 'all',
): QuizArcadeItem[] {
  const gradeNum = Number(grade.replace('Lớp ', ''));

  const bySubject: Record<SubjectId, QuizArcadeItem[]> = {
    math: [
      {
        id: 'qz-m1',
        question: `Tính nhanh: ${gradeNum * 4} + ${gradeNum * 3} = ?`,
        options: [`${gradeNum * 7}`, `${gradeNum * 6}`, `${gradeNum * 8}`, `${gradeNum * 7 + 2}`],
        answer: `${gradeNum * 7}`,
        explanation: `${gradeNum * 4} + ${gradeNum * 3} = ${gradeNum * 7}.`,
      },
      {
        id: 'qz-m2',
        question: `Một tuần lễ có bao nhiêu ngày?`,
        options: ['5 ngày', '6 ngày', '7 ngày', '8 ngày'],
        answer: '7 ngày',
        explanation: 'Một tuần lễ có 7 ngày từ Thứ Hai đến Chủ Nhật.',
      },
      {
        id: 'qz-m3',
        question: `Số liền sau của ${gradeNum * 10 + 9} là số nào?`,
        options: [`${gradeNum * 10 + 8}`, `${gradeNum * 10 + 10}`, `${gradeNum * 10 + 11}`, `${gradeNum * 10}`],
        answer: `${gradeNum * 10 + 10}`,
        explanation: `Số liền sau hơn số đã cho 1 đơn vị: ${gradeNum * 10 + 9} + 1 = ${gradeNum * 10 + 10}.`,
      },
      {
        id: 'qz-m4',
        question: `Hình tam giác có bao nhiêu cạnh?`,
        options: ['2 cạnh', '3 cạnh', '4 cạnh', '5 cạnh'],
        answer: '3 cạnh',
        explanation: 'Hình tam giác luôn có 3 cạnh và 3 góc.',
      },
      {
        id: 'qz-m5',
        question: `1 giờ có bao nhiêu phút?`,
        options: ['30 phút', '45 phút', '60 phút', '100 phút'],
        answer: '60 phút',
        explanation: '1 giờ = 60 phút.',
      },
      {
        id: 'qz-m6',
        question: `Tính: ${gradeNum * 6 + 15} - ${gradeNum * 2 + 5} = ?`,
        options: [`${gradeNum * 4 + 10}`, `${gradeNum * 4 + 8}`, `${gradeNum * 4 + 12}`, `${gradeNum * 4 + 5}`],
        answer: `${gradeNum * 4 + 10}`,
        explanation: `${gradeNum * 6 + 15} - ${gradeNum * 2 + 5} = ${gradeNum * 4 + 10}.`,
      },
    ],
    vietnamese: [
      {
        id: 'qz-v1',
        question: 'Tiếng Việt có bao nhiêu thanh điệu?',
        options: ['4 thanh', '5 thanh', '6 thanh', '7 thanh'],
        answer: '6 thanh',
        explanation: '6 thanh gồm: ngang, huyền, sắc, hỏi, ngã, nặng.',
      },
      {
        id: 'qz-v2',
        question: 'Từ nào chỉ hoạt động?',
        options: ['Cái bàn', 'Chạy bộ', 'Xinh đẹp', 'Màu đỏ'],
        answer: 'Chạy bộ',
        explanation: 'Chạy bộ là động từ chỉ hoạt động.',
      },
      {
        id: 'qz-v3',
        question: 'Trong câu "Mặt trời như quả cầu lửa", tác giả dùng biện pháp nào?',
        options: ['So sánh', 'Nhân hóa', 'Điệp ngữ', 'Nói quá'],
        answer: 'So sánh',
        explanation: 'Có từ so sánh "như" kết nối hai sự vật.',
      },
      {
        id: 'qz-v4',
        question: 'Từ đồng nghĩa với "siêng năng" là gì?',
        options: ['Chăm chỉ', 'Lười biếng', 'Vội vàng', 'Chậm chạp'],
        answer: 'Chăm chỉ',
        explanation: 'Siêng năng và chăm chỉ có nghĩa giống nhau.',
      },
      {
        id: 'qz-v5',
        question: 'Cuối câu hỏi ta dùng dấu câu nào?',
        options: ['Dấu chấm hỏi (?)', 'Dấu chấm (.)', 'Dấu phẩy (,)', 'Dấu chấm than (!)'],
        answer: 'Dấu chấm hỏi (?)',
        explanation: 'Câu hỏi kết thúc bằng dấu chấm hỏi (?).',
      },
    ],
    english: [
      {
        id: 'qz-e1',
        question: 'What is "Con chó" in English?',
        options: ['Cat', 'Dog', 'Bird', 'Fish'],
        answer: 'Dog',
        explanation: '"Dog" là con chó; "Cat" là con mèo.',
      },
      {
        id: 'qz-e2',
        question: 'Choose the correct word: "They ___ happy."',
        options: ['is', 'am', 'are', 'be'],
        answer: 'are',
        explanation: 'Chủ ngữ số nhiều "They" đi với "are".',
      },
      {
        id: 'qz-e3',
        question: 'What color is a ripe banana?',
        options: ['Yellow', 'Blue', 'Black', 'Purple'],
        answer: 'Yellow',
        explanation: 'Quả chuối chín có màu vàng ("Yellow").',
      },
      {
        id: 'qz-e4',
        question: 'Which day comes after Monday?',
        options: ['Tuesday', 'Sunday', 'Friday', 'Saturday'],
        answer: 'Tuesday',
        explanation: 'Sau Thứ Hai (Monday) là Thứ Ba (Tuesday).',
      },
      {
        id: 'qz-e5',
        question: 'What is the opposite of "Big"?',
        options: ['Small', 'Tall', 'Long', 'Fast'],
        answer: 'Small',
        explanation: '"Big" (to) trái nghĩa với "Small" (nhỏ).',
      },
    ],
    science: [
      {
        id: 'qz-s1',
        question: 'Bộ phận nào giúp cây hút nước từ đất?',
        options: ['Rễ cây', 'Lá cây', 'Hoa', 'Quả'],
        answer: 'Rễ cây',
        explanation: 'Rễ cây hút nước và muối khoáng từ đất.',
      },
      {
        id: 'qz-s2',
        question: 'Âm thanh KHÔNG truyền được qua môi trường nào?',
        options: ['Chất rắn', 'Chất lỏng', 'Chất khí', 'Chân không'],
        answer: 'Chân không',
        explanation: 'Âm thanh cần môi trường vật chất để truyền đi, không truyền qua chân không.',
      },
      {
        id: 'qz-s3',
        question: 'Khí nào chiếm tỉ lệ nhiều nhất trong không khí?',
        options: ['Khí ni-tơ', 'Khí ô-xi', 'Khí các-bô-níc', 'Hơi nước'],
        answer: 'Khí ni-tơ',
        explanation: 'Không khí gồm khoảng 78% khí ni-tơ và 21% khí ô-xi.',
      },
      {
        id: 'qz-s4',
        question: 'Vật liệu nào cách điện an toàn?',
        options: ['Nhựa khô', 'Đồng', 'Sắt', 'Nhôm'],
        answer: 'Nhựa khô',
        explanation: 'Nhựa khô không dẫn điện nên dùng làm vỏ bọc dây điện.',
      },
    ],
    history: [
      {
        id: 'qz-h1',
        question: 'Ai dời đô từ Hoa Lư về Thăng Long năm 1010?',
        options: ['Lý Thái Tổ', 'Ngô Quyền', 'Đinh Bộ Lĩnh', 'Lê Lợi'],
        answer: 'Lý Thái Tổ',
        explanation: 'Vua Lý Thái Tổ ban Chiếu dời đô năm 1010.',
      },
      {
        id: 'qz-h2',
        question: 'Chiến thắng Điện Biên Phủ diễn ra vào năm nào?',
        options: ['1945', '1954', '1968', '1975'],
        answer: '1954',
        explanation: 'Ngày 7/5/1954, quân dân ta giành toàn thắng tại Điện Biên Phủ.',
      },
      {
        id: 'qz-h3',
        question: 'Ai là người chỉ huy trận Bạch Đằng năm 938?',
        options: ['Ngô Quyền', 'Đinh Bộ Lĩnh', 'Lê Lợi', 'Quang Trung'],
        answer: 'Ngô Quyền',
        explanation: 'Ngô Quyền đánh thắng quân Nam Hán trên sông Bạch Đằng năm 938.',
      },
    ],
    geography: [
      {
        id: 'qz-g1',
        question: 'Thủ đô của Việt Nam là thành phố nào?',
        options: ['Hà Nội', 'Đà Nẵng', 'TP. Hồ Chí Minh', 'Huế'],
        answer: 'Hà Nội',
        explanation: 'Hà Nội là thủ đô của Việt Nam.',
      },
      {
        id: 'qz-g2',
        question: 'Đại dương nào lớn nhất thế giới?',
        options: ['Thái Bình Dương', 'Đại Tây Dương', 'Ấn Độ Dương', 'Bắc Băng Dương'],
        answer: 'Thái Bình Dương',
        explanation: 'Thái Bình Dương là đại dương có diện tích lớn nhất Trái Đất.',
      },
      {
        id: 'qz-g3',
        question: 'Đỉnh núi nào cao nhất Việt Nam?',
        options: ['Phan-xi-păng', 'Ngọc Linh', 'Bà Đen', 'Lang Biang'],
        answer: 'Phan-xi-păng',
        explanation: 'Đỉnh Phan-xi-păng cao 3.143m thuộc dãy Hoàng Liên Sơn.',
      },
    ],
  };

  if (subject === 'all') {
    const subjects = getSubjectsForGrade(grade);
    const pool = subjects.flatMap((s) => bySubject[s.id]);
    return shuffleList(pool).slice(0, 8);
  }
  return shuffleList(bySubject[subject]);
}

export function getVocabGuessItems(
  grade: GradeName,
  subject: SubjectId | 'all',
): VocabGuessItem[] {
  const englishItems: VocabGuessItem[] = [
    { id: 'vg-e1', clue: '🍎 Quả táo (Tiếng Anh, 5 chữ cái)', word: 'APPLE', hint: 'Bắt đầu bằng chữ A' },
    { id: 'vg-e2', clue: '🐱 Con mèo (Tiếng Anh, 3 chữ cái)', word: 'CAT', hint: 'Bắt đầu bằng chữ C' },
    { id: 'vg-e3', clue: '📘 Quyển sách (Tiếng Anh, 4 chữ cái)', word: 'BOOK', hint: 'Bắt đầu bằng chữ B' },
    { id: 'vg-e4', clue: '☀️ Mặt Trời (Tiếng Anh, 3 chữ cái)', word: 'SUN', hint: 'Bắt đầu bằng chữ S' },
    { id: 'vg-e5', clue: '🏫 Trường học (Tiếng Anh, 6 chữ cái)', word: 'SCHOOL', hint: 'Bắt đầu bằng chữ S' },
    { id: 'vg-e6', clue: '🐶 Con chó (Tiếng Anh, 3 chữ cái)', word: 'DOG', hint: 'Bắt đầu bằng chữ D' },
    { id: 'vg-e7', clue: '🌊 Nước (Tiếng Anh, 5 chữ cái)', word: 'WATER', hint: 'Bắt đầu bằng chữ W' },
    { id: 'vg-e8', clue: '🌳 Cái cây (Tiếng Anh, 4 chữ cái)', word: 'TREE', hint: 'Bắt đầu bằng chữ T' },
    { id: 'vg-e9', clue: '🐟 Con cá (Tiếng Anh, 4 chữ cái)', word: 'FISH', hint: 'Bắt đầu bằng chữ F' },
    { id: 'vg-e10', clue: '⭐ Ngôi sao (Tiếng Anh, 4 chữ cái)', word: 'STAR', hint: 'Bắt đầu bằng chữ S' },
    { id: 'vg-e11', clue: '🐦 Con chim (Tiếng Anh, 4 chữ cái)', word: 'BIRD', hint: 'Bắt đầu bằng chữ B' },
    { id: 'vg-e12', clue: '🏠 Ngôi nhà (Tiếng Anh, 5 chữ cái)', word: 'HOUSE', hint: 'Bắt đầu bằng chữ H' },
  ];

  const vietItems: VocabGuessItem[] = [
    { id: 'vg-v1', clue: 'Đức tính tốt: Kiên trì, chịu khó học tập', word: 'CHAMCHI', hint: '2 tiếng: CHĂM CHỈ (viết liền không dấu)' },
    { id: 'vg-v2', clue: 'Thủ đô của nước Việt Nam', word: 'HANOI', hint: 'HÀ NỘI (viết liền không dấu)' },
    { id: 'vg-v3', clue: 'Ngôi sao chiếu sáng vào ban ngày', word: 'MATTROI', hint: 'MẶT TRỜI (viết liền không dấu)' },
    { id: 'vg-v4', clue: 'Bộ phận của cây hút nước từ đất', word: 'RECAY', hint: 'RỄ CÂY (viết liền không dấu)' },
    { id: 'vg-v5', clue: 'Nơi các bạn nhỏ đến học mỗi ngày', word: 'TRUONGHOC', hint: 'TRƯỜNG HỌC (viết liền không dấu)' },
    { id: 'vg-v6', clue: 'Đức tính không sợ khó khăn, nguy hiểm', word: 'DUNGCAM', hint: 'DŨNG CẢM (viết liền không dấu)' },
    { id: 'vg-v7', clue: 'Loại quả màu đỏ, có nhiều hạt nhỏ bên ngoài', word: 'DAUTAY', hint: 'DÂU TÂY (viết liền không dấu)' },
    { id: 'vg-v8', clue: 'Mùa nóng nhất trong năm, học sinh được nghỉ học', word: 'MUAHE', hint: 'MÙA HÈ (viết liền không dấu)' },
  ];

  if (subject === 'english') return shuffleList(englishItems).slice(0, 5);
  if (subject === 'all') return shuffleList([...englishItems, ...vietItems]).slice(0, 5);
  return shuffleList(vietItems).slice(0, 5);
}
