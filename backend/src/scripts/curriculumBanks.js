// Ngân hàng câu hỏi Tiểu học (Lớp 1–5) phân tầng theo mục:
// - new_lesson: Nhận biết, khái niệm cốt lõi (Dễ)
// - basic_review: Vận dụng 1-2 bước, phân biệt khái niệm (Trung bình)
// - advanced_review: Suy luận, đọc hiểu ngắn, tổng hợp (Khá - trong phạm vi Tiểu học)
// - summer_review: Tổng hợp giao tiếp/ngữ pháp/từ vựng Tiếng Anh

const VIETNAMESE_BANK = [
  // new_lesson (Nhận biết)
  { tier: "new_lesson", minGrade: 1, maxGrade: 2, q: "Tiếng Việt có tất cả bao nhiêu thanh điệu?", a: "6 thanh", c: ["4 thanh", "5 thanh", "7 thanh"], e: "Tiếng Việt có 6 thanh: ngang, huyền, sắc, hỏi, ngã, nặng." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 2, q: "Chữ 'k' đứng trước các nguyên âm nào?", a: "i, e, ê", c: ["a, o, u", "ă, â, ô", "u, ư, o"], e: "Theo quy tắc chính tả, 'k' chỉ đứng trước i, e, ê; còn lại dùng 'c'." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 2, q: "Chữ 'gh' đứng trước các nguyên âm nào?", a: "i, e, ê", c: ["a, ô, u", "o, ơ, ư", "ă, â, a"], e: "Quy tắc chính tả: 'gh' và 'ngh' đứng trước i, e, ê." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 3, q: "Từ nào sau đây chỉ sự vật?", a: "Quyển sách", c: ["Chạy nhảy", "Xinh đẹp", "Chăm chỉ"], e: "'Quyển sách' là danh từ chỉ đồ vật (sự vật)." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 3, q: "Từ nào sau đây chỉ hoạt động?", a: "Đọc bài", c: ["Cái bàn", "Cao lớn", "Màu xanh"], e: "'Đọc bài' là động từ chỉ hoạt động của con người." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 3, q: "Từ nào sau đây chỉ đặc điểm?", a: "Rực rỡ", c: ["Bông hoa", "Hát múa", "Cây bàng"], e: "'Rực rỡ' là tính từ miêu tả đặc điểm màu sắc." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 3, q: "Cuối câu hỏi ta dùng dấu câu nào?", a: "Dấu chấm hỏi (?)", c: ["Dấu chấm (.)", "Dấu phẩy (,)", "Dấu hai chấm (:)"], e: "Câu dùng để hỏi kết thúc bằng dấu chấm hỏi (?)." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 2, q: "Tiếng 'ngoan' có âm đầu là gì?", a: "ng", c: ["n", "ngh", "oa"], e: "Âm đầu của tiếng 'ngoan' là 'ng', vần 'oan'." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 2, q: "Từ nào viết đúng chính tả?", a: "Con nghé", c: ["Con ngé", "Con ghé", "Con ké"], e: "Trước nguyên âm 'e' ta dùng 'ngh' nên viết là 'con nghé'." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 2, q: "Từ nào chỉ người thân trong gia đình?", a: "Ông bà", c: ["Cái thước", "Con mèo", "Sân trường"], e: "'Ông bà' là từ chỉ người thân trong gia đình." },
  { tier: "new_lesson", minGrade: 2, maxGrade: 5, q: "Danh từ riêng nào sau đây viết đúng quy tắc?", a: "Hà Nội", c: ["hà nội", "Hà nội", "hà Nội"], e: "Tên riêng địa danh phải viết hoa chữ cái đầu của mỗi tiếng." },
  { tier: "new_lesson", minGrade: 3, maxGrade: 5, q: "Trong câu 'Mặt trời tròn như quả bóng', tác giả dùng biện pháp nào?", a: "So sánh", c: ["Nhân hóa", "Điệp ngữ", "Nói quá"], e: "Có từ so sánh 'như' nối giữa 'Mặt trời' và 'quả bóng'." },

  // basic_review (Vận dụng cơ bản)
  { tier: "basic_review", minGrade: 1, maxGrade: 3, q: "Từ trái nghĩa với 'chăm chỉ' là gì?", a: "Lười biếng", c: ["Siêng năng", "Cần cù", "Nhanh nhẹn"], e: "'Lười biếng' có nghĩa đối lập hoàn toàn với 'chăm chỉ'." },
  { tier: "basic_review", minGrade: 1, maxGrade: 5, q: "Từ đồng nghĩa với 'dũng cảm' là gì?", a: "Can đảm", c: ["Nhút nhát", "Yếu đuối", "Sợ hãi"], e: "'Can đảm' và 'dũng cảm' có nghĩa giống nhau." },
  { tier: "basic_review", minGrade: 2, maxGrade: 4, q: "Câu 'Bác nông dân đang cày ruộng' thuộc kiểu câu nào?", a: "Ai làm gì?", c: ["Ai là gì?", "Ai thế nào?", "Câu cảm"], e: "Vị ngữ 'đang cày ruộng' trả lời cho câu hỏi 'làm gì?'." },
  { tier: "basic_review", minGrade: 2, maxGrade: 4, q: "Câu 'Hoa phượng đỏ rực sân trường' thuộc kiểu câu nào?", a: "Ai thế nào?", c: ["Ai là gì?", "Ai làm gì?", "Câu hỏi"], e: "Vị ngữ 'đỏ rực sân trường' nêu đặc điểm (thế nào?)." },
  { tier: "basic_review", minGrade: 2, maxGrade: 4, q: "Câu 'Em là học sinh lớp Ba' thuộc kiểu câu nào?", a: "Ai là gì?", c: ["Ai làm gì?", "Ai thế nào?", "Câu khiến"], e: "Vị ngữ bắt đầu bằng từ 'là' dùng để giới thiệu." },
  { tier: "basic_review", minGrade: 2, maxGrade: 5, q: "Trong câu 'Chú mèo con đang ngủ say', bộ phận nào là chủ ngữ?", a: "Chú mèo con", c: ["đang ngủ", "ngủ say", "đang ngủ say"], e: "Chủ ngữ trả lời câu hỏi 'Con gì?' -> 'Chú mèo con'." },
  { tier: "basic_review", minGrade: 1, maxGrade: 3, q: "Điền 's' hay 'x' vào chỗ trống: '...inh đẹp'?", a: "xinh đẹp", c: ["sinh đẹp", "chinh đẹp", "trinh đẹp"], e: "Từ đúng chính tả là 'xinh đẹp'." },
  { tier: "basic_review", minGrade: 1, maxGrade: 3, q: "Điền 'ch' hay 'tr' vào chỗ trống: 'bầu ...ời'?", a: "bầu trời", c: ["bầu chời", "bầu sời", "bầu xời"], e: "Từ đúng chính tả là 'bầu trời'." },
  { tier: "basic_review", minGrade: 2, maxGrade: 5, q: "Cuối câu cảm bộc lộ cảm xúc vui mừng ta thường dùng dấu gì?", a: "Dấu chấm than (!)", c: ["Dấu chấm hỏi (?)", "Dấu phẩy (,)", "Dấu gạch ngang (-)"], e: "Câu cảm thường kết thúc bằng dấu chấm than (!)." },
  { tier: "basic_review", minGrade: 3, maxGrade: 5, q: "Câu 'Chị Ong Nâu đi tìm mật hoa' dùng biện pháp nghệ thuật nào?", a: "Nhân hóa", c: ["So sánh", "Ẩn dụ", "Liệt kê"], e: "Gọi con ong bằng 'Chị' như con người là biện pháp nhân hóa." },

  // advanced_review (Suy luận, tổng hợp Tiểu học)
  { tier: "advanced_review", minGrade: 1, maxGrade: 3, q: "Chọn câu viết đúng chính tả và dấu câu nhất:", a: "Bé Lan rất thích đọc truyện cổ tích.", c: ["bé lan rất thích đọc truyện cổ tích", "Bé Lan rất thích đọc truyện cổ tích?", "Bé lan rất thích đọc truyện cổ tích!"], e: "Đầu câu và tên riêng 'Lan' viết hoa, cuối câu kể dùng dấu chấm." },
  { tier: "advanced_review", minGrade: 2, maxGrade: 5, q: "Trong các từ sau, từ nào KHÔNG cùng nhóm với các từ còn lại: 'bút chì, thước kẻ, tẩy, chạy bộ'?", a: "chạy bộ", c: ["bút chì", "thước kẻ", "tẩy"], e: "Ba từ kia là đồ dùng học tập (danh từ), 'chạy bộ' là hoạt động (động từ)." },
  { tier: "advanced_review", minGrade: 3, maxGrade: 5, q: "Câu tục ngữ 'Lá lành đùm lá rách' khuyên chúng ta điều gì?", a: "Biết yêu thương, giúp đỡ người gặp khó khăn", c: ["Tiết kiệm giấy vở", "Trồng nhiều cây xanh", "Chăm chỉ tập thể dục"], e: "Câu tục ngữ ca ngợi tinh thần tương thân tương ái, đùm bọc lẫn nhau." },
  { tier: "advanced_review", minGrade: 3, maxGrade: 5, q: "Trong câu 'Gió thổi rì rào qua rặng tre xanh', từ nào là động từ?", a: "thổi", c: ["gió", "rì rào", "xanh"], e: "'thổi' chỉ hoạt động/trạng thái tác động của gió." },
  { tier: "advanced_review", minGrade: 4, maxGrade: 5, q: "Cặp quan hệ từ 'Vì ... nên ...' biểu thị quan hệ gì trong câu ghép?", a: "Nguyên nhân – Kết quả", c: ["Điều kiện – Kết quả", "Tương phản", "Tăng tiến"], e: "'Vì... nên...' nối vế chỉ nguyên nhân với vế chỉ kết quả." },
  { tier: "advanced_review", minGrade: 4, maxGrade: 5, q: "Cặp quan hệ từ 'Tuy ... nhưng ...' biểu thị quan hệ gì?", a: "Tương phản", c: ["Nguyên nhân – Kết quả", "Tăng tiến", "Giả thiết – Kết quả"], e: "'Tuy... nhưng...' nối hai vế có ý nghĩa đối lập, tương phản nhau." },
  { tier: "advanced_review", minGrade: 4, maxGrade: 5, q: "Từ 'chín' trong 'quả chín' và 'chín điểm' là hiện tượng gì?", a: "Từ đồng âm", c: ["Từ đồng nghĩa", "Từ trái nghĩa", "Từ láy"], e: "Hai từ phát âm giống nhau nhưng nghĩa hoàn toàn khác nhau là từ đồng âm." },
  { tier: "advanced_review", minGrade: 4, maxGrade: 5, q: "Từ 'chân' trong 'chân bàn' và 'chân người' là hiện tượng gì?", a: "Từ nhiều nghĩa", c: ["Từ đồng âm", "Từ trái nghĩa", "Từ mượn"], e: "'Chân bàn' được chuyển nghĩa từ nghĩa gốc 'chân người' (cùng là bộ phận nâng đỡ phía dưới)." },
  { tier: "advanced_review", minGrade: 4, maxGrade: 5, q: "Trong câu 'Sáng sớm, mặt trời nhô lên sau dãy núi.', bộ phận 'Sáng sớm' là gì?", a: "Trạng ngữ chỉ thời gian", c: ["Chủ ngữ", "Vị ngữ", "Định ngữ"], e: "'Sáng sớm' đứng đầu câu, ngăn cách bằng dấu phẩy, chỉ thời gian diễn ra sự việc." },
  { tier: "advanced_review", minGrade: 3, maxGrade: 5, q: "Trong các từ sau, từ nào là từ láy?", a: "Long lanh", c: ["Bàn ghế", "Quần áo", "Sách vở"], e: "'Long lanh' lặp lại âm đầu 'l' và có vần gần nhau là từ láy; các từ kia là từ ghép." },
];

