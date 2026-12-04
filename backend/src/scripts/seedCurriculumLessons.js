require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});

const supabase = require("../config/supabase");
const { GRADES } = require("../constants/curriculum");

function makeOptions(correct, candidates) {
  const set = new Set([String(correct)]);
  for (const c of candidates) {
    if (set.size >= 4) break;
    const val = String(c);
    if (val !== String(correct)) set.add(val);
  }
  let extra = 1;
  while (set.size < 4) {
    set.add(`${correct} (${extra++})`);
  }
  const arr = Array.from(set);
  // Deterministic rotation so correct answer isn't always at index 0
  const shift = (String(correct).length + arr[1].length) % 4;
  return arr.slice(shift).concat(arr.slice(0, shift));
}

function getSectionForIndex(subjectId, idx) {
  if (subjectId === "english") {
    if (idx < 3) return "new_lesson";
    if (idx < 6) return "basic_review";
    if (idx < 8) return "advanced_review";
    return "summer_review";
  }
  if (idx < 4) return "new_lesson";
  if (idx < 7) return "basic_review";
  return "advanced_review";
}

// ==========================================
// 1. TOÁN (Lớp 1 - Lớp 5)
// ==========================================
const MATH_TOPICS = {
  "Lớp 1": [
    "Đếm và nhận biết số đến 10",
    "Phép cộng trong phạm vi 10",
    "Phép trừ trong phạm vi 10",
    "So sánh các số trong phạm vi 20",
    "Phép cộng trong phạm vi 20",
    "Phép trừ trong phạm vi 20",
    "Nhận biết hình vuông, hình tròn, tam giác",
    "Số tròn chục và phép tính",
    "Xem giờ đúng trên đồng hồ",
    "Ôn tập toán có lời văn Lớp 1",
  ],
  "Lớp 2": [
    "Số có hai chữ số và thứ tự số",
    "Phép cộng có nhớ trong phạm vi 100",
    "Phép trừ có nhớ trong phạm vi 100",
    "Bảng nhân 2 và bảng nhân 3",
    "Bảng nhân 4 và bảng nhân 5",
    "Bảng chia 2 và bảng chia 3",
    "Bảng chia 4 và bảng chia 5",
    "Đơn vị đo độ dài (cm, dm, m)",
    "Đơn vị đo khối lượng và dung tích (kg, lít)",
    "Ôn tập giải toán nhiều hơn, ít hơn",
  ],
  "Lớp 3": [
    "Số có ba, bốn chữ số đến 10.000",
    "Phép cộng, trừ trong phạm vi 10.000",
    "Bảng nhân và chia 6, 7",
    "Bảng nhân và chia 8, 9",
    "Nhân số có hai, ba chữ số với số có một chữ số",
    "Chia số có hai, ba chữ số cho số có một chữ số",
    "Chu vi hình vuông và hình chữ nhật",
    "Diện tích hình vuông và hình chữ nhật",
    "Bài toán rút về đơn vị",
    "Ôn tập tổng hợp Toán Lớp 3",
  ],
  "Lớp 4": [
    "Số tự nhiên đến hàng triệu",
    "Phép cộng, trừ số có nhiều chữ số",
    "Phép nhân với số có hai chữ số",
    "Phép chia cho số có hai chữ số",
    "Tìm số trung bình cộng",
    "Góc nhọn, góc tù, góc bẹt và hai đường thẳng",
    "Khái niệm và rút gọn phân số",
    "Phép cộng và phép trừ phân số",
    "Phép nhân và phép chia phân số",
    "Diện tích hình bình hành và hình thoi",
  ],
  "Lớp 5": [
    "Khái niệm và so sánh số thập phân",
    "Phép cộng và phép trừ số thập phân",
    "Phép nhân số thập phân",
    "Phép chia số thập phân",
    "Tỉ số phần trăm cơ bản",
    "Giải toán về tỉ số phần trăm",
    "Diện tích hình tam giác và hình thang",
    "Chu vi và diện tích hình tròn",
    "Thể tích hình hộp chữ nhật và hình lập phương",
    "Toán chuyển động đều (vận tốc, quãng đường, thời gian)",
  ],
};

