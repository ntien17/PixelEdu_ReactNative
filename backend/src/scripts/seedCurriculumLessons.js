require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});

const supabase = require("../config/supabase");
const { GRADES } = require("../constants/curriculum");

const LESSONS_PER_SUBJECT = 46; // 46 * 22 = 1,012 lessons (~1,000 lessons)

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
  const shift = (String(correct).length + arr[1].length) % 4;
  return arr.slice(shift).concat(arr.slice(0, shift));
}

function getSectionForIndex(subjectId, idx) {
  if (subjectId === "english") {
    if (idx < 14) return "new_lesson";
    if (idx < 28) return "basic_review";
    if (idx < 38) return "advanced_review";
    return "summer_review";
  }
  if (idx < 16) return "new_lesson";
  if (idx < 32) return "basic_review";
  if (idx < 42) return "advanced_review";
  return "summer_review";
}

// ==========================================
// 1. TOÁN (Lớp 1 - Lớp 5)
// ==========================================
const MATH_BASE_TOPICS = {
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
    "Giải toán có lời văn cơ bản",
    "Tách gộp số trong phạm vi 10",
    "Cộng trừ không nhớ phạm vi 100",
    "Đo độ dài bằng xăng-ti-mét",
    "Các ngày trong tuần lễ",
    "Bài toán nhiều hơn, ít hơn",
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
    "Giải toán nhiều hơn, ít hơn",
    "Đường thẳng, đường cong và đường gấp khúc",
    "Xem giờ và phút trên đồng hồ",
    "Tiền Việt Nam và mua bán đơn giản",
    "Số tròn trăm và phép cộng trừ",
    "Tìm thành phần chưa biết trong phép tính",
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
    "Góc vuông và góc không vuông",
    "Số La Mã cơ bản",
    "Đơn vị đo thời gian (tháng, năm)",
    "Tính giá trị biểu thức số",
    "Gấp một số lên nhiều lần, giảm đi một số lần",
    "So sánh số lớn gấp mấy lần số bé",
  ],
  "Lớp 4": [
    "Số tự nhiên đến hàng triệu",
    "Phép cộng, trừ số có nhiều chữ số",
    "Phép nhân với số có hai chữ số",
    "Phép chia cho số có hai chữ số",
    "Tìm số trung bình cộng",
    "Góc nhọn, góc tù, góc bẹt",
    "Khái niệm và rút gọn phân số",
    "Phép cộng và phép trừ phân số",
    "Phép nhân và phép chia phân số",
    "Diện tích hình bình hành và hình thoi",
    "Tìm hai số khi biết tổng và hiệu",
    "Dấu hiệu chia hết cho 2, 3, 5, 9",
    "Đơn vị đo khối lượng (yến, tạ, tấn)",
    "Đơn vị đo diện tích (dm², m², km²)",
    "Tìm phân số của một số",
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
    "Tìm hai số khi biết tổng và tỉ số",
    "Tìm hai số khi biết hiệu và tỉ số",
    "Đổi đơn vị đo thời gian và số đo thập phân",
    "Diện tích xung quanh, toàn phần hình hộp",
    "Toán chuyển động cùng chiều và ngược chiều",
  ],
};