const ENGLISH_BANK = [
  // new_lesson
  { tier: "new_lesson", minGrade: 1, maxGrade: 3, q: "What color is the sky on a sunny day?", a: "Blue", c: ["Red", "Yellow", "Green"], e: "'Blue' nghĩa là màu xanh da trời." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 3, q: "How do you say 'Xin chào' in English?", a: "Hello", c: ["Goodbye", "Thank you", "Sorry"], e: "'Hello' dùng để chào hỏi (Xin chào)." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 3, q: "Which word means 'Con mèo'?", a: "Cat", c: ["Dog", "Bird", "Fish"], e: "'Cat' là con mèo; 'Dog' là con chó." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 3, q: "Five + Three = ?", a: "Eight", c: ["Seven", "Nine", "Ten"], e: "5 + 3 = 8, tiếng Anh số 8 là 'Eight'." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 4, q: "You use a ___ to write in your notebook.", a: "pen", c: ["chair", "table", "ruler"], e: "'Pen' là cái bút dùng để viết." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 4, q: "Which animal can swim in water?", a: "Fish", c: ["Cat", "Monkey", "Bird"], e: "'Fish' (con cá) sống và bơi dưới nước." },
  { tier: "new_lesson", minGrade: 1, maxGrade: 4, q: "How do you say 'Cảm ơn' in English?", a: "Thank you", c: ["Goodbye", "Hello", "Please"], e: "'Thank you' nghĩa là cảm ơn." },
  { tier: "new_lesson", minGrade: 2, maxGrade: 5, q: "Which day comes after Monday?", a: "Tuesday", c: ["Sunday", "Wednesday", "Friday"], e: "Thứ tự các ngày: Monday (Thứ 2) -> Tuesday (Thứ 3)." },
  { tier: "new_lesson", minGrade: 2, maxGrade: 5, q: "How many months are there in a year?", a: "Twelve", c: ["Ten", "Eleven", "Seven"], e: "Một năm có 12 tháng ('Twelve months')." },
  { tier: "new_lesson", minGrade: 2, maxGrade: 5, q: "What is the opposite of 'Big'?", a: "Small", c: ["Tall", "Long", "Fast"], e: "'Big' (to) trái nghĩa với 'Small' (nhỏ)." },

  // basic_review
  { tier: "basic_review", minGrade: 2, maxGrade: 5, q: "She ___ a student.", a: "is", c: ["am", "are", "be"], e: "Chủ ngữ ngôi thứ 3 số ít 'She' đi với động từ to be 'is'." },
  { tier: "basic_review", minGrade: 2, maxGrade: 5, q: "They ___ my best friends.", a: "are", c: ["is", "am", "was"], e: "Chủ ngữ số nhiều 'They' đi với 'are' ở thì hiện tại." },
  { tier: "basic_review", minGrade: 2, maxGrade: 5, q: "I ___ to school every morning.", a: "go", c: ["goes", "going", "went"], e: "Thì hiện tại đơn với chủ ngữ 'I' dùng động từ nguyên mẫu 'go'." },
  { tier: "basic_review", minGrade: 3, maxGrade: 5, q: "Can a bird fly? — Yes, it ___.", a: "can", c: ["can't", "is", "does"], e: "Câu hỏi bắt đầu bằng 'Can' trả lời khẳng định là 'Yes, it can'." },
  { tier: "basic_review", minGrade: 2, maxGrade: 5, q: "My mother's brother is my ___.", a: "uncle", c: ["aunt", "cousin", "grandfather"], e: "Anh/em trai của mẹ gọi là chú/cậu ('uncle')." },
  { tier: "basic_review", minGrade: 2, maxGrade: 5, q: "Look! The children ___ football in the yard.", a: "are playing", c: ["play", "plays", "played"], e: "'Look!' dấu hiệu thì hiện tại tiếp diễn: 'are playing'." },
  { tier: "basic_review", minGrade: 1, maxGrade: 4, q: "Choose the odd one out: Apple, Banana, Orange, Desk.", a: "Desk", c: ["Apple", "Banana", "Orange"], e: "'Desk' (cái bàn) là đồ vật; 3 từ kia là trái cây." },
  { tier: "basic_review", minGrade: 2, maxGrade: 5, q: "What time is it? — It's 7:00. It's time ___ school.", a: "for", c: ["at", "on", "in"], e: "Cấu trúc 'It's time for + danh từ': Đến giờ đi học." },
  { tier: "basic_review", minGrade: 2, maxGrade: 5, q: "Where do you live? — I live ___ Ha Noi.", a: "in", c: ["on", "at", "under"], e: "Dùng giới từ 'in' trước tên thành phố/đất nước." },
  { tier: "basic_review", minGrade: 3, maxGrade: 5, q: "He ___ English very well.", a: "speaks", c: ["speak", "speaking", "to speak"], e: "Chủ ngữ 'He' ở hiện tại đơn, động từ thêm 's': 'speaks'." },

  // advanced_review & summer_review
  { tier: "advanced_review", minGrade: 3, maxGrade: 5, q: "Yesterday, they ___ at the zoo.", a: "were", c: ["was", "are", "is"], e: "'Yesterday' là quá khứ đơn, chủ ngữ số nhiều 'they' dùng 'were'." },
  { tier: "advanced_review", minGrade: 3, maxGrade: 5, q: "This book is ___ than that one.", a: "more interesting", c: ["interesting", "most interesting", "interestinger"], e: "Tính từ dài 'interesting' ở so sánh hơn dùng 'more interesting'." },
  { tier: "advanced_review", minGrade: 3, maxGrade: 5, q: "Why do you like summer? — ___ I can go swimming.", a: "Because", c: ["But", "So", "And"], e: "Câu hỏi bắt đầu bằng 'Why' trả lời bằng 'Because' (Bởi vì)." },
  { tier: "advanced_review", minGrade: 2, maxGrade: 5, q: "Read and choose: 'Nam gets up at 6:00. He has breakfast at 6:30.' What does Nam do at 6:30?", a: "He has breakfast.", c: ["He gets up.", "He goes to bed.", "He plays games."], e: "Trong đoạn văn: 'He has breakfast at 6:30.'" },
  { tier: "advanced_review", minGrade: 3, maxGrade: 5, q: "We are ___ visit our grandparents next Sunday.", a: "going to", c: ["go to", "went", "will to"], e: "Cấu trúc dự định tương lai gần: 'be going to + V'." },
  { tier: "advanced_review", minGrade: 3, maxGrade: 5, q: "How ___ do you brush your teeth? — Twice a day.", a: "often", c: ["many", "much", "old"], e: "'How often' dùng để hỏi mức độ thường xuyên (Twice a day)." },
  { tier: "summer_review", minGrade: 1, maxGrade: 5, q: "Complete the dialogue: 'Nice to meet you!' — '___'", a: "Nice to meet you, too!", c: ["I'm ten years old.", "It's sunny.", "See you yesterday."], e: "Đáp lại lời chào 'Nice to meet you!' là 'Nice to meet you, too!'." },
  { tier: "summer_review", minGrade: 2, maxGrade: 5, q: "Choose the correct sentence:", a: "There are two books on the table.", c: ["There is two books on the table.", "There are a book on the table.", "There is two book on table."], e: "Danh từ số nhiều 'two books' đi với 'There are'." },
  { tier: "summer_review", minGrade: 3, maxGrade: 5, q: "Don't play with matches! You may ___ yourself.", a: "burn", c: ["cut", "fall", "break"], e: "Nghịch diêm dễ bị bỏng ('burn yourself')." },
  { tier: "summer_review", minGrade: 3, maxGrade: 5, q: "Which vehicle travels on rails?", a: "Train", c: ["Bus", "Boat", "Plane"], e: "'Train' (tàu hỏa) chạy trên đường ray." },
];