function generateMathQuestions(grade, lessonIdx) {
  const gradeNum = Number(grade.replace("Lớp ", ""));
  const questions = [];

  for (let q = 0; q < 10; q++) {
    const id = q + 1;
    const seed = lessonIdx * 10 + q + 1;
    let question = "";
    let answer = "";
    let candidates = [];
    let explanation = "";

    if (gradeNum === 1) {
      if (lessonIdx === 1 || lessonIdx === 4) {
        const a = ((seed * 3) % (lessonIdx === 1 ? 6 : 11)) + 1;
        const b = ((seed * 5) % (lessonIdx === 1 ? 4 : 9)) + 1;
        const sum = a + b;
        question = `Tính nhẩm: ${a} + ${b} = ?`;
        answer = `${sum}`;
        candidates = [sum + 1, sum - 1, sum + 2, sum + 3];
        explanation = `Đếm thêm ${b} đơn vị từ ${a}: ${a} + ${b} = ${sum}.`;
      } else if (lessonIdx === 2 || lessonIdx === 5) {
        const b = (seed % 7) + 1;
        const a = b + ((seed * 2) % (lessonIdx === 2 ? 4 : 10)) + 1;
        const diff = a - b;
        question = `Tính nhẩm: ${a} - ${b} = ?`;
        answer = `${diff}`;
        candidates = [diff + 1, diff + 2, Math.max(0, diff - 1), diff + 3];
        explanation = `Lấy ${a} bớt đi ${b} còn ${diff} (${a} - ${b} = ${diff}).`;
      } else if (lessonIdx === 3) {
        const a = (seed % 18) + 1;
        const b = a + 2;
        question = `Trong hai số ${a} và ${b}, số nào lớn hơn?`;
        answer = `${b}`;
        candidates = [`${a}`, "Hai số bằng nhau", `${a + 1}`];
        explanation = `Trên tia số, ${b} đứng sau ${a} nên ${b} > ${a}.`;
      } else if (lessonIdx === 6) {
        const shapes = [
          { q: "Hình nào có 3 cạnh và 3 góc?", a: "Hình tam giác", c: ["Hình tròn", "Hình vuông", "Hình chữ nhật"], e: "Hình tam giác luôn có đúng 3 cạnh và 3 đỉnh." },
          { q: "Hình nào có 4 cạnh bằng nhau?", a: "Hình vuông", c: ["Hình tam giác", "Hình tròn", "Hình thoi dẹt"], e: "Hình vuông có 4 góc vuông và 4 cạnh dài bằng nhau." },
          { q: "Bánh xe đạp có dạng hình gì?", a: "Hình tròn", c: ["Hình vuông", "Hình tam giác", "Hình chữ nhật"], e: "Bánh xe lăn tròn đều nên có dạng hình tròn." },
        ];
        const pick = shapes[q % shapes.length];
        question = `${pick.q} (Câu ${id})`;
        answer = pick.a;
        candidates = pick.c;
        explanation = pick.e;
      } else if (lessonIdx === 7) {
        const a = ((q % 4) + 1) * 10;
        const b = ((q % 3) + 1) * 10;
        question = `Tính: ${a} + ${b} = ?`;
        answer = `${a + b}`;
        candidates = [a + b + 10, Math.max(10, a + b - 10), a + b + 5];
        explanation = `${a / 10} chục + ${b / 10} chục = ${(a + b) / 10} chục = ${a + b}.`;
      } else if (lessonIdx === 8) {
        const hour = (q % 11) + 1;
        question = `Khi kim ngắn chỉ số ${hour} và kim dài chỉ số 12 thì đồng hồ chỉ mấy giờ?`;
        answer = `${hour} giờ`;
        candidates = [`${hour + 1} giờ`, `12 giờ`, `${Math.max(1, hour - 1)} giờ`];
        explanation = `Kim dài chỉ số 12 là giờ đúng, kim ngắn chỉ số ${hour} nên là ${hour} giờ.`;
      } else {
        const a = (q % 5) + 3;
        const b = (q % 4) + 2;
        question = `Lan có ${a} bông hoa, Mai cho Lan thêm ${b} bông hoa. Hỏi Lan có tất cả bao nhiêu bông hoa?`;
        answer = `${a + b} bông hoa`;
        candidates = [`${a + b + 1} bông hoa`, `${a + b - 1} bông hoa`, `${a} bông hoa`];
        explanation = `Số hoa Lan có tất cả là ${a} + ${b} = ${a + b} bông hoa.`;
      }
    } else if (gradeNum === 2) {
      if (lessonIdx <= 2) {
        const a = 25 + ((seed * 7) % 45);
        const b = 16 + ((seed * 3) % 25);
        const isAdd = lessonIdx !== 2;
        const res = isAdd ? a + b : a - b;
        question = `Đặt tính rồi tính: ${a} ${isAdd ? "+" : "-"} ${b} = ?`;
        answer = `${res}`;
        candidates = [res + 10, res - 10, res + 1, res - 1];
        explanation = `${a} ${isAdd ? "+" : "-"} ${b} = ${res} (tính từ hàng đơn vị rồi sang hàng chục).`;
      } else if (lessonIdx === 3 || lessonIdx === 4) {
        const factor = lessonIdx === 3 ? (q % 2 === 0 ? 2 : 3) : (q % 2 === 0 ? 4 : 5);
        const mul = (q % 9) + 2;
        const res = factor * mul;
        question = `Tính nhẩm theo bảng nhân: ${factor} × ${mul} = ?`;
        answer = `${res}`;
        candidates = [res + factor, res - factor, res + 2];
        explanation = `Theo bảng nhân ${factor}, ${factor} × ${mul} = ${res}.`;
      } else if (lessonIdx === 5 || lessonIdx === 6) {
        const divisor = lessonIdx === 5 ? (q % 2 === 0 ? 2 : 3) : (q % 2 === 0 ? 4 : 5);
        const quotient = (q % 8) + 2;
        const dividend = divisor * quotient;
        question = `Tính nhẩm theo bảng chia: ${dividend} : ${divisor} = ?`;
        answer = `${quotient}`;
        candidates = [quotient + 1, quotient + 2, Math.max(1, quotient - 1)];
        explanation = `Vì ${divisor} × ${quotient} = ${dividend} nên ${dividend} : ${divisor} = ${quotient}.`;
      } else if (lessonIdx === 7) {
        const dm = (q % 8) + 2;
        question = `Đổi đơn vị: ${dm} dm = ... cm?`;
        answer = `${dm * 10} cm`;
        candidates = [`${dm} cm`, `${dm * 100} cm`, `${dm + 10} cm`];
        explanation = `1 dm = 10 cm nên ${dm} dm = ${dm} × 10 = ${dm * 10} cm.`;
      } else if (lessonIdx === 8) {
        const a = (q % 5) + 4;
        const b = (q % 4) + 3;
        question = `Một bao gạo nặng ${a} kg, thêm một túi gạo nặng ${b} kg. Cả hai nặng bao nhiêu ki-lô-gam?`;
        answer = `${a + b} kg`;
        candidates = [`${a + b + 2} kg`, `${Math.abs(a - b)} kg`, `${a + b + 1} kg`];
        explanation = `Tổng cân nặng là ${a} + ${b} = ${a + b} kg.`;
      } else {
        const a = 15 + q * 2;
        const b = 6 + (q % 5);
        question = `Thùng thứ nhất có ${a} lít dầu, thùng thứ hai có nhiều hơn thùng thứ nhất ${b} lít. Thùng thứ hai có bao nhiêu lít?`;
        answer = `${a + b} lít`;
        candidates = [`${a - b} lít`, `${a + b + 2} lít`, `${a} lít`];
        explanation = `Bài toán "nhiều hơn": lấy ${a} + ${b} = ${a + b} lít.`;
      }
    } else if (gradeNum === 3) {
      if (lessonIdx <= 1) {
        const a = 1200 + seed * 37;
        const b = 350 + seed * 19;
        question = `Tính: ${a} + ${b} = ?`;
        answer = `${a + b}`;
        candidates = [a + b + 100, a + b - 100, a + b + 10];
        explanation = `Cộng lần lượt từ hàng đơn vị đến hàng nghìn: ${a} + ${b} = ${a + b}.`;
      } else if (lessonIdx === 2 || lessonIdx === 3) {
        const f = lessonIdx === 2 ? (q % 2 === 0 ? 6 : 7) : (q % 2 === 0 ? 8 : 9);
        const m = (q % 8) + 2;
        question = `Tính nhanh: ${f} × ${m} = ?`;
        answer = `${f * m}`;
        candidates = [f * m + f, f * m - f, f * m + 4];
        explanation = `Theo bảng nhân ${f}: ${f} × ${m} = ${f * m}.`;
      } else if (lessonIdx === 4 || lessonIdx === 5) {
        const b = (q % 6) + 2;
        const c = 12 + q * 3;
        const a = b * c;
        if (lessonIdx === 4) {
          question = `Tính: ${c} × ${b} = ?`;
          answer = `${a}`;
          candidates = [a + b, a + 10, Math.max(10, a - 10)];
          explanation = `Nhân từ phải sang trái: ${c} × ${b} = ${a}.`;
        } else {
          question = `Tính: ${a} : ${b} = ?`;
          answer = `${c}`;
          candidates = [c + 1, c + 2, Math.max(1, c - 1)];
          explanation = `Vì ${c} × ${b} = ${a} nên ${a} : ${b} = ${c}.`;
        }
      } else if (lessonIdx === 6) {
        const dai = (q % 6) + 6;
        const rong = (q % 4) + 2;
        const cv = (dai + rong) * 2;
        question = `Hình chữ nhật có chiều dài ${dai} cm, chiều rộng ${rong} cm. Chu vi hình chữ nhật là bao nhiêu?`;
        answer = `${cv} cm`;
        candidates = [`${dai + rong} cm`, `${dai * rong} cm`, `${cv + 2} cm`];
        explanation = `Chu vi hình chữ nhật = (dài + rộng) × 2 = (${dai} + ${rong}) × 2 = ${cv} cm.`;
      } else if (lessonIdx === 7) {
        const canh = (q % 7) + 3;
        const dt = canh * canh;
        question = `Hình vuông có cạnh ${canh} cm. Diện tích hình vuông là bao nhiêu?`;
        answer = `${dt} cm²`;
        candidates = [`${canh * 4} cm²`, `${dt + canh} cm²`, `${canh * 2} cm²`];
        explanation = `Diện tích hình vuông = cạnh × cạnh = ${canh} × ${canh} = ${dt} cm².`;
      } else {
        const perBox = (q % 4) + 5;
        const boxes1 = 3;
        const boxes2 = (q % 3) + 4;
        question = `Có ${boxes1} hộp đựng đều ${perBox * boxes1} chiếc bút. Hỏi ${boxes2} hộp như thế có bao nhiêu chiếc bút?`;
        answer = `${perBox * boxes2} chiếc`;
        candidates = [`${perBox * boxes1} chiếc`, `${perBox * (boxes2 + 1)} chiếc`, `${perBox + boxes2} chiếc`];
        explanation = `1 hộp có ${perBox * boxes1} : ${boxes1} = ${perBox} chiếc. Vậy ${boxes2} hộp có ${perBox} × ${boxes2} = ${perBox * boxes2} chiếc.`;
      }
    } else if (gradeNum === 4) {
      if (lessonIdx <= 3) {
        const a = 12 + q * 3;
        const b = 11 + (q % 5);
        question = `Tính: ${a} × ${b} = ?`;
        answer = `${a * b}`;
        candidates = [a * b + 10, a * b - 10, a * b + b];
        explanation = `Thực hiện nhân lần lượt: ${a} × ${b} = ${a * b}.`;
      } else if (lessonIdx === 4) {
        const a = 10 + q * 2;
        const b = 14 + q * 2;
        const c = 18 + q * 2;
        const avg = (a + b + c) / 3;
        question = `Tìm số trung bình cộng của ba số: ${a}, ${b}, ${c}.`;
        answer = `${avg}`;
        candidates = [avg + 2, avg - 2, a + b + c];
        explanation = `Trung bình cộng = (${a} + ${b} + ${c}) : 3 = ${a + b + c} : 3 = ${avg}.`;
      } else if (lessonIdx === 5) {
        const angles = [
          { q: "Góc nào nhỏ hơn góc vuông?", a: "Góc nhọn", c: ["Góc tù", "Góc bẹt", "Góc vuông"], e: "Góc nhọn có số đo lớn hơn 0° và nhỏ hơn 90° (nhỏ hơn góc vuông)." },
          { q: "Góc bẹt bằng mấy lần góc vuông?", a: "2 lần góc vuông", c: ["1 lần góc vuông", "3 lần góc vuông", "4 lần góc vuông"], e: "Góc bẹt có số đo 180° = 2 × 90°." },
        ];
        const pick = angles[q % angles.length];
        question = `${pick.q} (Câu ${id})`;
        answer = pick.a;
        candidates = pick.c;
        explanation = pick.e;
      } else if (lessonIdx <= 8) {
        const denom = (q % 5) + 4;
        const num1 = 1 + (q % 2);
        const num2 = 2;
        question = `Tính tổng hai phân số cùng mẫu: ${num1}/${denom} + ${num2}/${denom} = ?`;
        answer = `${num1 + num2}/${denom}`;
        candidates = [`${num1 + num2}/${denom * 2}`, `${num1}/${denom}`, `${num1 + num2 + 1}/${denom}`];
        explanation = `Cộng hai tử số và giữ nguyên mẫu số: (${num1} + ${num2})/${denom} = ${num1 + num2}/${denom}.`;
      } else {
        const a = (q % 5) + 6;
        const h = (q % 4) + 3;
        question = `Hình bình hành có độ dài đáy ${a} cm và chiều cao ${h} cm. Diện tích hình bình hành là:`;
        answer = `${a * h} cm²`;
        candidates = [`${(a + h) * 2} cm²`, `${(a * h) / 2} cm²`, `${a * h + 4} cm²`];
        explanation = `Diện tích hình bình hành = đáy × chiều cao = ${a} × ${h} = ${a * h} cm².`;
      }
    } else {
      // Lớp 5
      if (lessonIdx <= 3) {
        const a = ((q + 1) * 1.5).toFixed(1);
        const b = ((q % 4) + 1.2).toFixed(1);
        const sum = (Number(a) + Number(b)).toFixed(1);
        question = `Tính: ${a} + ${b} = ?`;
        answer = `${sum}`;
        candidates = [(Number(sum) + 1).toFixed(1), (Number(sum) - 0.5).toFixed(1), (Number(sum) + 0.2).toFixed(1)];
        explanation = `Đặt dấu phẩy thẳng cột rồi cộng như số tự nhiên: ${a} + ${b} = ${sum}.`;
      } else if (lessonIdx === 4 || lessonIdx === 5) {
        const total = ((q % 4) + 2) * 50;
        const pct = ((q % 4) + 1) * 10;
        const val = (total * pct) / 100;
        question = `Tìm ${pct}% của ${total}:`;
        answer = `${val}`;
        candidates = [val + 10, Math.max(1, val - 5), val * 2];
        explanation = `${pct}% của ${total} = ${total} × ${pct} : 100 = ${val}.`;
      } else if (lessonIdx === 6) {
        const day = (q % 5) * 2 + 4;
        const cao = (q % 4) + 3;
        const dt = (day * cao) / 2;
        question = `Tam giác có độ dài đáy ${day} cm và chiều cao ${cao} cm. Diện tích tam giác là:`;
        answer = `${dt} cm²`;
        candidates = [`${day * cao} cm²`, `${dt + 3} cm²`, `${day + cao} cm²`];
        explanation = `Diện tích tam giác = (đáy × chiều cao) : 2 = (${day} × ${cao}) : 2 = ${dt} cm².`;
      } else if (lessonIdx === 7) {
        const r = (q % 5) + 2;
        const cv = (2 * r * 3.14).toFixed(2);
        question = `Hình tròn có bán kính r = ${r} cm (lấy π = 3,14). Chu vi hình tròn là:`;
        answer = `${cv} cm`;
        candidates = [`${(r * 3.14).toFixed(2)} cm`, `${(r * r * 3.14).toFixed(2)} cm`, `${(Number(cv) + 3.14).toFixed(2)} cm`];
        explanation = `Chu vi hình tròn C = 2 × r × 3,14 = 2 × ${r} × 3,14 = ${cv} cm.`;
      } else if (lessonIdx === 8) {
        const c = (q % 4) + 2;
        question = `Hình lập phương có cạnh ${c} cm. Thể tích hình lập phương là:`;
        answer = `${c * c * c} cm³`;
        candidates = [`${c * c * 6} cm³`, `${c * c} cm³`, `${c * 4} cm³`];
        explanation = `Thể tích hình lập phương = cạnh × cạnh × cạnh = ${c} × ${c} × ${c} = ${c * c * c} cm³.`;
      } else {
        const v = 30 + (q % 5) * 10;
        const t = (q % 3) + 2;
        question = `Một ô tô đi với vận tốc ${v} km/giờ trong ${t} giờ. Quãng đường ô tô đi được là:`;
        answer = `${v * t} km`;
        candidates = [`${v + t} km`, `${v * (t + 1)} km`, `${Math.round(v / t)} km`];
        explanation = `Quãng đường s = v × t = ${v} × ${t} = ${v * t} km.`;
      }
    }

    questions.push({
      id,
      question,
      options: makeOptions(answer, candidates),
      answer,
      explanation,
    });
  }

  return questions;
}