function generateMathQuestions(grade, lessonIdx) {
  const gradeNum = Number(grade.replace("Lớp ", ""));
  const questions = [];

  for (let q = 0; q < 10; q++) {
    const id = q + 1;
    const seed = lessonIdx * 13 + q * 7 + gradeNum * 5;
    const mode = (lessonIdx + q) % 9;
    let question = "";
    let answer = "";
    let candidates = [];
    let explanation = "";

    if (gradeNum === 1) {
      if (mode <= 2) {
        const a = (seed % 9) + 1;
        const b = ((seed * 3) % 9) + 1;
        const sum = a + b;
        question = `Tính nhẩm: ${a} + ${b} = ?`;
        answer = `${sum}`;
        candidates = [sum + 1, Math.max(0, sum - 1), sum + 2, sum + 3];
        explanation = `Đếm thêm ${b} đơn vị từ ${a}: ${a} + ${b} = ${sum}.`;
      } else if (mode <= 4) {
        const b = (seed % 7) + 1;
        const a = b + (seed % 9) + 1;
        const diff = a - b;
        question = `Tính nhẩm: ${a} - ${b} = ?`;
        answer = `${diff}`;
        candidates = [diff + 1, diff + 2, Math.max(0, diff - 1), diff + 3];
        explanation = `Lấy ${a} bớt đi ${b} còn ${diff}.`;
      } else if (mode === 5) {
        const a = (seed % 16) + 2;
        const b = a + (q % 3) + 1;
        question = `Số nào lớn hơn trong hai số ${a} và ${b}?`;
        answer = `${b}`;
        candidates = [`${a}`, "Bằng nhau", `${b + 2}`];
        explanation = `Số ${b} đứng sau ${a} nên ${b} > ${a}.`;
      } else if (mode === 6) {
        const hour = (seed % 11) + 1;
        question = `Kim ngắn chỉ số ${hour}, kim dài chỉ số 12 là mấy giờ?`;
        answer = `${hour} giờ`;
        candidates = [`${hour + 1} giờ`, "12 giờ", `${Math.max(1, hour - 1)} giờ`];
        explanation = `Kim dài chỉ 12 là giờ đúng, kim ngắn chỉ ${hour} nên là ${hour} giờ.`;
      } else if (mode === 7) {
        const a = ((seed % 4) + 1) * 10;
        const b = ((q % 4) + 1) * 10;
        question = `Tính nhanh: ${a} + ${b} = ?`;
        answer = `${a + b}`;
        candidates = [a + b + 10, Math.max(10, a + b - 10), a + b + 5];
        explanation = `${a / 10} chục + ${b / 10} chục = ${(a + b) / 10} chục = ${a + b}.`;
      } else {
        const a = (seed % 6) + 2;
        const b = (q % 5) + 1;
        question = `An có ${a} viên bi, Bình cho thêm ${b} viên bi. An có tất cả bao nhiêu viên bi?`;
        answer = `${a + b} viên bi`;
        candidates = [`${a + b + 1} viên bi`, `${Math.max(1, a + b - 1)} viên bi`, `${a} viên bi`];
        explanation = `Số bi An có tất cả là ${a} + ${b} = ${a + b} viên bi.`;
      }
    } else if (gradeNum === 2) {
      if (mode <= 2) {
        const a = 24 + (seed % 50);
        const b = 13 + (seed % 25);
        const res = mode === 0 ? a + b : a - b;
        question = `Tính: ${a} ${mode === 0 ? "+" : "-"} ${b} = ?`;
        answer = `${res}`;
        candidates = [res + 10, res - 10, res + 1, res - 1];
        explanation = `Thực hiện tính từ hàng đơn vị sang hàng chục: ${a} ${mode === 0 ? "+" : "-"} ${b} = ${res}.`;
      } else if (mode <= 4) {
        const f = (seed % 4) + 2;
        const m = (q % 8) + 2;
        question = `Tính theo bảng nhân: ${f} × ${m} = ?`;
        answer = `${f * m}`;
        candidates = [f * m + f, f * m - f, f * m + 2];
        explanation = `Theo bảng nhân ${f}: ${f} × ${m} = ${f * m}.`;
      } else if (mode <= 6) {
        const d = (seed % 4) + 2;
        const quo = (q % 8) + 2;
        question = `Tính theo bảng chia: ${d * quo} : ${d} = ?`;
        answer = `${quo}`;
        candidates = [quo + 1, quo + 2, Math.max(1, quo - 1)];
        explanation = `Vì ${d} × ${quo} = ${d * quo} nên ${d * quo} : ${d} = ${quo}.`;
      } else {
        const dm = (seed % 8) + 2;
        question = `Đổi đơn vị: ${dm} dm = ... cm?`;
        answer = `${dm * 10} cm`;
        candidates = [`${dm} cm`, `${dm * 100} cm`, `${dm + 10} cm`];
        explanation = `1 dm = 10 cm nên ${dm} dm = ${dm * 10} cm.`;
      }
    } else if (gradeNum === 3) {
      if (mode <= 2) {
        const a = 1100 + seed * 19;
        const b = 450 + seed * 11;
        question = `Tính: ${a} + ${b} = ?`;
        answer = `${a + b}`;
        candidates = [a + b + 100, a + b - 100, a + b + 10];
        explanation = `Cộng lần lượt từ phải sang trái: ${a} + ${b} = ${a + b}.`;
      } else if (mode <= 4) {
        const f = (seed % 4) + 6;
        const m = (q % 8) + 2;
        question = `Tính: ${f} × ${m} = ?`;
        answer = `${f * m}`;
        candidates = [f * m + f, f * m - f, f * m + 3];
        explanation = `Theo bảng nhân ${f}: ${f} × ${m} = ${f * m}.`;
      } else if (mode <= 6) {
        const dai = (seed % 7) + 5;
        const rong = (q % 4) + 2;
        const isArea = mode === 6;
        const val = isArea ? dai * rong : (dai + rong) * 2;
        question = isArea
          ? `Hình chữ nhật dài ${dai} cm, rộng ${rong} cm. Diện tích là:`
          : `Hình chữ nhật dài ${dai} cm, rộng ${rong} cm. Chu vi là:`;
        answer = isArea ? `${val} cm²` : `${val} cm`;
        candidates = isArea
          ? [`${(dai + rong) * 2} cm²`, `${val + 4} cm²`, `${dai + rong} cm²`]
          : [`${dai * rong} cm`, `${dai + rong} cm`, `${val + 2} cm`];
        explanation = isArea
          ? `Diện tích = dài × rộng = ${dai} × ${rong} = ${val} cm².`
          : `Chu vi = (dài + rộng) × 2 = (${dai} + ${rong}) × 2 = ${val} cm.`;
      } else {
        const per = (seed % 5) + 4;
        const b1 = 3;
        const b2 = (q % 4) + 4;
        question = `${b1} túi có ${per * b1} cái kẹo. Hỏi ${b2} túi như thế có bao nhiêu cái kẹo?`;
        answer = `${per * b2} cái kẹo`;
        candidates = [`${per * (b2 + 1)} cái kẹo`, `${per * b1} cái kẹo`, `${per + b2} cái kẹo`];
        explanation = `1 túi có ${per * b1} : ${b1} = ${per} cái. ${b2} túi có ${per} × ${b2} = ${per * b2} cái.`;
      }
    } else if (gradeNum === 4) {
      if (mode <= 2) {
        const a = 12 + (seed % 25);
        const b = 11 + (q % 9);
        question = `Tính: ${a} × ${b} = ?`;
        answer = `${a * b}`;
        candidates = [a * b + 10, a * b - 10, a * b + b];
        explanation = `${a} × ${b} = ${a * b}.`;
      } else if (mode <= 4) {
        const a = 12 + (seed % 10) * 2;
        const b = a + 4;
        const c = a + 8;
        question = `Trung bình cộng của ${a}, ${b}, ${c} là:`;
        answer = `${b}`;
        candidates = [`${a}`, `${c}`, `${a + b + c}`];
        explanation = `(${a} + ${b} + ${c}) : 3 = ${a + b + c} : 3 = ${b}.`;
      } else if (mode <= 6) {
        const denom = (seed % 5) + 5;
        const n1 = (q % 3) + 1;
        const n2 = 2;
        question = `Tính: ${n1}/${denom} + ${n2}/${denom} = ?`;
        answer = `${n1 + n2}/${denom}`;
        candidates = [`${n1 + n2}/${denom * 2}`, `${n1}/${denom}`, `${n1 + n2 + 1}/${denom}`];
        explanation = `Cộng tử số giữ nguyên mẫu số: (${n1} + ${n2})/${denom} = ${n1 + n2}/${denom}.`;
      } else {
        const day = (seed % 6) + 5;
        const cao = (q % 4) + 3;
        question = `Hình bình hành có đáy ${day} cm, chiều cao ${cao} cm. Diện tích là:`;
        answer = `${day * cao} cm²`;
        candidates = [`${(day + cao) * 2} cm²`, `${(day * cao) / 2} cm²`, `${day * cao + 5} cm²`];
        explanation = `Diện tích hình bình hành = đáy × chiều cao = ${day} × ${cao} = ${day * cao} cm².`;
      }
    } else {
      // Lớp 5
      if (mode <= 2) {
        const a = ((seed % 15) * 0.5 + 1.2).toFixed(1);
        const b = ((q % 6) * 0.5 + 0.8).toFixed(1);
        const sum = (Number(a) + Number(b)).toFixed(1);
        question = `Tính: ${a} + ${b} = ?`;
        answer = `${sum}`;
        candidates = [(Number(sum) + 1).toFixed(1), (Number(sum) - 0.5).toFixed(1), (Number(sum) + 0.3).toFixed(1)];
        explanation = `Cộng thẳng dấu phẩy: ${a} + ${b} = ${sum}.`;
      } else if (mode <= 4) {
        const total = ((seed % 5) + 2) * 50;
        const pct = ((q % 4) + 1) * 10;
        const val = (total * pct) / 100;
        question = `Tìm ${pct}% của ${total}:`;
        answer = `${val}`;
        candidates = [val + 10, Math.max(1, val - 5), val * 2];
        explanation = `${total} × ${pct} : 100 = ${val}.`;
      } else if (mode <= 6) {
        const day = (seed % 5) * 2 + 4;
        const cao = (q % 5) + 3;
        const dt = (day * cao) / 2;
        question = `Hình tam giác có đáy ${day} cm, chiều cao ${cao} cm. Diện tích là:`;
        answer = `${dt} cm²`;
        candidates = [`${day * cao} cm²`, `${dt + 4} cm²`, `${day + cao} cm²`];
        explanation = `Diện tích tam giác = (${day} × ${cao}) : 2 = ${dt} cm².`;
      } else {
        const v = 35 + (seed % 4) * 5;
        const t = (q % 3) + 2;
        question = `Ô tô đi vận tốc ${v} km/giờ trong ${t} giờ được quãng đường bao nhiêu km?`;
        answer = `${v * t} km`;
        candidates = [`${v + t} km`, `${v * (t + 1)} km`, `${Math.round(v / t)} km`];
        explanation = `s = v × t = ${v} × ${t} = ${v * t} km.`;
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
// 2. NGÂN HÀNG CÂU HỎI CÁC MÔN KHÁC
// ==========================================
const VIETNAMESE_TOPICS = [
  "Bảng chữ cái và thanh điệu",
  "Quy tắc chính tả c/k, g/gh, ng/ngh",
  "Từ chỉ sự vật, hoạt động, đặc điểm",
  "Dấu câu (chấm, hỏi, than, phẩy)",
  "Chính tả phân biệt s/x, ch/tr",
  "Biện pháp so sánh",
  "Biện pháp nhân hóa",
  "Kiểu câu Ai là gì, Ai làm gì, Ai thế nào",
  "Từ đồng nghĩa và sắc thái nghĩa",
  "Từ trái nghĩa trong văn cảnh",
  "Từ đồng âm và từ nhiều nghĩa",
  "Chủ ngữ và vị ngữ trong câu",
  "Đại từ và quan hệ từ",
  "Câu đơn và câu ghép",
  "Thành ngữ, tục ngữ và đọc hiểu",
];

const VIETNAMESE_BANK = [
  { q: "Tiếng Việt có tất cả bao nhiêu thanh điệu?", a: "6 thanh", c: ["4 thanh", "5 thanh", "7 thanh"], e: "6 thanh gồm: ngang, huyền, sắc, hỏi, ngã, nặng." },
  { q: "Chữ 'k' đứng trước các nguyên âm nào?", a: "i, e, ê", c: ["a, o, u", "ă, â, ô", "u, ư, o"], e: "Theo quy tắc chính tả, 'k' chỉ đứng trước i, e, ê." },
  { q: "Chữ 'gh' và 'ngh' đứng trước các nguyên âm nào?", a: "i, e, ê", c: ["a, ô, u", "o, ơ, ư", "ă, â, a"], e: "Quy tắc chính tả: 'gh' và 'ngh' đứng trước i, e, ê." },
  { q: "Từ nào sau đây chỉ sự vật?", a: "Quyển sách", c: ["Chạy nhảy", "Xinh đẹp", "Chăm chỉ"], e: "'Quyển sách' là danh từ chỉ đồ vật." },
  { q: "Từ nào sau đây chỉ hoạt động?", a: "Đọc bài", c: ["Cái bàn", "Cao lớn", "Màu xanh"], e: "'Đọc bài' là động từ chỉ hoạt động." },
  { q: "Từ nào sau đây chỉ đặc điểm?", a: "Rực rỡ", c: ["Bông hoa", "Hát múa", "Cây bàng"], e: "'Rực rỡ' là tính từ miêu tả đặc điểm." },
  { q: "Cuối câu hỏi ta dùng dấu câu nào?", a: "Dấu chấm hỏi (?)", c: ["Dấu chấm (.)", "Dấu phẩy (,)", "Dấu hai chấm (:)"], e: "Câu hỏi kết thúc bằng dấu chấm hỏi (?)." },
  { q: "Trong câu 'Mặt trời tròn như quả bóng', tác giả dùng biện pháp nào?", a: "So sánh", c: ["Nhân hóa", "Điệp ngữ", "Nói quá"], e: "Có từ so sánh 'như' nối hai sự vật." },
  { q: "Từ trái nghĩa với 'chăm chỉ' là gì?", a: "Lười biếng", c: ["Siêng năng", "Cần cù", "Nhanh nhẹn"], e: "'Lười biếng' trái nghĩa với 'chăm chỉ'." },
  { q: "Từ đồng nghĩa với 'dũng cảm' là gì?", a: "Can đảm", c: ["Nhút nhát", "Yếu đuối", "Sợ hãi"], e: "'Can đảm' và 'dũng cảm' đồng nghĩa với nhau." },
  { q: "Câu 'Bác nông dân đang cày ruộng' thuộc kiểu câu nào?", a: "Ai làm gì?", c: ["Ai là gì?", "Ai thế nào?", "Câu cảm"], e: "Vị ngữ 'đang cày ruộng' trả lời cho câu hỏi 'làm gì?'." },
  { q: "Trong câu 'Chú mèo con đang ngủ say', chủ ngữ là gì?", a: "Chú mèo con", c: ["đang ngủ", "ngủ say", "đang ngủ say"], e: "Chủ ngữ trả lời câu hỏi 'Con gì?'." },
  { q: "Câu 'Chị Ong Nâu đi tìm mật hoa' dùng biện pháp nghệ thuật nào?", a: "Nhân hóa", c: ["So sánh", "Ẩn dụ", "Liệt kê"], e: "Gọi con ong bằng 'Chị' như con người là nhân hóa." },
  { q: "Danh từ riêng nào sau đây viết đúng quy tắc?", a: "Hà Nội", c: ["hà nội", "Hà nội", "hà Nội"], e: "Tên riêng địa danh viết hoa chữ cái đầu mỗi tiếng." },
  { q: "Cặp quan hệ từ 'Vì ... nên ...' biểu thị quan hệ gì?", a: "Nguyên nhân – Kết quả", c: ["Điều kiện – Kết quả", "Tương phản", "Tăng tiến"], e: "'Vì... nên...' nối nguyên nhân và kết quả." },
  { q: "Thành ngữ 'Uống nước nhớ nguồn' khuyên chúng ta điều gì?", a: "Biết ơn người đi trước", c: ["Tiết kiệm nước", "Chăm chỉ lao động", "Yêu thiên nhiên"], e: "'Uống nước nhớ nguồn' nhắc nhở lòng biết ơn." },
  { q: "Từ nào viết đúng chính tả?", a: "Sắp xếp", c: ["Xắp xếp", "Sắp sếp", "Xắp sếp"], e: "'Sắp xếp' viết đúng là 'sắp' (s) và 'xếp' (x)." },
  { q: "Từ 'ngọt' trong 'lời nói ngọt' dùng theo nghĩa gì?", a: "Nghĩa chuyển", c: ["Nghĩa gốc", "Từ đồng âm", "Từ láy"], e: "Nghĩa gốc chỉ vị giác, 'lời nói ngọt' là nghĩa chuyển chỉ sự êm ái." },
  { q: "Từ nào là từ láy?", a: "Lung linh", c: ["Nhà cửa", "Quần áo", "Sách vở"], e: "'Lung linh' là từ láy âm đầu 'l'." },
  { q: "Câu 'Ôi, bông hoa này đẹp quá!' thuộc kiểu câu gì?", a: "Câu cảm", c: ["Câu kể", "Câu hỏi", "Câu khiến"], e: "Có từ cảm thán 'Ôi', 'quá' và dấu chấm than (!)." },
];

const ENGLISH_TOPICS = [
  "Alphabet & Phonics",
  "Numbers & Counting",
  "Colors & Shapes",
  "My Family & Friends",
  "Animals & Pets",
  "Greetings & Introductions",
  "School Things & Subjects",
  "Food & Drinks",
  "Days, Months & Time",
  "Daily Routines & Hobbies",
  "Weather & Seasons",
  "Abilities (Can / Can't)",
  "Jobs & Places",
  "Past Simple & Future Plans",
  "Summer Review & Vocabulary",
];

const ENGLISH_BANK = [
  { q: "What color is the sky on a sunny day?", a: "Blue", c: ["Red", "Yellow", "Green"], e: "'Blue' nghĩa là màu xanh da trời." },
  { q: "How do you say 'Xin chào' in English?", a: "Hello", c: ["Goodbye", "Thank you", "Sorry"], e: "'Hello' dùng để chào hỏi." },
  { q: "Which word means 'Con mèo'?", a: "Cat", c: ["Dog", "Bird", "Fish"], e: "'Cat' là con mèo." },
  { q: "Five + Three = ?", a: "Eight", c: ["Seven", "Nine", "Ten"], e: "5 + 3 = 8 ('Eight')." },
  { q: "She ___ a student.", a: "is", c: ["am", "are", "be"], e: "Chủ ngữ 'She' đi với 'is'." },
  { q: "I ___ to school every morning.", a: "go", c: ["goes", "going", "went"], e: "Thì hiện tại đơn với 'I' dùng 'go'." },
  { q: "What is the opposite of 'Big'?", a: "Small", c: ["Tall", "Long", "Fast"], e: "'Big' (to) trái nghĩa với 'Small' (nhỏ)." },
  { q: "Which day comes after Monday?", a: "Tuesday", c: ["Sunday", "Wednesday", "Friday"], e: "Monday -> Tuesday." },
  { q: "You use a ___ to write in your notebook.", a: "pen", c: ["chair", "table", "ruler"], e: "'Pen' là cây bút." },
  { q: "Yesterday, they ___ at the zoo.", a: "were", c: ["was", "are", "is"], e: "'Yesterday' + 'they' dùng 'were'." },
  { q: "Can a bird fly? — Yes, it ___.", a: "can", c: ["can't", "is", "does"], e: "Câu hỏi 'Can' trả lời khẳng định 'Yes, it can'." },
  { q: "How many months are there in a year?", a: "Twelve", c: ["Ten", "Eleven", "Seven"], e: "Một năm có 12 tháng ('Twelve')." },
  { q: "My mother's brother is my ___.", a: "uncle", c: ["aunt", "cousin", "grandfather"], e: "'Uncle' là chú/cậu/bác trai." },
  { q: "This book is ___ than that one.", a: "more interesting", c: ["interesting", "most interesting", "interestinger"], e: "So sánh hơn tính từ dài dùng 'more + adj'." },
  { q: "What does 'Library' mean?", a: "Thư viện", c: ["Bệnh viện", "Công viên", "Siêu thị"], e: "'Library' nghĩa là thư viện." },
  { q: "They ___ football tomorrow.", a: "are going to play", c: ["played", "plays", "playing"], e: "'Tomorrow' diễn tả kế hoạch tương lai dùng 'be going to'." },
  { q: "Choose the odd one out:", a: "Banana", c: ["Tiger", "Lion", "Elephant"], e: "'Banana' là trái cây, các từ còn lại là động vật." },
  { q: "What is the past form of 'go'?", a: "went", c: ["goed", "going", "goes"], e: "Quá khứ bất quy tắc của 'go' là 'went'." },
];

const SCIENCE_TOPICS = [
  "Cơ quan hô hấp & tuần hoàn",
  "Cơ quan tiêu hóa & thần kinh",
  "Thực vật & quá trình quang hợp",
  "Thế giới động vật & chuỗi thức ăn",
  "Mặt Trời, Trái Đất và Mặt Trăng",
  "Nước và vòng tuần hoàn của nước",
  "Không khí và bảo vệ bầu khí quyển",
  "Ánh sáng, bóng tối và âm thanh",
  "Nhiệt độ và các nhóm chất dinh dưỡng",
  "Sự sinh sản của thực vật, động vật",
  "Vật liệu (đồng, sắt, thủy tinh, nhựa)",
  "Năng lượng mặt trời, gió, nước",
  "An toàn khi sử dụng điện",
  "Môi trường và đa dạng sinh học",
  "Ôn tập Khoa học tổng hợp",
];

const SCIENCE_BANK = [
  { q: "Cơ quan nào thực hiện trao đổi khí giữa cơ thể và môi trường?", a: "Phổi (cơ quan hô hấp)", c: ["Dạ dày", "Tim", "Thận"], e: "Phổi lấy khí ô-xi và thải khí các-bô-níc." },
  { q: "Bộ phận nào của cây hút nước và muối khoáng từ đất?", a: "Rễ cây", c: ["Lá cây", "Hoa", "Quả"], e: "Rễ cây hút nước và muối khoáng." },
  { q: "Quá trình cây xanh tạo chất hữu cơ nhờ ánh sáng gọi là gì?", a: "Quang hợp", c: ["Hô hấp", "Thoát hơi nước", "Nảy mầm"], e: "Lá cây quang hợp nhờ ánh sáng mặt trời." },
  { q: "Trái Đất quay một vòng quanh Mặt Trời mất bao lâu?", a: "1 năm (365 ngày)", c: ["1 ngày", "1 tháng", "1 tuần"], e: "Trái Đất quay quanh Mặt Trời hết 1 năm." },
  { q: "Khí nào chiếm tỉ lệ nhiều nhất trong không khí?", a: "Khí ni-tơ", c: ["Khí ô-xi", "Khí các-bô-níc", "Hơi nước"], e: "Không khí chứa khoảng 78% khí ni-tơ." },
  { q: "Nước chuyển từ thể lỏng sang thể hơi gọi là gì?", a: "Bay hơi", c: ["Ngưng tụ", "Đông đặc", "Nóng chảy"], e: "Nước lỏng gặp nhiệt bay hơi thành hơi nước." },
  { q: "Vật nào tự phát sáng?", a: "Mặt Trời", c: ["Mặt Trăng", "Quyển vở", "Chiếc gương"], e: "Mặt Trời là nguồn sáng tự nhiên." },
  { q: "Âm thanh truyền được qua những môi trường nào?", a: "Rắn, lỏng và khí", c: ["Chỉ chất khí", "Chỉ chân không", "Chỉ chất lỏng"], e: "Âm thanh không truyền qua chân không." },
  { q: "Nhóm chất nào cung cấp năng lượng chủ yếu cho cơ thể?", a: "Chất bột đường", c: ["Vi-ta-min", "Chất khoáng", "Nước"], e: "Chất bột đường cung cấp năng lượng chính." },
  { q: "Vật liệu nào cách điện an toàn?", a: "Nhựa khô và cao su", c: ["Đồng", "Sắt", "Nhôm"], e: "Nhựa khô và cao su không dẫn điện." },
  { q: "Nguồn năng lượng sạch, tái tạo được là gì?", a: "Năng lượng mặt trời và gió", c: ["Than đá", "Dầu mỏ", "Khí đốt"], e: "Mặt trời và gió là năng lượng tái tạo." },
  { q: "Cơ quan nào bơm máu đi khắp cơ thể?", a: "Tim", c: ["Phổi", "Gan", "Dạ dày"], e: "Tim co bóp đẩy máu tuần hoàn khắp cơ thể." },
];

const HISTORY_TOPICS = [
  "Nước Văn Lang và Âu Lạc",
  "Khởi nghĩa Hai Bà Trưng (năm 40)",
  "Chiến thắng Bạch Đằng – Ngô Quyền (938)",
  "Đinh Bộ Lĩnh dẹp loạn 12 sứ quân",
  "Lý Công Uẩn dời đô về Thăng Long",
  "Nhà Trần & 3 lần chống Mông-Nguyên",
  "Chiến thắng Chi Lăng – Lê Lợi",
  "Quang Trung đại phá quân Thanh (1789)",
  "Phong trào Cần Vương & Nguyễn Tất Thành",
  "Đảng Cộng sản Việt Nam ra đời (1930)",
  "Cách mạng tháng Tám (1945)",
  "Chiến thắng Việt Bắc (1947)",
  "Chiến thắng Điện Biên Phủ (1954)",
  "Chiến dịch Hồ Chí Minh (1975)",
  "Công cuộc Đổi mới đất nước",
];

const HISTORY_BANK = [
  { q: "Vị vua đầu tiên lập nên nhà nước Văn Lang là ai?", a: "Vua Hùng", c: ["An Dương Vương", "Ngô Quyền", "Lý Thái Tổ"], e: "Các Vua Hùng dựng nước Văn Lang." },
  { q: "Hai Bà Trưng phất cờ khởi nghĩa vào năm nào?", a: "Năm 40", c: ["Năm 938", "Năm 1010", "Năm 1789"], e: "Mùa xuân năm 40, Hai Bà Trưng khởi nghĩa." },
  { q: "Ai chỉ huy trận Bạch Đằng năm 938?", a: "Ngô Quyền", c: ["Lê Hoàn", "Trần Hưng Đạo", "Đinh Bộ Lĩnh"], e: "Ngô Quyền đánh thắng quân Nam Hán năm 938." },
  { q: "Năm 1010, vua Lý Thái Tổ dời đô về đâu?", a: "Đại La (Thăng Long)", c: ["Cổ Loa", "Phú Xuân", "Lam Sơn"], e: "Vua Lý Thái Tổ dời đô ra Thăng Long." },
  { q: "Hội nghị Diên Hồng diễn ra dưới triều đại nào?", a: "Nhà Trần", c: ["Nhà Lý", "Nhà Đinh", "Nhà Nguyễn"], e: "Vua Trần mở Hội nghị Diên Hồng." },
  { q: "Ai đại phá 29 vạn quân Thanh năm 1789?", a: "Quang Trung (Nguyễn Huệ)", c: ["Lê Lợi", "Nguyễn Trãi", "Lý Thường Kiệt"], e: "Vua Quang Trung chiến thắng Ngọc Hồi – Đống Đa 1789." },
  { q: "Nguyễn Tất Thành ra đi tìm đường cứu nước năm nào?", a: "Năm 1911", c: ["Năm 1930", "Năm 1945", "Năm 1954"], e: "Ngày 5/6/1911 tại Bến Nhà Rồng." },
  { q: "Ngày 2/9/1945 tại Quảng trường Ba Đình diễn ra sự kiện gì?", a: "Bác Hồ đọc Tuyên ngôn Độc lập", c: ["Điện Biên Phủ", "Giải phóng miền Nam", "Thành lập Đảng"], e: "Khai sinh nước Việt Nam Dân chủ Cộng hòa." },
  { q: "Chiến thắng Điện Biên Phủ diễn ra năm nào?", a: "Năm 1954", c: ["Năm 1945", "Năm 1968", "Năm 1975"], e: "Ngày 7/5/1954 giành thắng lợi quyết định." },
  { q: "Ngày giải phóng hoàn toàn miền Nam là ngày nào?", a: "30/4/1975", c: ["19/8/1945", "2/9/1945", "7/5/1954"], e: "Chiến dịch Hồ Chí Minh toàn thắng 30/4/1975." },
  { q: "Ai là tác giả bài thơ 'Nam quốc sơn hà'?", a: "Lý Thường Kiệt", c: ["Trần Hưng Đạo", "Nguyễn Trãi", "Lê Lợi"], e: "Bài thơ gắn với phòng tuyến sông Như Nguyệt." },
];

const GEOGRAPHY_TOPICS = [
  "Dãy núi Hoàng Liên Sơn",
  "Trung du Bắc Bộ",
  "Thiên nhiên & con người Tây Nguyên",
  "Đồng bằng Bắc Bộ & Thủ đô Hà Nội",
  "Đồng bằng Nam Bộ & TP. Hồ Chí Minh",
  "Duyên hải miền Trung",
  "Biển Đông và các hải đảo Việt Nam",
  "Vị trí địa lý & địa hình Việt Nam",
  "Khí hậu & sông ngòi Việt Nam",
  "Dân số và các dân tộc Việt Nam",
  "Nông nghiệp & công nghiệp Việt Nam",
  "Châu Á và các nước láng giềng",
  "Châu Âu và Châu Mỹ",
  "Châu Phi và Châu Đại Dương",
  "Các đại dương trên Trái Đất",
];

const GEOGRAPHY_BANK = [
  { q: "Đỉnh núi nào cao nhất Việt Nam?", a: "Phan-xi-păng", c: ["Ngọc Linh", "Bà Đen", "Lang Biang"], e: "Đỉnh Phan-xi-păng cao 3.143 m." },
  { q: "Vùng Tây Nguyên có đặc điểm địa hình nào?", a: "Các cao nguyên xếp tầng", c: ["Đồng bằng thấp", "Quần đảo san hô", "Bãi bồi"], e: "Tây Nguyên gồm nhiều cao nguyên rộng lớn." },
  { q: "Cây công nghiệp nổi tiếng nhất Tây Nguyên là gì?", a: "Cà phê", c: ["Lúa nước", "Đay", "Cây sú vẹt"], e: "Đất đỏ ba-zan rất hợp trồng cà phê." },
  { q: "Đồng bằng nào là vựa lúa lớn nhất cả nước?", a: "Đồng bằng Nam Bộ", c: ["Đồng bằng Bắc Bộ", "Thanh Hóa", "Trung du"], e: "Đồng bằng Nam Bộ màu mỡ nhất cả nước." },
  { q: "Thủ đô của Việt Nam là thành phố nào?", a: "Hà Nội", c: ["TP. Hồ Chí Minh", "Đà Nẵng", "Hải Phòng"], e: "Hà Nội là thủ đô ngàn năm văn hiến." },
  { q: "Việt Nam nằm ở khu vực nào của châu Á?", a: "Đông Nam Á", c: ["Nam Á", "Tây Á", "Đông Bắc Á"], e: "Việt Nam thuộc khu vực Đông Nam Á." },
  { q: "Khí hậu Việt Nam có tính chất chung là gì?", a: "Nhiệt đới ẩm gió mùa", c: ["Ôn đới", "Hàn đới", "Hoang mạc"], e: "Khí hậu nhiệt đới ẩm gió mùa." },
  { q: "Hai quần đảo xa bờ lớn của Việt Nam là gì?", a: "Hoàng Sa và Trường Sa", c: ["Cát Bà và Cô Tô", "Phú Quốc và Côn Đảo", "Lý Sơn và Phú Quý"], e: "Hoàng Sa và Trường Sa thuộc chủ quyền Việt Nam." },
  { q: "Châu lục nào có diện tích lớn nhất thế giới?", a: "Châu Á", c: ["Châu Âu", "Châu Phi", "Châu Đại Dương"], e: "Châu Á rộng lớn và đông dân nhất." },
  { q: "Đại dương nào lớn nhất trên Trái Đất?", a: "Thái Bình Dương", c: ["Đại Tây Dương", "Ấn Độ Dương", "Bắc Băng Dương"], e: "Thái Bình Dương rộng nhất và sâu nhất." },
];

function generateBankQuestions(topicTitle, bank, lessonIdx) {
  const questions = [];
  for (let q = 0; q < 10; q++) {
    const item = bank[(lessonIdx * 5 + q * 3) % bank.length];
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

function getTopicTitle(grade, subjectId, index) {
  if (subjectId === "math") {
    const list = MATH_BASE_TOPICS[grade];
    const base = list[index % list.length];
    const round = Math.floor(index / list.length) + 1;
    return round === 1 ? base : `${base} (Phần ${round})`;
  }
  const map = {
    vietnamese: VIETNAMESE_TOPICS,
    english: ENGLISH_TOPICS,
    science: SCIENCE_TOPICS,
    history: HISTORY_TOPICS,
    geography: GEOGRAPHY_TOPICS,
  };
  const list = map[subjectId] || VIETNAMESE_TOPICS;
  const base = list[index % list.length];
  const round = Math.floor(index / list.length) + 1;
  return round === 1 ? base : `${base} (Chuyên đề ${round})`;
}

function buildLessonsPayload() {
  const rows = [];

  for (const gradeCfg of GRADES) {
    const grade = gradeCfg.grade;
    for (const subjectId of gradeCfg.subjectIds) {
      for (let i = 0; i < LESSONS_PER_SUBJECT; i++) {
        const topicTitle = getTopicTitle(grade, subjectId, i);
        const section = getSectionForIndex(subjectId, i);
        let questions = [];

        if (subjectId === "math") {
          questions = generateMathQuestions(grade, i);
        } else if (subjectId === "vietnamese") {
          questions = generateBankQuestions(topicTitle, VIETNAMESE_BANK, i);
        } else if (subjectId === "english") {
          questions = generateBankQuestions(topicTitle, ENGLISH_BANK, i);
        } else if (subjectId === "science") {
          questions = generateBankQuestions(topicTitle, SCIENCE_BANK, i);
        } else if (subjectId === "history") {
          questions = generateBankQuestions(topicTitle, HISTORY_BANK, i);
        } else if (subjectId === "geography") {
          questions = generateBankQuestions(topicTitle, GEOGRAPHY_BANK, i);
        }

        rows.push({
          title: `Bài ${i + 1}: ${topicTitle}`,
          subject_id: subjectId,
          grade,
          reward_xp: 100 + (i % 6) * 10,
          stars: 0,
          unlocked: true,
          badge: `🏅 ${topicTitle.slice(0, 28)}`,
          description: `${grade} • ${topicTitle} (10 câu hỏi trắc nghiệm có giải thích).`,
          content: {
            intro: `Chào mừng bé đến với "${topicTitle}" (${grade}). Hoàn thành 10 câu hỏi để nhận XP nhé!`,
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
  console.log(
    `Chuẩn bị import ${targetLessons.length} bài học (${targetLessons.length * 10} câu hỏi)...`,
  );

  const { data: existingRows, error: fetchError } = await supabase
    .from("lessons")
    .select("id, grade, subject_id, title");

  if (fetchError) {
    console.error("Lỗi khi đọc bảng lessons:", fetchError);
    process.exit(1);
  }

  const existingMap = new Map(
    (existingRows || []).map((r) => [
      `${r.grade}::${r.subject_id}::${r.title}`,
      r.id,
    ]),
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
    console.log(`Đã insert ${Math.min(i + BATCH_SIZE, toInsert.length)}/${toInsert.length} bài mới...`);
  }

  // Parallel batched updates for existing rows
  const UPDATE_CONCURRENCY = 20;
  for (let i = 0; i < toUpdate.length; i += UPDATE_CONCURRENCY) {
    const chunk = toUpdate.slice(i, i + UPDATE_CONCURRENCY);
    await Promise.all(
      chunk.map(async (row) => {
        const { id, ...fields } = row;
        const { error } = await supabase.from("lessons").update(fields).eq("id", id);
        if (error) {
          throw new Error(`Update ${id} failed: ${error.message}`);
        }
      }),
    );
  }

  console.log(
    `Hoàn tất! Đã thêm mới ${toInsert.length} bài, cập nhật ${toUpdate.length} bài.`,
  );
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
