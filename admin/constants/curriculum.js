const LEARNING_SECTIONS = [
  { id: "new_lesson", name: "Học bài mới", icon: "📖", badge: "MIỄN PHÍ" },
  { id: "basic_review", name: "Ôn tập cơ bản", icon: "🎯", badge: "CƠ BẢN" },
  { id: "advanced_review", name: "Ôn tập nâng cao", icon: "🚀", badge: "NÂNG CAO" },
  { id: "summer_review", name: "Ôn tập hè", icon: "☀️", badge: "ÔN TẬP HÈ" },
];

const SUBJECTS = {
  math: { id: "math", name: "Toán", icon: "🔢" },
  vietnamese: { id: "vietnamese", name: "Tiếng Việt", icon: "📖" },
  english: { id: "english", name: "Tiếng Anh", icon: "🌍" },
  science: { id: "science", name: "Khoa học", icon: "🔬" },
  history: { id: "history", name: "Lịch sử", icon: "🏯" },
  geography: { id: "geography", name: "Địa lý", icon: "🗺️" },
};

const GRADE_CONFIGS = [
  {
    grade: "Lớp 1",
    icon: "🌱",
    subjectIds: ["math", "vietnamese", "english"],
  },
  {
    grade: "Lớp 2",
    icon: "🌿",
    subjectIds: ["math", "vietnamese", "english"],
  },
  {
    grade: "Lớp 3",
    icon: "🍀",
    subjectIds: ["math", "vietnamese", "english", "science"],
  },
  {
    grade: "Lớp 4",
    icon: "🌸",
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
    grade: "Lớp 5",
    icon: "⭐",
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

const GRADES = GRADE_CONFIGS.map((item) => item.grade);

const SUBJECTS_BY_GRADE = GRADE_CONFIGS.reduce((acc, item) => {
  acc[item.grade] = item.subjectIds.map((id) => SUBJECTS[id]);
  return acc;
}, {});

function getSubjectName(subjectId) {
  const key = String(subjectId || "").trim().toLowerCase();
  return SUBJECTS[key] ? SUBJECTS[key].name : subjectId || "";
}

function getSubjectLabel(subjectId) {
  const key = String(subjectId || "").trim().toLowerCase();
  return SUBJECTS[key] ? `${SUBJECTS[key].icon} ${SUBJECTS[key].name}` : subjectId || "";
}

function isValidSubjectForGrade(grade, subjectId) {
  const list = SUBJECTS_BY_GRADE[grade] || [];
  const key = String(subjectId || "").trim().toLowerCase();
  return list.some((s) => s.id === key);
}

function getSectionLabel(sectionId) {
  const key = String(sectionId || "new_lesson").trim().toLowerCase();
  const found = LEARNING_SECTIONS.find((s) => s.id === key) || LEARNING_SECTIONS[0];
  return `${found.icon} ${found.name}`;
}

function isValidSection(sectionId) {
  const key = String(sectionId || "new_lesson").trim().toLowerCase();
  return LEARNING_SECTIONS.some((s) => s.id === key);
}

module.exports = {
  LEARNING_SECTIONS,
  SUBJECTS,
  GRADE_CONFIGS,
  GRADES,
  SUBJECTS_BY_GRADE,
  getSubjectName,
  getSubjectLabel,
  getSectionLabel,
  isValidSection,
  isValidSubjectForGrade,
};