// ==========================================
// 2. TIẾNG VIỆT (Lớp 1 - Lớp 5)
// ==========================================
const VIETNAMESE_TOPICS = {
  "Lớp 1": [
    "Bảng chữ cái và nguyên âm",
    "Thanh điệu tiếng Việt",
    "Phân biệt c và k",
    "Phân biệt g và gh",
    "Phân biệt ng và ngh",
    "Vần an, ăn, ân",
    "Vần oa, oe, uê",
    "Từ chỉ người thân trong gia đình",
    "Từ chỉ con vật quen thuộc",
    "Ghép câu đơn giản",
  ],
  "Lớp 2": [
    "Từ chỉ sự vật",
    "Từ chỉ hoạt động",
    "Từ chỉ đặc điểm",
    "Dấu chấm và dấu chấm hỏi",
    "Dấu chấm than và dấu phẩy",
    "Chính tả phân biệt s và x",
    "Chính tả phân biệt ch và tr",
    "Mở rộng vốn từ về trường học",
    "Mở rộng vốn từ về thiên nhiên",
    "Ôn tập đọc hiểu và viết câu",
  ],
  "Lớp 3": [
    "Biện pháp so sánh",
    "Kiểu câu Ai là gì?",
    "Kiểu câu Ai làm gì?",
    "Kiểu câu Ai thế nào?",
    "Từ trái nghĩa",
    "Từ đồng nghĩa",
    "Dấu phẩy ngăn cách bộ phận câu",
    "Mở rộng vốn từ về quê hương",
    "Mở rộng vốn từ về lễ hội",
    "Ôn tập Tiếng Việt Lớp 3",
  ],
  "Lớp 4": [
    "Cấu tạo của tiếng (âm đầu, vần, thanh)",
    "Danh từ chung và danh từ riêng",
    "Động từ trong câu",
    "Tính từ miêu tả",
    "Biện pháp nhân hóa",
    "Câu kể và câu hỏi",
    "Câu khiến và câu cảm",
    "Chủ ngữ và vị ngữ",
    "Thành ngữ, tục ngữ về lòng nhân ái",
    "Ôn tập tổng hợp Tiếng Việt Lớp 4",
  ],
  "Lớp 5": [
    "Từ đồng nghĩa và sắc thái nghĩa",
    "Từ trái nghĩa trong văn cảnh",
    "Từ đồng âm",
    "Từ nhiều nghĩa",
    "Đại từ xưng hô và thay thế",
    "Quan hệ từ và cặp quan hệ từ",
    "Câu đơn và câu ghép",
    "Nối các vế câu ghép",
    "Liên kết câu bằng lặp từ và thay thế",
    "Ôn tập tổng hợp Tiếng Việt Lớp 5",
  ],
};

