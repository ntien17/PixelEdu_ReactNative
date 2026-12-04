document.addEventListener("DOMContentLoaded", () => {
  const source = document.getElementById("dashboardData");

  if (!source || typeof Chart === "undefined") {
    console.error("Dashboard: thiếu dữ liệu hoặc Chart.js");
    return;
  }

  let data;

  try {
    data = JSON.parse(source.textContent);
  } catch (error) {
    console.error("Dashboard JSON không hợp lệ:", error);
    return;
  }

  const COLORS = {
    background: "#FFF4F8",
    primary: "#F85C91",
    primaryDark: "#E94A80",
    primaryLight: "#FFD9E6",
    white: "#FFFFFF",
    text: "#49343D",
    textLight: "#9A7F88",
    yellow: "#FFD966",
    accentPink: "#FF6B9D",
  };

  const palette = [
    COLORS.primary,
    COLORS.yellow,
    COLORS.accentPink,
    COLORS.primaryLight,
    "#C9A7EB",
    "#A7DDD1",
  ];

  const subjectNames = {
    math: "Toán",
    english: "Tiếng Anh",
    vietnamese: "Tiếng Việt",
  };

  const subjectLabel = (key) => subjectNames[key] || key;

  Chart.defaults.color = COLORS.textLight;
  Chart.defaults.font.family = "system-ui, -apple-system, Segoe UI, sans-serif";

  function emptyChart(id, message) {
    const canvas = document.getElementById(id);
    if (!canvas) return;

    const parent = canvas.parentElement;
    canvas.style.display = "none";

    const note = document.createElement("p");
    note.className = "page-subtitle text-center py-5";
    note.textContent = message;

    parent.appendChild(note);
  }

  function hasPositiveValues(values) {
    return values.some((value) => Number(value) > 0);
  }

  // 1. XP theo môn học
  const xp = data.xpBySubject || [];

  if (xp.length && hasPositiveValues(xp.map((s) => s.value))) {
    new Chart(document.getElementById("xpChart"), {
      type: "bar",
      data: {
        labels: xp.map((s) => subjectLabel(s.subject)),
        datasets: [
          {
            label: "XP",
            data: xp.map((s) => s.value),
            backgroundColor: COLORS.primary,
            borderColor: COLORS.primaryDark,
            borderWidth: 1,
            borderRadius: 12,
            maxBarThickness: 64,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: COLORS.background },
          },
          x: {
            grid: { display: false },
          },
        },
      },
    });
  } else {
    emptyChart("xpChart", "Chưa có dữ liệu XP.");
  }

  // 2. Phân bố bài học theo môn
  const lessons = data.lessonsBySubject || [];

  if (lessons.length && hasPositiveValues(lessons.map((s) => s.value))) {
    new Chart(document.getElementById("lessonChart"), {
      type: "doughnut",
      data: {
        labels: lessons.map((s) => subjectLabel(s.subject)),
        datasets: [
          {
            data: lessons.map((s) => s.value),
            backgroundColor: palette,
            borderColor: COLORS.white,
            borderWidth: 3,
            hoverOffset: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              usePointStyle: true,
              padding: 18,
            },
          },
        },
      },
    });
  } else {
    emptyChart("lessonChart", "Chưa có bài học.");
  }

  // 3. Trạng thái tiến độ
  const completion = data.completion || [];

  if (completion.length && hasPositiveValues(completion.map((s) => s.value))) {
    new Chart(document.getElementById("completionChart"), {
      type: "doughnut",
      data: {
        labels: completion.map((s) => s.label),
        datasets: [
          {
            data: completion.map((s) => s.value),
            backgroundColor: [COLORS.primary, COLORS.primaryLight],
            borderColor: COLORS.white,
            borderWidth: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "65%",
        plugins: {
          legend: {
            position: "bottom",
          },
        },
      },
    });
  } else {
    emptyChart("completionChart", "Chưa có tiến độ học tập.");
  }

  // 4. Hoạt động cập nhật 7 ngày
  const activity = data.activity || [];

  if (activity.length) {
    new Chart(document.getElementById("activityChart"), {
      type: "line",
      data: {
        labels: activity.map((item) => {
          const [, month, day] = item.date.split("-");
          return `${day}/${month}`;
        }),
        datasets: [
          {
            label: "Bản ghi cập nhật",
            data: activity.map((item) => item.count),
            borderColor: COLORS.primary,
            backgroundColor: "rgba(248,92,145,0.12)",
            pointBackgroundColor: COLORS.primaryDark,
            pointRadius: 4,
            tension: 0.35,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0,
            },
            grid: {
              color: COLORS.background,
            },
          },
          x: {
            grid: {
              display: false,
            },
          },
        },
      },
    });
  }
});
