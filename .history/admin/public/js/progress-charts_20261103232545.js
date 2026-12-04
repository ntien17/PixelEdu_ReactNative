document.addEventListener("DOMContentLoaded", () => {
  const chartElement = document.getElementById("subjectXPChart");
  const dataElement = document.getElementById("subjectData");

  if (chartElement && dataElement && typeof Chart !== "undefined") {
    const subjects = JSON.parse(dataElement.textContent);

    const subjectNames = {
      math: "Toán",
      english: "Tiếng Anh",
      vietnamese: "Tiếng Việt",
    };

    new Chart(chartElement, {
      type: "bar",
      data: {
        labels: subjects.map((s) => subjectNames[s.subjectId] || s.subjectId),
        datasets: [
          {
            label: "XP ghi nhận",
            data: subjects.map((s) => s.totalXP),
            backgroundColor: "#F85C91",
            borderColor: "#E94A80",
            borderWidth: 1,
            borderRadius: 12,
            maxBarThickness: 70,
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
            ticks: { color: "#9A7F88" },
            grid: { color: "#FFF4F8" },
          },
          x: {
            ticks: { color: "#49343D" },
            grid: { display: false },
          },
        },
      },
    });
  }

  const search = document.getElementById("progressSearch");
  const filter = document.getElementById("subjectFilter");

  function filterRows() {
    const keyword = search.value.trim().toLowerCase();
    const subject = filter.value;

    document.querySelectorAll("#progressTable tr").forEach((row) => {
      const matchesText = row.dataset.search.includes(keyword);
      const matchesSubject = !subject || row.dataset.subject === subject;

      row.hidden = !(matchesText && matchesSubject);
    });
  }

  if (search && filter) {
    search.addEventListener("input", filterRows);
    filter.addEventListener("change", filterRows);
  }
});