const VIETNAMESE_BANK = [
  { q: "Tiếng Việt có tất cả bao nhiêu thanh điệu?", a: "6 thanh", c: ["4 thanh", "5 thanh", "7 thanh"], e: "Tiếng Việt có 6 thanh: ngang, huyền, sắc, hỏi, ngã, nặng." },
  { q: "Chữ 'k' đứng trước các nguyên âm nào?", a: "i, e, ê", c: ["a, o, u", "ă, â, ô", "u, ư, o"], e: "Theo quy tắc chính tả, 'k' chỉ đứng trước i, e, ê; còn lại dùng 'c'." },
  { q: "Chữ 'gh' đứng trước các nguyên âm nào?", a: "i, e, ê", c: ["a, ô, u", "o, ơ, ư", "ă, â, a"], e: "Quy tắc chính tả: 'gh' và 'ngh' đứng trước i, e, ê." },
  { q: "Từ nào sau đây chỉ sự vật?", a: "Quyển sách", c: ["Chạy nhảy", "Xinh đẹp", "Chăm chỉ"], e: "'Quyển sách' là danh từ chỉ đồ vật (sự vật)." },
  { q: "Từ nào sau đây chỉ hoạt động?", a: "Đọc bài", c: ["Cái bàn", "Cao lớn", "Màu xanh"], e: "'Đọc bài' là động từ chỉ hoạt động của con người." },
  { q: "Từ nào sau đây chỉ đặc điểm?", a: "Rực rỡ", c: ["Bông hoa", "Hát múa", "Cây bàng"], e: "'Rực rỡ' là tính từ miêu tả đặc điểm màu sắc." },
  { q: "Cuối câu hỏi ta dùng dấu câu nào?", a: "Dấu chấm hỏi (?)", c: ["Dấu chấm (.)", "Dấu phẩy (,)", "Dấu hai chấm (:)"], e: "Câu dùng để hỏi kết thúc bằng dấu chấm hỏi (?)." },
  { q: "Trong câu 'Mặt trời tròn như quả bóng', tác giả dùng biện pháp nào?", a: "So sánh", c: ["Nhân hóa", "Điệp ngữ", "Nói quá"], e: "Có từ so sánh 'như' nối giữa 'Mặt trời' và 'quả bóng'." },
  { q: "Từ trái nghĩa với 'chăm chỉ' là gì?", a: "Lười biếng", c: ["Siêng năng", "Cần cù", "Nhanh nhẹn"], e: "'Lười biếng' có nghĩa đối lập hoàn toàn với 'chăm chỉ'." },
  { q: "Từ đồng nghĩa với 'dũng cảm' là gì?", a: "Can đảm", c: ["Nhút nhát", "Yếu đuối", "Sợ hãi"], e: "'Can đảm' và 'dũng cảm' có nghĩa giống nhau." },
  { q: "Câu 'Bác nông dân đang cày ruộng' thuộc kiểu câu nào?", a: "Ai làm gì?", c: ["Ai là gì?", "Ai thế nào?", "Câu cảm"], e: "Vị ngữ 'đang cày ruộng' trả lời cho câu hỏi 'làm gì?'." },
  { q: "Trong câu 'Chú mèo con đang ngủ say', bộ phận nào là chủ ngữ?", a: "Chú mèo con", c: ["đang ngủ", "ngủ say", "đang ngủ say"], e: "Chủ ngữ trả lời câu hỏi 'Con gì?' -> 'Chú mèo con'." },
  { q: "Câu 'Chị Ong Nâu đi tìm mật hoa' dùng biện pháp nghệ thuật nào?", a: "Nhân hóa", c: ["So sánh", "Ẩn dụ", "Liệt kê"], e: "Gọi con ong bằng 'Chị' như con người là biện pháp nhân hóa." },
  { q: "Danh từ riêng nào sau đây viết đúng quy tắc?", a: "Hà Nội", c: ["hà nội", "Hà nội", "hà Nội"], e: "Tên riêng địa danh phải viết hoa chữ cái đầu của mỗi tiếng." },
  { q: "Cặp quan hệ từ 'Vì ... nên ...' biểu thị quan hệ gì?", a: "Nguyên nhân – Kết quả", c: ["Điều kiện – Kết quả", "Tương phản", "Tăng tiến"], e: "'Vì... nên...' nối vế chỉ nguyên nhân với vế chỉ kết quả." },
];

