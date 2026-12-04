const LEARNING_SECTIONS = [
  {
    id: "new_lesson",
    name: "Học bài mới",
    icon: "📖",
    badge: "MIỄN PHÍ",
  },
  {
    id: "basic_review",
    name: "Ôn tập cơ bản",
    icon: "🎯",
    badge: "CƠ BẢN",
  },
  {
    id: "advanced_review",
    name: "Ôn tập nâng cao",
    icon: "🚀",
    badge: "NÂNG CAO",
  },
  {
    id: "summer_review",
    name: "Ôn tập hè",
    icon: "☀️",
    badge: "ÔN TẬP HÈ",
  },
];

const VALID_SECTION_IDS = LEARNING_SECTIONS.map((s) => s.id);

const normalizeSectionId = (section) => {
  if (!section) return "new_lesson";
  const key = String(section).trim().toLowerCase();
  return VALID_SECTION_IDS.includes(key) ? key : "new_lesson";
};

const isValidSection = (section) => {
  if (!section) return true;
  return VALID_SECTION_IDS.includes(String(section).trim().toLowerCase());
};

const SUBJECTS = {
  math: {
    id: "math",
    name: "Toán",
    icon: "🔢",
    colorKey: "purple",
    description: "Số học, phép tính và tư duy logic",
  },
  vietnamese: {
    id: "vietnamese",
    name: "Tiếng Việt",
    icon: "📖",
    colorKey: "pink",
    description: "Đọc hiểu, chính tả, luyện từ và câu",
  },
  english: {
    id: "english",
    name: "Tiếng Anh",
    icon: "🌍",
    colorKey: "blue",
    description: "Từ vựng, mẫu câu và giao tiếp cơ bản",
  },
  science: {
    id: "science",
    name: "Khoa học",
    icon: "🔬",
    colorKey: "green",
    description: "Khám phá tự nhiên, con người và môi trường",
  },
  history: {
    id: "history",
    name: "Lịch sử",
    icon: "🏯",
    colorKey: "orange",
    description: "Tìm hiểu các sự kiện và nhân vật lịch sử",
  },
  geography: {
    id: "geography",
    name: "Địa lý",
    icon: "🗺️",
    colorKey: "red",
    description: "Khám phá vùng đất, khí hậu và bản đồ",
  },
};

const GRADES = [
  {
    id: "1",
    grade: "Lớp 1",
    label: "Lớp 1",
    icon: "🌱",
    colorKey: "blue",
    subjectIds: ["math", "vietnamese", "english"],
  },
  {
    id: "2",
    grade: "Lớp 2",
    label: "Lớp 2",
    icon: "🌿",
    colorKey: "green",
    subjectIds: ["math", "vietnamese", "english"],
  },
  {
    id: "3",
    grade: "Lớp 3",
    label: "Lớp 3",
    icon: "🍀",
    colorKey: "red",
    subjectIds: ["math", "vietnamese", "english", "science"],
  },
  {
    id: "4",
    grade: "Lớp 4",
    label: "Lớp 4",
    icon: "🌸",
    colorKey: "purple",
    subjectIds: [
      "math",
      "vietnamese",
      "english",
      "science",
      "history",
      "geography",
    ],
  },
  {
    id: "5",
    grade: "Lớp 5",
    label: "Lớp 5",
    icon: "⭐",
    colorKey: "orange",
    subjectIds: [
      "math",
      "vietnamese",
      "english",
      "science",
      "history",
      "geography",
    ],
  },
];

const VALID_GRADE_NAMES = GRADES.map((item) => item.grade);

const normalizeSubjectId = (subjectId) => {
  if (!subjectId) return "";
  return String(subjectId).trim().toLowerCase();
};

const getGradeConfig = (grade) => {
  return GRADES.find((item) => item.grade === grade) || null;
};

const isValidGrade = (grade) => {
  return VALID_GRADE_NAMES.includes(grade);
};

const isValidSubjectForGrade = (grade, subjectId) => {
  const gradeConfig = getGradeConfig(grade);
  if (!gradeConfig) return false;
  return gradeConfig.subjectIds.includes(normalizeSubjectId(subjectId));
};

const getSubjectsForGrade = (grade) => {
  const gradeConfig = getGradeConfig(grade);
  if (!gradeConfig) return [];
  return gradeConfig.subjectIds
    .map((id) => SUBJECTS[id])
    .filter(Boolean);
};

const buildCurriculumTree = (lessons = []) => {
  const counts = {};

  for (const lesson of lessons) {
    const grade = lesson.grade || "Lớp 1";
    const subjectId = normalizeSubjectId(lesson.subject_id || lesson.subjectId);
    if (!counts[grade]) counts[grade] = {};
    counts[grade][subjectId] = (counts[grade][subjectId] || 0) + 1;
  }

  return GRADES.map((gradeItem) => {
    const subjects = gradeItem.subjectIds.map((subjectId) => {
      const subject = SUBJECTS[subjectId];
      const lessonCount = counts[gradeItem.grade]?.[subjectId] || 0;
      return {
        ...subject,
        grade: gradeItem.grade,
        lessonCount,
      };
    });

    const totalLessons = subjects.reduce((sum, s) => sum + s.lessonCount, 0);

    return {
      id: gradeItem.id,
      grade: gradeItem.grade,
      label: gradeItem.label,
      icon: gradeItem.icon,
      colorKey: gradeItem.colorKey,
      subjectCount: subjects.length,
      totalLessons,
      subjects,
    };
  });
};

module.exports = {
  LEARNING_SECTIONS,
  VALID_SECTION_IDS,
  SUBJECTS,
  GRADES,
  VALID_GRADE_NAMES,
  normalizeSubjectId,
  normalizeSectionId,
  isValidSection,
  getGradeConfig,
  isValidGrade,
  isValidSubjectForGrade,
  getSubjectsForGrade,
  buildCurriculumTree,
};