const SCIENCE_BANK = [
  // new_lesson
  { tier: "new_lesson", minGrade: 3, maxGrade: 5, q: "Cơ quan nào thực hiện trao đổi khí giữa cơ thể và môi trường?", a: "Phổi (cơ quan hô hấp)", c: ["Dạ dày", "Tim", "Thận"], e: "Phổi giúp lấy khí ô-xi và thải ra khí các-bô-níc." },
  { tier: "new_lesson", minGrade: 3, maxGrade: 5, q: "Bộ phận nào của cây hút nước và muối khoáng từ đất?", a: "Rễ cây", c: ["Lá cây", "Hoa", "Quả"], e: "Rễ cây bám vào đất để hút nước và chất khoáng nuôi cây." },
  { tier: "new_lesson", minGrade: 3, maxGrade: 5, q: "Trái Đất quay một vòng quanh Mặt Trời mất khoảng bao lâu?", a: "1 năm (365 ngày)", c: ["1 ngày", "1 tháng", "1 tuần"], e: "Trái Đất quay quanh Mặt Trời hết 1 năm, tự quay quanh mình hết 1 ngày." },
  { tier: "new_lesson", minGrade: 3, maxGrade: 5, q: "Cơ quan nào co bóp để đẩy máu đi nuôi khắp cơ thể?", a: "Tim", c: ["Phổi", "Dạ dày", "Gan"], e: "Tim nằm trong lồng ngực, bơm máu tuần hoàn liên tục." },
  { tier: "new_lesson", minGrade: 3, maxGrade: 5, q: "Nước tinh khiết có tính chất nào sau đây?", a: "Không màu, không mùi, không vị", c: ["Có vị ngọt nhẹ", "Có màu xanh nhạt", "Có hình dạng cố định"], e: "Nước sạch không màu, không mùi, không vị và không có hình dạng nhất định." },
  { tier: "new_lesson", minGrade: 3, maxGrade: 5, q: "Vật nào sau đây tự phát sáng?", a: "Mặt Trời", c: ["Mặt Trăng", "Quyển vở", "Chiếc gương"], e: "Mặt Trời là nguồn sáng tự nhiên; Mặt Trăng chỉ phản chiếu ánh sáng Mặt Trời." },

  // basic_review
  { tier: "basic_review", minGrade: 3, maxGrade: 5, q: "Quá trình cây xanh dùng ánh sáng mặt trời để tạo chất hữu cơ gọi là gì?", a: "Quang hợp", c: ["Hô hấp", "Thoát hơi nước", "Nảy mầm"], e: "Lá cây thực hiện quang hợp nhờ ánh sáng mặt trời và chất diệp lục." },
  { tier: "basic_review", minGrade: 3, maxGrade: 5, q: "Khí nào chiếm tỉ lệ nhiều nhất trong không khí?", a: "Khí ni-tơ", c: ["Khí ô-xi", "Khí các-bô-níc", "Hơi nước"], e: "Không khí gồm khoảng 78% khí ni-tơ và 21% khí ô-xi." },
  { tier: "basic_review", minGrade: 3, maxGrade: 5, q: "Nước chuyển từ thể lỏng sang thể hơi gọi là hiện tượng gì?", a: "Bay hơi", c: ["Ngưng tụ", "Đông đặc", "Nóng chảy"], e: "Khi gặp nhiệt, nước lỏng bay hơi thành hơi nước." },
  { tier: "basic_review", minGrade: 3, maxGrade: 5, q: "Âm thanh truyền được qua những môi trường nào?", a: "Rắn, lỏng và khí", c: ["Chỉ chất khí", "Chỉ chân không", "Chỉ chất lỏng"], e: "Âm thanh truyền qua chất rắn, lỏng, khí và không truyền được trong chân không." },
  { tier: "basic_review", minGrade: 3, maxGrade: 5, q: "Nhóm chất nào cung cấp năng lượng chủ yếu cho cơ thể?", a: "Chất bột đường", c: ["Vi-ta-min", "Chất khoáng", "Nước"], e: "Chất bột đường (cơm, bánh mì, khoai...) cung cấp năng lượng chính." },
  { tier: "basic_review", minGrade: 3, maxGrade: 5, q: "Vật liệu nào cách điện an toàn?", a: "Nhựa khô và cao su", c: ["Đồng", "Sắt", "Nhôm"], e: "Nhựa và cao su không dẫn điện nên dùng làm vỏ bọc dây điện." },

  // advanced_review
  { tier: "advanced_review", minGrade: 3, maxGrade: 5, q: "Vì sao vào buổi sáng sớm thường có những giọt sương đọng trên lá cây?", a: "Hơi nước trong không khí gặp lạnh ngưng tụ thành giọt", c: ["Do cây tiết ra nước đá", "Do mưa rơi xuống vào ban đêm", "Do rễ cây phun nước lên lá"], e: "Ban đêm nhiệt độ giảm, hơi nước gặp bề mặt lá lạnh sẽ ngưng tụ thành sương." },
  { tier: "advanced_review", minGrade: 3, maxGrade: 5, q: "Trong chuỗi thức ăn 'Cỏ → Thỏ → Cáo', nếu số lượng cỏ giảm mạnh thì điều gì xảy ra trước tiên?", a: "Thỏ thiếu thức ăn nên giảm số lượng", c: ["Cỏ mọc nhanh hơn", "Thỏ tăng gấp đôi", "Cáo ăn cỏ thay thế"], e: "Thỏ ăn trực tiếp cỏ nên khi cỏ ít đi, thỏ thiếu nguồn thức ăn." },
  { tier: "advanced_review", minGrade: 3, maxGrade: 5, q: "Khi thấy dây điện bị hở lõi đồng trong nhà, việc đầu tiên cần làm là gì?", a: "Không chạm vào và báo ngay cho người lớn ngắt cầu dao", c: ["Dùng tay không quấn băng dính", "Lấy que sắt gạt ra", "Đổ nước vào cho mát"], e: "Cần tránh xa, báo người lớn ngắt nguồn điện để đảm bảo an toàn." },
  { tier: "advanced_review", minGrade: 3, maxGrade: 5, q: "Nguồn năng lượng sạch, tái tạo được từ thiên nhiên là gì?", a: "Năng lượng mặt trời và gió", c: ["Than đá", "Dầu mỏ", "Khí đốt"], e: "Năng lượng mặt trời và gió là năng lượng tái tạo, ít gây ô nhiễm." },
  { tier: "advanced_review", minGrade: 3, maxGrade: 5, q: "Nên đặt đèn học ở phía nào đối với người thuận tay phải để không bị sấp bóng?", a: "Phía bên trái", c: ["Phía bên phải", "Ngay phía sau lưng", "Dưới gầm bàn"], e: "Ánh sáng chiếu từ bên trái sang giúp tay phải viết không che bóng lên vở." },
];