function generateSubjectQuestions(subjectName, topicTitle, bank, lessonIdx) {
  const questions = [];
  for (let q = 0; q < 10; q++) {
    const item = bank[(lessonIdx * 3 + q) % bank.length];
    questions.push({
      id: q + 1,
      question: `[${topicTitle}] ${item.q}`,
      options: makeOptions(item.a, item.c),
      answer: item.a,
      explanation: item.e,
    });
  }
  return questions;
}

// ==========================================
// 3. TIẾNG ANH (Lớp 1 - Lớp 5)
// ==========================================
const ENGLISH_TOPICS = {
  "Lớp 1": [
    "Alphabet & Phonics",
    "Numbers 1 to 10",
    "Colors",
    "My Family",
    "Animals",
    "Greetings",
    "School Things",
    "Fruits",
    "Body Parts",
    "Summer Review Grade 1",
  ],
  "Lớp 2": [
    "Numbers 11 to 20",
    "Days of the Week",
    "Food and Drinks",
    "Clothes",
    "Feelings",
    "Actions",
    "Places in Town",
    "Weather",
    "Pets",
    "Summer Review Grade 2",
  ],
  "Lớp 3": [
    "Hello & Introductions",
    "School Subjects",
    "What Time Is It?",
    "My Hobbies",
    "Rooms in the House",
    "Farm Animals",
    "Outdoor Activities",
    "Weather & Seasons",
    "Our Toys",
    "Summer Review Grade 3",
  ],
  "Lớp 4": [
    "Countries & Nationalities",
    "Daily Routines",
    "Birthdays & Months",
    "Abilities (Can / Can't)",
    "Jobs & Occupations",
    "Food & Drinks Ordering",
    "Appearance",
    "Holidays & Festivals",
    "Past Simple (Was / Were)",
    "Summer Review Grade 4",
  ],
  "Lớp 5": [
    "Address & Hometown",
    "Future Plans (Going to)",
    "Holidays & Travel",
    "Health & Advice",
    "Free Time Activities",
    "Stories & Characters",
    "Means of Transport",
    "Environment Protection",
    "Comparatives & Superlatives",
    "Summer Review Grade 5",
  ],
};

const ENGLISH_BANK = [
  { q: "What color is the sky on a sunny day?", a: "Blue", c: ["Red", "Yellow", "Green"], e: "'Blue' nghĩa là màu xanh da trời." },
  { q: "How do you say 'Xin chào' in English?", a: "Hello", c: ["Goodbye", "Thank you", "Sorry"], e: "'Hello' dùng để chào hỏi (Xin chào)." },
  { q: "Which word means 'Con mèo'?", a: "Cat", c: ["Dog", "Bird", "Fish"], e: "'Cat' là con mèo; 'Dog' là con chó." },
  { q: "Five + Three = ?", a: "Eight", c: ["Seven", "Nine", "Ten"], e: "5 + 3 = 8, tiếng Anh số 8 là 'Eight'." },
  { q: "She ___ a student.", a: "is", c: ["am", "are", "be"], e: "Chủ ngữ ngôi thứ 3 số ít 'She' đi với động từ to be 'is'." },
  { q: "I ___ to school every morning.", a: "go", c: ["goes", "going", "went"], e: "Thì hiện tại đơn với chủ ngữ 'I' dùng động từ nguyên mẫu 'go'." },
  { q: "What is the opposite of 'Big'?", a: "Small", c: ["Tall", "Long", "Fast"], e: "'Big' (to) trái nghĩa với 'Small' (nhỏ)." },
  { q: "Which day comes after Monday?", a: "Tuesday", c: ["Sunday", "Wednesday", "Friday"], e: "Thứ tự các ngày: Monday (Thứ 2) -> Tuesday (Thứ 3)." },
  { q: "You use a ___ to write in your notebook.", a: "pen", c: ["chair", "table", "ruler"], e: "'Pen' là cái bút dùng để viết." },
  { q: "Yesterday, they ___ at the zoo.", a: "were", c: ["was", "are", "is"], e: "'Yesterday' là quá khứ đơn, chủ ngữ số nhiều 'they' dùng 'were'." },
  { q: "Can a bird fly? — Yes, it ___.", a: "can", c: ["can't", "is", "does"], e: "Câu hỏi bắt đầu bằng 'Can' trả lời khẳng định là 'Yes, it can'." },
  { q: "How many months are there in a year?", a: "Twelve", c: ["Ten", "Eleven", "Seven"], e: "Một năm có 12 tháng ('Twelve months')." },
  { q: "My mother's brother is my ___.", a: "uncle", c: ["aunt", "cousin", "grandfather"], e: "Anh/em trai của mẹ gọi là chú/cậu ('uncle')." },
  { q: "This book is ___ than that one.", a: "more interesting", c: ["interesting", "most interesting", "interestinger"], e: "Tính từ dài 'interesting' ở so sánh hơn dùng 'more interesting'." },
];

