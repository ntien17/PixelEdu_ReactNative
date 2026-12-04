const container = document.getElementById("questionsContainer");
const addButton = document.getElementById("addQuestionBtn");
const form = document.getElementById("questionForm");
const jsonInput = document.getElementById("questionsJson");
const countLabel = document.getElementById("questionCount");

const MAX_QUESTIONS = 100;
const OPTION_LABELS = ["A", "B", "C", "D"];

const initialQuestions = JSON.parse(
  document.getElementById("initialQuestions").textContent,
);

let questions = initialQuestions.map((item, index) => {
  const options = Array.isArray(item.options) ? item.options.slice(0, 4) : [];

  while (options.length < 4) {
    options.push("");
  }

  return {
    id: Number(item.id) || index + 1,
    question: item.question || "",
    options,
    correctIndex: options.indexOf(item.answer),
  };
});

let nextId = Math.max(0, ...questions.map((q) => q.id)) + 1;

function createElement(tag, className = "", text = "") {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function updateCount() {
  countLabel.textContent = `${questions.length} câu hỏi`;
  addButton.disabled = questions.length >= MAX_QUESTIONS;
}

function renderQuestions() {
  container.replaceChildren();

  questions.forEach((item, index) => {
    const card = createElement("div", "card border-0 shadow-sm mb-3");
    const body = createElement("div", "card-body p-4");

    const header = createElement(
      "div",
      "d-flex justify-content-between align-items-center mb-3",
    );

    const heading = createElement("h5", "fw-bold mb-0", `Câu hỏi ${index + 1}`);

    const deleteButton = createElement(
      "button",
      "btn btn-sm btn-outline-danger",
      "Xóa câu hỏi",
    );

    deleteButton.type = "button";

    deleteButton.addEventListener("click", () => {
      if (!confirm(`Bạn muốn xóa câu hỏi ${index + 1}?`)) {
        return;
      }

      questions = questions.filter((q) => q.id !== item.id);
      renderQuestions();
    });

    header.append(heading, deleteButton);
    body.appendChild(header);

    // Nội dung câu hỏi
    const questionLabel = createElement(
      "label",
      "form-label fw-semibold",
      "Nội dung câu hỏi",
    );

    const questionInput = createElement("textarea", "form-control mb-3");
    questionInput.rows = 2;
    questionInput.placeholder = "Nhập nội dung câu hỏi...";
    questionInput.value = item.question;

    questionInput.addEventListener("input", (event) => {
      item.question = event.target.value;
    });

    body.append(questionLabel, questionInput);

    // Danh sách đáp án
    const answerTitle = createElement(
      "label",
      "form-label fw-semibold",
      "Các đáp án (chọn đáp án đúng)",
    );

    body.appendChild(answerTitle);

    item.options.forEach((option, optionIndex) => {
      const row = createElement("div", "input-group mb-2");

      const prefix = createElement(
        "span",
        "input-group-text",
        OPTION_LABELS[optionIndex],
      );

      const input = createElement("input", "form-control");

      input.type = "text";
      input.placeholder = `Đáp án ${OPTION_LABELS[optionIndex]}`;
      input.value = option;

      input.addEventListener("input", (event) => {
        item.options[optionIndex] = event.target.value;
      });

      const radioWrapper = createElement("span", "input-group-text");

      const radio = createElement("input", "form-check-input mt-0");

      radio.type = "radio";
      radio.name = `correct_${item.id}`;
      radio.value = String(optionIndex);
      radio.checked = item.correctIndex === optionIndex;
      radio.title = "Chọn đáp án đúng";
      radio.setAttribute(
        "aria-label",
        `Đáp án ${OPTION_LABELS[optionIndex]} đúng`,
      );

      radio.addEventListener("change", () => {
        item.correctIndex = optionIndex;
      });

      radioWrapper.appendChild(radio);
      row.append(prefix, input, radioWrapper);
      body.appendChild(row);
    });

    const hint = createElement(
      "div",
      "form-text mt-2",
      "Chọn nút tròn bên phải đáp án chính xác.",
    );

    body.appendChild(hint);
    card.appendChild(body);
    container.appendChild(card);
  });

  updateCount();
}

addButton.addEventListener("click", () => {
  if (questions.length >= MAX_QUESTIONS) {
    alert(`Chỉ được tạo tối đa ${MAX_QUESTIONS} câu hỏi.`);
    return;
  }

  questions.push({
    id: nextId++,
    question: "",
    options: ["", "", "", ""],
    correctIndex: -1,
  });

  renderQuestions();

  const cards = container.querySelectorAll(".card");
  cards[cards.length - 1]?.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });
});

form.addEventListener("submit", (event) => {
  for (let i = 0; i < questions.length; i++) {
    const item = questions[i];

    if (!item.question.trim()) {
      alert(`Vui lòng nhập nội dung câu hỏi ${i + 1}.`);
      event.preventDefault();
      return;
    }

    const options = item.options.map((value) => value.trim());

    if (options.some((value) => !value)) {
      alert(`Câu hỏi ${i + 1} chưa nhập đủ 4 đáp án.`);
      event.preventDefault();
      return;
    }

    if (new Set(options).size !== options.length) {
      alert(`Câu hỏi ${i + 1} có đáp án trùng nhau.`);
      event.preventDefault();
      return;
    }

    if (item.correctIndex < 0 || item.correctIndex > 3) {
      alert(`Vui lòng chọn đáp án đúng cho câu hỏi ${i + 1}.`);
      event.preventDefault();
      return;
    }
  }

  jsonInput.value = JSON.stringify(questions);
});

renderQuestions();
