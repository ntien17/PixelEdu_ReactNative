require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});

const supabase = require("../config/supabase");
const { GRADES } = require("../constants/curriculum");
const {
  VIETNAMESE_BANK,
  ENGLISH_BANK,
  SCIENCE_BANK,
  HISTORY_BANK,
  GEOGRAPHY_BANK,
} = require("./curriculumBanks");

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

function generateMathQuestions(grade, lessonIdx, section) {
  const gradeNum = Number(grade.replace("Lớp ", ""));
  const questions = [];

  for (let q = 0; q < 10; q++) {
    const id = q + 1;
    const seed = lessonIdx * 10 + q + 1;
    let question = "";
    let answer = "";
    let candidates = [];
    let explanation = "";

    // Tăng độ khó theo mục học tập (vẫn trong chương trình Tiểu học)
    if (section === "advanced_review" && q >= 6) {
      if (gradeNum === 1) {
        const a = (q % 4) + 3;
        const b = (q % 3) + 2;
        const total = a + b + 2;
        question = `Tìm số thích hợp điền vào chỗ trống: ${a} + ? = ${total}`;
        answer = `${b + 2}`;
        candidates = [`${b + 1}`, `${b + 3}`, `${total}`];
        explanation = `Lấy ${total} - ${a} = ${b + 2}, nên ${a} + ${b + 2} = ${total}.`;
      } else if (gradeNum === 2) {
        const a = 24 + q * 2;
        const b = 12 + (q % 4);
        const c = 5 + (q % 3);
        const res = a + b - c;
        question = `Một cửa hàng buổi sáng bán ${a} quyển vở, buổi chiều bán thêm ${b} quyển rồi trả lại kho ${c} quyển bị nhăn. Cửa hàng đã bán tất cả bao nhiêu quyển?`;
        answer = `${res} quyển`;
        candidates = [`${res + c} quyển`, `${res - 2} quyển`, `${a + b + c} quyển`];
        explanation = `Tính lần lượt: ${a} + ${b} - ${c} = ${res} quyển vở.`;
      } else if (gradeNum === 3) {
        const perBag = (q % 3) + 4;
        const bags = (q % 3) + 3;
        const extra = (q % 4) + 2;
        const res = perBag * bags + extra;
        question = `Có ${bags} túi kẹo, mỗi túi có ${perBag} viên, và thêm ${extra} viên rời bên ngoài. Có tất cả bao nhiêu viên kẹo?`;
        answer = `${res} viên`;
        candidates = [`${perBag * bags} viên`, `${res + perBag} viên`, `${perBag + bags + extra} viên`];
        explanation = `Số kẹo trong ${bags} túi là ${perBag} × ${bags} = ${perBag * bags}. Cộng thêm ${extra} viên được ${res} viên.`;
      } else if (gradeNum === 4) {
        const rong = (q % 4) + 4;
        const dai = rong + 4;
        const dt = dai * rong;
        question = `Hình chữ nhật có chiều rộng ${rong} cm, chiều dài hơn chiều rộng 4 cm. Diện tích hình chữ nhật là:`;
        answer = `${dt} cm²`;
        candidates = [`${(dai + rong) * 2} cm²`, `${dt + 4} cm²`, `${rong * rong} cm²`];
        explanation = `Chiều dài = ${rong} + 4 = ${dai} cm. Diện tích = ${dai} × ${rong} = ${dt} cm².`;
      } else {
        const gia = 120000 + (q % 3) * 40000;
        const giamPct = 10 + (q % 2) * 10;
        const conLai = gia - (gia * giamPct) / 100;
        question = `Một chiếc cặp giá ${gia.toLocaleString("vi-VN")} đồng được giảm giá ${giamPct}%. Sau khi giảm giá chiếc cặp còn bao nhiêu tiền?`;
        answer = `${conLai.toLocaleString("vi-VN")} đồng`;
        candidates = [
          `${((gia * giamPct) / 100).toLocaleString("vi-VN")} đồng`,
          `${(conLai + 10000).toLocaleString("vi-VN")} đồng`,
          `${(gia - giamPct * 100).toLocaleString("vi-VN")} đồng`,
        ];
        explanation = `Số tiền được giảm = ${gia} × ${giamPct}% = ${(gia * giamPct) / 100} đồng. Còn lại ${conLai} đồng.`;
      }

      questions.push({
        id,
        question,
        options: makeOptions(answer, candidates),
        answer,
        explanation,
      });
      continue;
    }

    if (section === "basic_review" && q >= 7) {
      if (gradeNum === 1) {
        const a = (q % 5) + 4;
        const b = (q % 3) + 2;
        const c = (q % 3) + 1;
        const res = a + b - c;
        question = `Tính: ${a} + ${b} - ${c} = ?`;
        answer = `${res}`;
        candidates = [res + 1, Math.max(0, res - 1), res + 2];
        explanation = `Tính từ trái sang phải: ${a} + ${b} = ${a + b}, rồi ${a + b} - ${c} = ${res}.`;
      } else if (gradeNum === 2) {
        const factor = (q % 3) + 2;
        const mul = (q % 4) + 3;
        const extra = (q % 5) + 4;
        const res = factor * mul + extra;
        question = `Tính: ${factor} × ${mul} + ${extra} = ?`;
        answer = `${res}`;
        candidates = [res + factor, res - 2, factor * (mul + extra)];
        explanation = `Nhân trước cộng sau: ${factor} × ${mul} = ${factor * mul}, cộng ${extra} = ${res}.`;
      } else if (gradeNum === 3) {
        const a = (q % 4) + 3;
        const b = (q % 3) + 2;
        const c = (q % 3) + 4;
        const res = (a + b) * c;
        question = `Tính giá trị biểu thức: (${a} + ${b}) × ${c} = ?`;
        answer = `${res}`;
        candidates = [a + b * c, res + c, Math.max(1, res - c)];
        explanation = `Tính trong ngoặc trước: ${a} + ${b} = ${a + b}, rồi ${a + b} × ${c} = ${res}.`;
      } else if (gradeNum === 4) {
        const kg = (q % 4) + 2;
        const g = (q % 3) * 100 + 250;
        const res = kg * 1000 + g;
        question = `Đổi đơn vị: ${kg} kg ${g} g = ... g?`;
        answer = `${res} g`;
        candidates = [`${kg * 100 + g} g`, `${res + 100} g`, `${kg + g} g`];
        explanation = `1 kg = 1.000 g nên ${kg} kg ${g} g = ${kg * 1000} + ${g} = ${res} g.`;
      } else {
        const m = (q % 4) + 2;
        const cm = (q % 5) * 10 + 15;
        const res = (m + cm / 100).toFixed(2);
        question = `Viết số đo sau dưới dạng số thập phân: ${m} m ${cm} cm = ... m?`;
        answer = `${res} m`;
        candidates = [`${m}.${cm + 10} m`, `${(m + cm / 10).toFixed(1)} m`, `${m * 100 + cm} m`];
        explanation = `1 cm = 0,01 m nên ${cm} cm = ${(cm / 100).toFixed(2)} m. Vậy kết quả là ${res} m.`;
      }

      questions.push({
        id,
        question,
        options: makeOptions(answer, candidates),
        answer,
        explanation,
      });
      continue;
    }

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
          { q: "Hình nào có 4 cạnh dài bằng nhau?", a: "Hình vuông", c: ["Hình tam giác", "Hình tròn", "Hình thoi dẹt"], e: "Hình vuông có 4 góc vuông và 4 cạnh dài bằng nhau." },
          { q: "Bánh xe đạp có dạng hình gì?", a: "Hình tròn", c: ["Hình vuông", "Hình tam giác", "Hình chữ nhật"], e: "Bánh xe lăn tròn đều nên có dạng hình tròn." },
          { q: "Mặt bảng lớp học thường có dạng hình gì?", a: "Hình chữ nhật", c: ["Hình tròn", "Hình tam giác", "Hình ngôi sao"], e: "Bảng lớp có 2 cạnh dài và 2 cạnh ngắn bằng nhau từng cặp." },
          { q: "Biển báo giao thông hình 3 cạnh thuộc dạng hình gì?", a: "Hình tam giác", c: ["Hình vuông", "Hình tròn", "Hình chữ nhật"], e: "Hình có 3 cạnh khép kín là hình tam giác." },
          { q: "Mặt đồng hồ treo tường hình tròn không có đặc điểm nào sau đây?", a: "Có 4 góc vuông", c: ["Đường viền cong khép kín", "Không có cạnh thẳng", "Lăn được"], e: "Hình tròn không có cạnh thẳng và không có góc." },
          { q: "Hình vuông có tất cả bao nhiêu cạnh?", a: "4 cạnh", c: ["3 cạnh", "5 cạnh", "6 cạnh"], e: "Mỗi hình vuông gồm đúng 4 cạnh bằng nhau." },
          { q: "Hình tam giác có bao nhiêu đỉnh?", a: "3 đỉnh", c: ["2 đỉnh", "4 đỉnh", "5 đỉnh"], e: "Hình tam giác có 3 cạnh và 3 đỉnh." },
          { q: "Chiếc khăn tay vuông vắn có dạng hình gì?", a: "Hình vuông", c: ["Hình tròn", "Hình tam giác", "Hình bầu dục"], e: "Khăn tay có 4 cạnh đều nhau tạo thành hình vuông." },
          { q: "Trong các hình sau, hình nào lăn được dễ dàng nhất?", a: "Hình tròn", c: ["Hình vuông", "Hình tam giác", "Hình chữ nhật"], e: "Hình tròn có đường bao cong đều nên lăn được dễ dàng." },
        ];
        const pick = shapes[q % shapes.length];
        question = pick.q;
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
          { q: "Góc nào nhỏ hơn góc vuông?", a: "Góc nhọn", c: ["Góc tù", "Góc bẹt", "Góc vuông"], e: "Góc nhọn có số đo lớn hơn 0° và nhỏ hơn 90°." },
          { q: "Góc bẹt bằng mấy lần góc vuông?", a: "2 lần góc vuông", c: ["1 lần góc vuông", "3 lần góc vuông", "4 lần góc vuông"], e: "Góc bẹt có số đo 180° = 2 × 90°." },
          { q: "Góc nào lớn hơn góc vuông nhưng nhỏ hơn góc bẹt?", a: "Góc tù", c: ["Góc nhọn", "Góc vuông", "Góc không"], e: "Góc tù lớn hơn 90° và nhỏ hơn 180°." },
          { q: "Hai đường thẳng vuông góc tạo thành mấy góc vuông?", a: "4 góc vuông", c: ["1 góc vuông", "2 góc vuông", "3 góc vuông"], e: "Hai đường thẳng cắt nhau vuông góc tạo thành 4 góc vuông." },
          { q: "Hai đường thẳng song song với nhau thì có đặc điểm gì?", a: "Không bao giờ cắt nhau", c: ["Luôn cắt nhau tại 1 điểm", "Tạo thành góc nhọn", "Vuông góc với nhau"], e: "Hai đường thẳng song song kéo dài mãi cũng không cắt nhau." },
          { q: "Góc vuông có số đo bằng bao nhiêu độ?", a: "90°", c: ["45°", "60°", "180°"], e: "Mỗi góc vuông luôn có số đo đúng 90°." },
          { q: "Hình chữ nhật có mấy cặp cạnh song song với nhau?", a: "2 cặp cạnh", c: ["1 cặp cạnh", "3 cặp cạnh", "4 cặp cạnh"], e: "Hai chiều dài song song với nhau và hai chiều rộng song song với nhau." },
          { q: "Khi đồng hồ chỉ đúng 3 giờ, kim giờ và kim phút tạo thành góc gì?", a: "Góc vuông", c: ["Góc nhọn", "Góc tù", "Góc bẹt"], e: "Lúc 3 giờ, kim phút chỉ số 12 và kim giờ chỉ số 3 tạo góc 90° (góc vuông)." },
          { q: "Khi đồng hồ chỉ đúng 6 giờ, kim giờ và kim phút tạo thành góc gì?", a: "Góc bẹt", c: ["Góc vuông", "Góc nhọn", "Góc tù"], e: "Lúc 6 giờ, hai kim thẳng hàng tạo thành góc 180° (góc bẹt)." },
          { q: "Khi đồng hồ chỉ đúng 2 giờ, kim giờ và kim phút tạo thành góc gì?", a: "Góc nhọn", c: ["Góc vuông", "Góc tù", "Góc bẹt"], e: "Lúc 2 giờ, góc giữa hai kim nhỏ hơn 90° nên là góc nhọn." },
        ];
        const pick = angles[q % angles.length];
        question = pick.q;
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