// ==========================================
// 4. KHOA HỌC (Lớp 3 - Lớp 5)
// ==========================================
const SCIENCE_TOPICS = {
  "Lớp 3": [
    "Cơ quan hô hấp",
    "Cơ quan tuần hoàn",
    "Cơ quan tiêu hóa",
    "Cơ quan thần kinh",
    "Các bộ phận của thực vật",
    "Thế giới động vật quanh ta",
    "Mặt Trời, Trái Đất và Mặt Trăng",
    "Thời tiết và các mùa",
    "Giữ gìn vệ sinh cá nhân",
    "Ôn tập Khoa học Lớp 3",
  ],
  "Lớp 4": [
    "Tính chất của nước",
    "Vòng tuần hoàn của nước",
    "Thành phần của không khí",
    "Ánh sáng và bóng tối",
    "Sự truyền âm thanh",
    "Nhiệt độ và sự truyền nhiệt",
    "Các nhóm chất dinh dưỡng",
    "Phòng tránh bệnh béo phì và suy dinh dưỡng",
    "Chuỗi thức ăn trong tự nhiên",
    "Ôn tập Khoa học Lớp 4",
  ],
  "Lớp 5": [
    "Sự sinh sản của thực vật có hoa",
    "Sự sinh sản của động vật",
    "Đặc điểm của đồng, sắt, nhôm",
    "Thủy tinh, nhựa và cao su",
    "Năng lượng mặt trời",
    "Năng lượng gió và nước chảy",
    "An toàn khi sử dụng điện",
    "Môi trường và tài nguyên thiên nhiên",
    "Bảo vệ đa dạng sinh học",
    "Ôn tập Khoa học Lớp 5",
  ],
};

const SCIENCE_BANK = [
  { q: "Cơ quan nào thực hiện trao đổi khí giữa cơ thể và môi trường?", a: "Phổi (cơ quan hô hấp)", c: ["Dạ dày", "Tim", "Thận"], e: "Phổi giúp lấy khí ô-xi và thải ra khí các-bô-níc." },
  { q: "Bộ phận nào của cây hút nước và muối khoáng từ đất?", a: "Rễ cây", c: ["Lá cây", "Hoa", "Quả"], e: "Rễ cây bám vào đất để hút nước và chất khoáng nuôi cây." },
  { q: "Quá trình cây xanh dùng ánh sáng mặt trời để tạo chất hữu cơ gọi là gì?", a: "Quang hợp", c: ["Hô hấp", "Thoát hơi nước", "Nảy mầm"], e: "Lá cây thực hiện quang hợp nhờ ánh sáng mặt trời và chất diệp lục." },
  { q: "Trái Đất quay một vòng quanh Mặt Trời mất khoảng bao lâu?", a: "1 năm (365 ngày)", c: ["1 ngày", "1 tháng", "1 tuần"], e: "Trái Đất quay quanh Mặt Trời hết 1 năm, tự quay quanh mình hết 1 ngày." },
  { q: "Khí nào chiếm tỉ lệ nhiều nhất trong không khí?", a: "Khí ni-tơ", c: ["Khí ô-xi", "Khí các-bô-níc", "Hơi nước"], e: "Không khí gồm khoảng 78% khí ni-tơ và 21% khí ô-xi." },
  { q: "Nước chuyển từ thể lỏng sang thể hơi gọi là hiện tượng gì?", a: "Bay hơi", c: ["Ngưng tụ", "Đông đặc", "Nóng chảy"], e: "Khi gặp nhiệt, nước lỏng bay hơi thành hơi nước." },
  { q: "Vật nào sau đây tự phát sáng?", a: "Mặt Trời", c: ["Mặt Trăng", "Quyển vở", "Chiếc gương"], e: "Mặt Trời là nguồn sáng tự nhiên; Mặt Trăng chỉ phản chiếu ánh sáng Mặt Trời." },
  { q: "Âm thanh truyền được qua những môi trường nào?", a: "Rắn, lỏng và khí", c: ["Chỉ chất khí", "Chỉ chân không", "Chỉ chất lỏng"], e: "Âm thanh truyền qua chất rắn, lỏng, khí và không truyền được trong chân không." },
  { q: "Nhóm chất nào cung cấp năng lượng chủ yếu cho cơ thể?", a: "Chất bột đường", c: ["Vi-ta-min", "Chất khoáng", "Nước"], e: "Chất bột đường (cơm, bánh mì, khoai...) cung cấp năng lượng chính." },
  { q: "Vật liệu nào cách điện an toàn?", a: "Nhựa khô và cao su", c: ["Đồng", "Sắt", "Nhôm"], e: "Nhựa và cao su không dẫn điện nên dùng làm vỏ bọc dây điện." },
  { q: "Nguồn năng lượng sạch, tái tạo được từ thiên nhiên là gì?", a: "Năng lượng mặt trời và gió", c: ["Than đá", "Dầu mỏ", "Khí đốt"], e: "Năng lượng mặt trời và gió là năng lượng tái tạo, ít gây ô nhiễm." },
];

// ==========================================
// 5. LỊCH SỬ (Lớp 4 - Lớp 5)
// ==========================================
const HISTORY_TOPICS = {
  "Lớp 4": [
    "Nước Văn Lang và Âu Lạc",
    "Khởi nghĩa Hai Bà Trưng (năm 40)",
    "Chiến thắng Bạch Đằng – Ngô Quyền (938)",
    "Đinh Bộ Lĩnh dẹp loạn 12 sứ quân",
    "Lý Công Uẩn dời đô về Thăng Long (1010)",
    "Nhà Trần và 3 lần kháng chiến chống Mông-Nguyên",
    "Chiến thắng Chi Lăng – Lê Lợi",
    "Quang Trung đại phá quân Thanh (1789)",
    "Văn hóa thời Lý – Trần – Hậu Lê",
    "Ôn tập Lịch sử Lớp 4",
  ],
  "Lớp 5": [
    "Phong trào Cần Vương và Trương Định",
    "Nguyễn Tất Thành ra đi tìm đường cứu nước (1911)",
    "Đảng Cộng sản Việt Nam ra đời (1930)",
    "Cách mạng tháng Tám thành công (1945)",
    "Chiến thắng Việt Bắc thu – đông 1947",
    "Chiến thắng Điện Biên Phủ (1954)",
    "Phong trào Đồng khởi Bến Tre",
    "Chiến dịch Hồ Chí Minh lịch sử (1975)",
    "Xây dựng đất nước và công cuộc Đổi mới",
    "Ôn tập Lịch sử Lớp 5",
  ],
};