const HISTORY_BANK = [
  // new_lesson
  { tier: "new_lesson", minGrade: 4, maxGrade: 5, q: "Vị vua đầu tiên lập nên nhà nước Văn Lang là ai?", a: "Vua Hùng", c: ["An Dương Vương", "Ngô Quyền", "Lý Thái Tổ"], e: "Các Vua Hùng dựng nước Văn Lang, đóng đô ở Phong Châu (Phú Thọ)." },
  { tier: "new_lesson", minGrade: 4, maxGrade: 5, q: "Hai Bà Trưng phất cờ khởi nghĩa vào năm nào?", a: "Năm 40", c: ["Năm 938", "Năm 1010", "Năm 1789"], e: "Mùa xuân năm 40, Hai Bà Trưng khởi nghĩa đánh đuổi quân Đông Hán." },
  { tier: "new_lesson", minGrade: 4, maxGrade: 5, q: "Ai là người chỉ huy trận Bạch Đằng năm 938 đánh thắng quân Nam Hán?", a: "Ngô Quyền", c: ["Lê Hoàn", "Trần Hưng Đạo", "Đinh Bộ Lĩnh"], e: "Ngô Quyền dùng kế đóng cọc gỗ nhọn dưới sông Bạch Đằng năm 938." },
  { tier: "new_lesson", minGrade: 4, maxGrade: 5, q: "Ai là người dẹp loạn 12 sứ quân, thống nhất đất nước năm 968?", a: "Đinh Bộ Lĩnh", c: ["Lý Công Uẩn", "Lê Lợi", "Quang Trung"], e: "Đinh Bộ Lĩnh lên ngôi Hoàng đế (Đinh Tiên Hoàng), đặt tên nước là Đại Cồ Việt." },
  { tier: "new_lesson", minGrade: 4, maxGrade: 5, q: "Nguyễn Tất Thành rời Bến Nhà Rồng ra đi tìm đường cứu nước vào năm nào?", a: "Năm 1911", c: ["Năm 1930", "Năm 1945", "Năm 1954"], e: "Ngày 5/6/1911, Nguyễn Tất Thành lên tàu Đô đốc La-tu-sơ Tơ-rê-vin." },

  // basic_review
  { tier: "basic_review", minGrade: 4, maxGrade: 5, q: "Năm 1010, vua Lý Thái Tổ quyết định dời đô từ Hoa Lư về đâu?", a: "Đại La (Thăng Long)", c: ["Cổ Loa", "Phú Xuân", "Lam Sơn"], e: "Vua Lý Thái Tổ dời đô ra Đại La và đổi tên thành Thăng Long." },
  { tier: "basic_review", minGrade: 4, maxGrade: 5, q: "Hội nghị Diên Hồng diễn ra dưới triều đại nào?", a: "Nhà Trần", c: ["Nhà Lý", "Nhà Đinh", "Nhà Nguyễn"], e: "Vua Trần mở Hội nghị Diên Hồng hỏi ý các bô lão quyết tâm đánh giặc Nguyên." },
  { tier: "basic_review", minGrade: 4, maxGrade: 5, q: "Người anh hùng áo vải đại phá 29 vạn quân Thanh năm 1789 là ai?", a: "Quang Trung (Nguyễn Huệ)", c: ["Lê Lợi", "Nguyễn Trãi", "Lý Thường Kiệt"], e: "Vua Quang Trung hành quân thần tốc đại phá quân Thanh dịp Tết Kỷ Dậu 1789." },
  { tier: "basic_review", minGrade: 4, maxGrade: 5, q: "Ngày 2/9/1945 tại Quảng trường Ba Đình diễn ra sự kiện trọng đại nào?", a: "Bác Hồ đọc Tuyên ngôn Độc lập", c: ["Chiến thắng Điện Biên Phủ", "Giải phóng miền Nam", "Thành lập Đảng"], e: "Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hòa." },
  { tier: "basic_review", minGrade: 4, maxGrade: 5, q: "Chiến thắng Điện Biên Phủ 'lừng lẫy năm châu, chấn động địa cầu' diễn ra năm nào?", a: "Năm 1954", c: ["Năm 1945", "Năm 1968", "Năm 1975"], e: "Ngày 7/5/1954, quân dân ta giành toàn thắng tại tập đoàn cứ điểm Điện Biên Phủ." },

  // advanced_review
  { tier: "advanced_review", minGrade: 4, maxGrade: 5, q: "Sắp xếp đúng thứ tự thời gian các sự kiện sau: (1) Ngô Quyền thắng Bạch Đằng, (2) Lý Thái Tổ dời đô, (3) Hai Bà Trưng khởi nghĩa:", a: "(3) → (1) → (2)", c: ["(1) → (2) → (3)", "(2) → (1) → (3)", "(3) → (2) → (1)"], e: "Hai Bà Trưng (năm 40) → Ngô Quyền (938) → Lý Thái Tổ dời đô (1010)." },
  { tier: "advanced_review", minGrade: 4, maxGrade: 5, q: "Vì sao chiến thắng Bạch Đằng năm 938 có ý nghĩa đặc biệt trong lịch sử dân tộc?", a: "Chấm dứt hơn 1.000 năm Bắc thuộc, mở ra thời kỳ độc lập lâu dài", c: ["Mở đầu công cuộc Đổi mới", "Thành lập nước Văn Lang", "Dời đô về Thăng Long"], e: "Chiến thắng của Ngô Quyền khẳng định nền độc lập tự chủ của dân tộc." },
  { tier: "advanced_review", minGrade: 4, maxGrade: 5, q: "Ngày giải phóng hoàn toàn miền Nam, thống nhất đất nước là ngày nào?", a: "30/4/1975", c: ["19/8/1945", "2/9/1945", "7/5/1954"], e: "Chiến dịch Hồ Chí Minh toàn thắng vào trưa ngày 30/4/1975." },
  { tier: "advanced_review", minGrade: 4, maxGrade: 5, q: "Quốc hiệu 'Việt Nam Dân chủ Cộng hòa' ra đời gắn liền với sự kiện nào?", a: "Cách mạng tháng Tám và ngày Quốc khánh 2/9/1945", c: ["Chiến thắng Chi Lăng 1427", "Chiến thắng Điện Biên Phủ 1954", "Hiệp định Pa-ri 1973"], e: "Ngày 2/9/1945, Bác Hồ đọc Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hòa." },
];