function rotateList(arr, offset) {
  if (arr.length === 0) return [];
  const shift = ((offset % arr.length) + arr.length) % arr.length;
  return arr.slice(shift).concat(arr.slice(0, shift));
}

function generateSubjectQuestions(grade, section, bank, lessonIdx) {
  const gradeNum = Number(grade.replace("Lớp ", ""));
  const tierPriority = {
    new_lesson: ["new_lesson", "basic_review", "summer_review", "advanced_review"],
    basic_review: ["basic_review", "new_lesson", "advanced_review", "summer_review"],
    advanced_review: ["advanced_review", "basic_review", "summer_review", "new_lesson"],
    summer_review: ["summer_review", "advanced_review", "basic_review", "new_lesson"],
  }[section] || ["new_lesson", "basic_review", "advanced_review", "summer_review"];

  const orderedPool = [];
  const seen = new Set();

  // Ưu tiên đúng lớp & đúng độ khó section trước, sau đó mở rộng dần để đủ 10 câu không trùng
  for (const tier of tierPriority) {
    const gradeMatched = rotateList(
      bank.filter(
        (item) =>
          item.tier === tier &&
          gradeNum >= (item.minGrade || 1) &&
          gradeNum <= (item.maxGrade || 5),
      ),
      lessonIdx * 3,
    );
    for (const item of gradeMatched) {
      if (!seen.has(item.q)) {
        seen.add(item.q);
        orderedPool.push(item);
      }
    }
  }

  for (const tier of tierPriority) {
    const rest = rotateList(
      bank.filter((item) => item.tier === tier),
      lessonIdx * 3,
    );
    for (const item of rest) {
      if (!seen.has(item.q)) {
        seen.add(item.q);
        orderedPool.push(item);
      }
    }
  }

  return orderedPool.slice(0, 10).map((item, q) => ({
    id: q + 1,
    question: item.q,
    options: makeOptions(item.a, item.c),
    answer: item.a,
    explanation: item.e,
  }));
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
          questions = generateMathQuestions(grade, i, section);
        } else if (subjectId === "vietnamese") {
          questions = generateSubjectQuestions(grade, section, VIETNAMESE_BANK, i);
        } else if (subjectId === "english") {
          questions = generateSubjectQuestions(grade, section, ENGLISH_BANK, i);
        } else if (subjectId === "science") {
          questions = generateSubjectQuestions(grade, section, SCIENCE_BANK, i);
        } else if (subjectId === "history") {
          questions = generateSubjectQuestions(grade, section, HISTORY_BANK, i);
        } else if (subjectId === "geography") {
          questions = generateSubjectQuestions(grade, section, GEOGRAPHY_BANK, i);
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

  const forceUpdate = process.argv.includes("--force");

  const BATCH_SIZE = 50;
  for (let i = 0; i < toInsert.length; i += BATCH_SIZE) {
    const chunk = toInsert.slice(i, i + BATCH_SIZE);
    const { error } = await supabase.from("lessons").insert(chunk);
    if (error) {
      console.error("Lỗi insert batch:", error);
      process.exit(1);
    }
  }

  let updatedCount = 0;
  if (!forceUpdate) {
    console.log(
      `Chế độ mặc định (chỉ thêm mới): bỏ qua ${toUpdate.length} bài đã tồn tại. Dùng --force nếu muốn ghi đè nội dung.`,
    );
  } else if (toUpdate.length > 0) {
    const updateIds = toUpdate.map((r) => r.id);
    const { data: attemptRefs } = await supabase
      .from("lesson_attempts")
      .select("lesson_id")
      .in("lesson_id", updateIds);
    const lessonsWithAttempts = new Set(
      (attemptRefs || []).map((a) => a.lesson_id),
    );

    for (const row of toUpdate) {
      if (lessonsWithAttempts.has(row.id)) {
        console.warn(
          `⚠️ Cảnh báo: Bài "${row.title}" (${row.id}) đã có dữ liệu lesson_attempts — chỉ cập nhật description & content, giữ nguyên stars/unlocked/reward_xp/badge.`,
        );
      }

      // Khi --force chỉ cập nhật nội dung, không đụng stars, unlocked, reward_xp, badge
      const safeFields = {
        description: row.description,
        content: row.content,
      };

      let lastError = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        const { error } = await supabase
          .from("lessons")
          .update(safeFields)
          .eq("id", row.id);
        if (!error) {
          lastError = null;
          updatedCount += 1;
          break;
        }
        lastError = error;
        await new Promise((r) => setTimeout(r, 400 * attempt));
      }
      if (lastError) {
        console.error(`Lỗi update bài ${row.id}:`, lastError);
        process.exit(1);
      }
    }
  }

  console.log(`Hoàn tất! Đã thêm mới ${toInsert.length} bài, cập nhật ${updatedCount} bài.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