const HISTORY_BANK = [
  { q: "Vị vua đầu tiên lập nên nhà nước Văn Lang là ai?", a: "Vua Hùng", c: ["An Dương Vương", "Ngô Quyền", "Lý Thái Tổ"], e: "Các Vua Hùng dựng nước Văn Lang, đóng đô ở Phong Châu (Phú Thọ)." },
  { q: "Hai Bà Trưng phất cờ khởi nghĩa vào năm nào?", a: "Năm 40", c: ["Năm 938", "Năm 1010", "Năm 1789"], e: "Mùa xuân năm 40, Hai Bà Trưng khởi nghĩa đánh đuổi quân Đông Hán." },
  { q: "Ai là người chỉ huy trận Bạch Đằng năm 938 đánh thắng quân Nam Hán?", a: "Ngô Quyền", c: ["Lê Hoàn", "Trần Hưng Đạo", "Đinh Bộ Lĩnh"], e: "Ngô Quyền dùng kế đóng cọc gỗ nhọn dưới sông Bạch Đằng năm 938." },
  { q: "Năm 1010, vua Lý Thái Tổ quyết định dời đô từ Hoa Lư về đâu?", a: "Đại La (Thăng Long)", c: ["Cổ Loa", "Phú Xuân", "Lam Sơn"], e: "Vua Lý Thái Tổ dời đô ra Đại La và đổi tên thành Thăng Long." },
  { q: "Hội nghị Diên Hồng diễn ra dưới triều đại nào?", a: "Nhà Trần", c: ["Nhà Lý", "Nhà Đinh", "Nhà Nguyễn"], e: "Vua Trần mở Hội nghị Diên Hồng hỏi ý các bô lão quyết tâm đánh giặc Nguyên." },
  { q: "Người anh hùng áo vải đại phá 29 vạn quân Thanh năm 1789 là ai?", a: "Quang Trung (Nguyễn Huệ)", c: ["Lê Lợi", "Nguyễn Trãi", "Lý Thường Kiệt"], e: "Vua Quang Trung hành quân thần tốc đại phá quân Thanh dịp Tết Kỷ Dậu 1789." },
  { q: "Nguyễn Tất Thành rời Bến Nhà Rồng ra đi tìm đường cứu nước vào năm nào?", a: "Năm 1911", c: ["Năm 1930", "Năm 1945", "Năm 1954"], e: "Ngày 5/6/1911, Nguyễn Tất Thành lên tàu Đô đốc La-tu-sơ Tơ-rê-vin." },
  { q: "Ngày 2/9/1945 tại Quảng trường Ba Đình diễn ra sự kiện trọng đại nào?", a: "Bác Hồ đọc Tuyên ngôn Độc lập", c: ["Chiến thắng Điện Biên Phủ", "Giải phóng miền Nam", "Thành lập Đảng"], e: "Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hòa." },
  { q: "Chiến thắng Điện Biên Phủ 'lừng lẫy năm châu, chấn động địa cầu' diễn ra năm nào?", a: "Năm 1954", c: ["Năm 1945", "Năm 1968", "Năm 1975"], e: "Ngày 7/5/1954, quân dân ta giành toàn thắng tại tập đoàn cứ điểm Điện Biên Phủ." },
  { q: "Ngày giải phóng hoàn toàn miền Nam, thống nhất đất nước là ngày nào?", a: "30/4/1975", c: ["19/8/1945", "2/9/1945", "7/5/1954"], e: "Chiến dịch Hồ Chí Minh toàn thắng vào trưa ngày 30/4/1975." },
];

// ==========================================
// 6. ĐỊA LÝ (Lớp 4 - Lớp 5)
// ==========================================
const GEOGRAPHY_TOPICS = {
  "Lớp 4": [
    "Dãy núi Hoàng Liên Sơn",
    "Trung du Bắc Bộ",
    "Thiên nhiên vùng Tây Nguyên",
    "Con người và sản xuất ở Tây Nguyên",
    "Đồng bằng Bắc Bộ",
    "Thủ đô Hà Nội",
    "Đồng bằng Nam Bộ",
    "Thành phố Hồ Chí Minh",
    "Dải đồng bằng Duyên hải miền Trung",
    "Biển Đông và các hải đảo Việt Nam",
  ],
  "Lớp 5": [
    "Vị trí địa lý Việt Nam",
    "Địa hình và khoáng sản",
    "Khí hậu nhiệt đới ẩm gió mùa",
    "Sông ngòi Việt Nam",
    "Dân số và các dân tộc Việt Nam",
    "Nông nghiệp và lâm nghiệp",
    "Công nghiệp và giao thông vận tải",
    "Châu Á và các nước láng giềng",
    "Châu Âu và Châu Mỹ",
    "Châu Phi, Châu Đại Dương và Đại dương",
  ],
};