const GEOGRAPHY_BANK = [
  // new_lesson
  { tier: "new_lesson", minGrade: 4, maxGrade: 5, q: "Đỉnh núi nào cao nhất Việt Nam nằm trên dãy Hoàng Liên Sơn?", a: "Phan-xi-păng", c: ["Ngọc Linh", "Bà Đen", "Lang Biang"], e: "Đỉnh Phan-xi-păng cao 3.143 m, được mệnh danh là 'Nóc nhà Đông Dương'." },
  { tier: "new_lesson", minGrade: 4, maxGrade: 5, q: "Thành phố nào là thủ đô của nước Cộng hòa Xã hội Chủ nghĩa Việt Nam?", a: "Hà Nội", c: ["Thành phố Hồ Chí Minh", "Đà Nẵng", "Hải Phòng"], e: "Hà Nội là thủ đô ngàn năm văn hiến nằm ở trung tâm Đồng bằng Bắc Bộ." },
  { tier: "new_lesson", minGrade: 4, maxGrade: 5, q: "Việt Nam nằm ở khu vực nào của châu Á?", a: "Đông Nam Á", c: ["Nam Á", "Tây Á", "Đông Bắc Á"], e: "Việt Nam nằm trên bán đảo Đông Dương thuộc khu vực Đông Nam Á." },
  { tier: "new_lesson", minGrade: 4, maxGrade: 5, q: "Châu lục nào có diện tích và dân số lớn nhất thế giới?", a: "Châu Á", c: ["Châu Âu", "Châu Phi", "Châu Đại Dương"], e: "Châu Á là châu lục rộng lớn nhất và đông dân nhất Trái Đất." },
  { tier: "new_lesson", minGrade: 4, maxGrade: 5, q: "Đại dương nào có diện tích lớn nhất trên Trái Đất?", a: "Thái Bình Dương", c: ["Đại Tây Dương", "Ấn Độ Dương", "Bắc Băng Dương"], e: "Thái Bình Dương rộng nhất và sâu nhất trong 4 đại dương." },

  // basic_review
  { tier: "basic_review", minGrade: 4, maxGrade: 5, q: "Vùng Tây Nguyên có đặc điểm địa hình nổi bật nào?", a: "Các cao nguyên xếp tầng", c: ["Đồng bằng thấp phẳng", "Quần đảo san hô", "Bãi bồi ven biển"], e: "Tây Nguyên gồm các cao nguyên rộng lớn như Kon Tum, Pleiku, Đắk Lắk, Lâm Viên." },
  { tier: "basic_review", minGrade: 4, maxGrade: 5, q: "Cây công nghiệp lâu năm nổi tiếng nhất ở Tây Nguyên là gì?", a: "Cà phê", c: ["Lúa nước", "Đay", "Cây sú vẹt"], e: "Đất đỏ ba-zan ở Tây Nguyên rất thích hợp trồng cà phê, hồ tiêu, cao su." },
  { tier: "basic_review", minGrade: 4, maxGrade: 5, q: "Đồng bằng nào là vựa lúa lớn nhất cả nước?", a: "Đồng bằng Nam Bộ", c: ["Đồng bằng Bắc Bộ", "Đồng bằng Thanh Hóa", "Trung du Bắc Bộ"], e: "Đồng bằng Nam Bộ rộng lớn và màu mỡ nhất, là vựa lúa và trái cây số 1 Việt Nam." },
  { tier: "basic_review", minGrade: 4, maxGrade: 5, q: "Khí hậu nước ta có tính chất chung là gì?", a: "Nhiệt đới ẩm gió mùa", c: ["Ôn đới lục địa", "Hàn đới", "Hoang mạc khô hạn"], e: "Nước ta có khí hậu nhiệt đới ẩm gió mùa, nóng ẩm và mưa nhiều theo mùa." },
  { tier: "basic_review", minGrade: 4, maxGrade: 5, q: "Hai quần đảo xa bờ lớn của Việt Nam trên Biển Đông là gì?", a: "Hoàng Sa và Trường Sa", c: ["Cát Bà và Cô Tô", "Phú Quốc và Côn Đảo", "Lý Sơn và Phú Quý"], e: "Quần đảo Hoàng Sa (Đà Nẵng) và Trường Sa (Khánh Hòa) thuộc chủ quyền Việt Nam." },

  // advanced_review
  { tier: "advanced_review", minGrade: 4, maxGrade: 5, q: "Vì sao Đồng bằng Nam Bộ trở thành vựa lúa và trái cây lớn nhất Việt Nam?", a: "Diện tích rộng lớn, đất phù sa màu mỡ, khí hậu nóng ẩm quanh năm", c: ["Địa hình núi cao hiểm trở", "Khí hậu lạnh quanh năm", "Ít sông ngòi"], e: "Nhờ phù sa sông Mê Kông và khí hậu cận xích đạo thuận lợi cho nông nghiệp." },
  { tier: "advanced_review", minGrade: 4, maxGrade: 5, q: "Trên phần đất liền, Việt Nam tiếp giáp với những quốc gia nào?", a: "Trung Quốc, Lào và Cam-pu-chia", c: ["Thái Lan, Lào và Mi-an-ma", "Trung Quốc, Thái Lan và Ma-lai-xi-a", "Lào, Cam-pu-chia và Xin-ga-po"], e: "Phía Bắc giáp Trung Quốc, phía Tây giáp Lào và Cam-pu-chia." },
  { tier: "advanced_review", minGrade: 4, maxGrade: 5, q: "Dòng sông nào bồi đắp nên Đồng bằng Bắc Bộ?", a: "Sông Hồng và sông Thái Bình", c: ["Sông Tiền và sông Hậu", "Sông Hương và sông Thu Bồn", "Sông Đồng Nai"], e: "Hệ thống sông Hồng và sông Thái Bình bồi tụ phù sa tạo nên Đồng bằng Bắc Bộ." },
  { tier: "advanced_review", minGrade: 4, maxGrade: 5, q: "Miền Bắc nước ta có mùa đông lạnh khác miền Nam chủ yếu do ảnh hưởng của gì?", a: "Gió mùa Đông Bắc", c: ["Gió mùa Tây Nam", "Thủy triều", "Động đất"], e: "Gió mùa Đông Bắc từ phương Bắc thổi xuống mang theo không khí lạnh vào mùa đông." },
];

module.exports = {
  VIETNAMESE_BANK,
  ENGLISH_BANK,
  SCIENCE_BANK,
  HISTORY_BANK,
  GEOGRAPHY_BANK,
};