const GEOGRAPHY_BANK = [
  { q: "Đỉnh núi nào cao nhất Việt Nam nằm trên dãy Hoàng Liên Sơn?", a: "Phan-xi-păng", c: ["Ngọc Linh", "Bà Đen", "Lang Biang"], e: "Đỉnh Phan-xi-păng cao 3.143 m, được mệnh danh là 'Nóc nhà Đông Dương'." },
  { q: "Vùng Tây Nguyên có đặc điểm địa hình nổi bật nào?", a: "Các cao nguyên xếp tầng", c: ["Đồng bằng thấp phẳng", "Quần đảo san hô", "Bãi bồi ven biển"], e: "Tây Nguyên gồm các cao nguyên rộng lớn như Kon Tum, Pleiku, Đắk Lắk, Lâm Viên." },
  { q: "Cây công nghiệp lâu năm nổi tiếng nhất ở Tây Nguyên là gì?", a: "Cà phê", c: ["Lúa nước", "Đay", "Cây sú vẹt"], e: "Đất đỏ ba-zan ở Tây Nguyên rất thích hợp trồng cà phê, hồ tiêu, cao su." },
  { q: "Đồng bằng nào là vựa lúa lớn nhất cả nước?", a: "Đồng bằng Nam Bộ", c: ["Đồng bằng Bắc Bộ", "Đồng bằng Thanh Hóa", "Trung du Bắc Bộ"], e: "Đồng bằng Nam Bộ rộng lớn và màu mỡ nhất, là vựa lúa và trái cây số 1 Việt Nam." },
  { q: "Thành phố nào là thủ đô của nước Cộng hòa Xã hội Chủ nghĩa Việt Nam?", a: "Hà Nội", c: ["Thành phố Hồ Chí Minh", "Đà Nẵng", "Hải Phòng"], e: "Hà Nội là thủ đô ngàn năm văn hiến nằm ở trung tâm Đồng bằng Bắc Bộ." },
  { q: "Việt Nam nằm ở khu vực nào của châu Á?", a: "Đông Nam Á", c: ["Nam Á", "Tây Á", "Đông Bắc Á"], e: "Việt Nam nằm trên bán đảo Đông Dương thuộc khu vực Đông Nam Á." },
  { q: "Khí hậu nước ta có tính chất chung là gì?", a: "Nhiệt đới ẩm gió mùa", c: ["Ôn đới lục địa", "Hàn đới", "Hoang mạc khô hạn"], e: "Nước ta có khí hậu nhiệt đới ẩm gió mùa, nóng ẩm và mưa nhiều theo mùa." },
  { q: "Hai quần đảo xa bờ lớn của Việt Nam trên Biển Đông là gì?", a: "Hoàng Sa và Trường Sa", c: ["Cát Bà và Cô Tô", "Phú Quốc và Côn Đảo", "Lý Sơn và Phú Quý"], e: "Quần đảo Hoàng Sa (Đà Nẵng) và Trường Sa (Khánh Hòa) thuộc chủ quyền Việt Nam." },
  { q: "Châu lục nào có diện tích và dân số lớn nhất thế giới?", a: "Châu Á", c: ["Châu Âu", "Châu Phi", "Châu Đại Dương"], e: "Châu Á là châu lục rộng lớn nhất và đông dân nhất Trái Đất." },
  { q: "Đại dương nào có diện tích lớn nhất trên Trái Đất?", a: "Thái Bình Dương", c: ["Đại Tây Dương", "Ấn Độ Dương", "Bắc Băng Dương"], e: "Thái Bình Dương rộng nhất và sâu nhất trong 4 đại dương." },
];

function buildLessonsPayload() {
  const rows = [];

  for (const gradeCfg of GRADES) {
    const grade = gradeCfg.grade;
    for (const subjectId of gradeCfg.subjectIds) {
      let topicList = [];
      if (subjectId === "math") topicList = MATH_TOPICS[grade];
      else if (subjectId === "vietnamese") topicList = VIETNAMESE_TOPICS[grade];
      else if (subjectId === "english") topicList = ENGLISH_TOPICS[grade];
      else if (subjectId === "science") topicList = SCIENCE_TOPICS[grade];
      else if (subjectId === "history") topicList = HISTORY_TOPICS[grade];
      else if (subjectId === "geography") topicList = GEOGRAPHY_TOPICS[grade];

      for (let i = 0; i < 10; i++) {
        const topicTitle = topicList[i] || `Bài ${i + 1}`;
        const section = getSectionForIndex(subjectId, i);
        let questions = [];

        if (subjectId === "math") {
          questions = generateMathQuestions(grade, i);
        } else if (subjectId === "vietnamese") {
          questions = generateSubjectQuestions("Tiếng Việt", topicTitle, VIETNAMESE_BANK, i);
        } else if (subjectId === "english") {
          questions = generateSubjectQuestions("Tiếng Anh", topicTitle, ENGLISH_BANK, i);
        } else if (subjectId === "science") {
          questions = generateSubjectQuestions("Khoa học", topicTitle, SCIENCE_BANK, i);
        } else if (subjectId === "history") {
          questions = generateSubjectQuestions("Lịch sử", topicTitle, HISTORY_BANK, i);
        } else if (subjectId === "geography") {
          questions = generateSubjectQuestions("Địa lý", topicTitle, GEOGRAPHY_BANK, i);
        }

        rows.push({
          title: `Bài ${i + 1}: ${topicTitle}`,
          subject_id: subjectId,
          grade,
          reward_xp: 100 + i * 10,
          stars: 0,
          unlocked: true,
          badge: `🏅 ${topicTitle.slice(0, 28)}`,
          description: `${grade} • Chuyên đề: ${topicTitle} (10 câu hỏi trắc nghiệm có giải thích).`,
          content: {
            intro: `Chào mừng bé đến với bài "${topicTitle}" (${grade}). Hãy hoàn thành 10 câu hỏi để nhận XP nhé!`,
            section,
            questions,
          },
        });
      }
    }
  }

  return rows;
}

async function seed() {
  const targetLessons = buildLessonsPayload();
  console.log(`Chuẩn bị import ${targetLessons.length} bài học (${targetLessons.length * 10} câu hỏi)...`);

  const { data: existingRows, error: fetchError } = await supabase
    .from("lessons")
    .select("id, grade, subject_id, title");

  if (fetchError) {
    console.error("Lỗi khi đọc bảng lessons:", fetchError);
    process.exit(1);
  }

  const existingMap = new Map(
    (existingRows || []).map((r) => [`${r.grade}::${r.subject_id}::${r.title}`, r.id]),
  );

  const toInsert = [];
  const toUpdate = [];

  for (const lesson of targetLessons) {
    const key = `${lesson.grade}::${lesson.subject_id}::${lesson.title}`;
    const existingId = existingMap.get(key);
    if (existingId) {
      toUpdate.push({ id: existingId, ...lesson });
    } else {
      toInsert.push(lesson);
    }
  }

  const BATCH_SIZE = 50;
  for (let i = 0; i < toInsert.length; i += BATCH_SIZE) {
    const chunk = toInsert.slice(i, i + BATCH_SIZE);
    const { error } = await supabase.from("lessons").insert(chunk);
    if (error) {
      console.error("Lỗi insert batch:", error);
      process.exit(1);
    }
  }

  for (const row of toUpdate) {
    const { id, ...fields } = row;
    const { error } = await supabase.from("lessons").update(fields).eq("id", id);
    if (error) {
      console.error(`Lỗi update bài ${id}:`, error);
      process.exit(1);
    }
  }

  console.log(`Hoàn tất! Đã thêm mới ${toInsert.length} bài, cập nhật ${toUpdate.length} bài.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
