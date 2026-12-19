import type { Lesson, TopicReview } from '../../types'

export const topic5Lessons: Lesson[] = [
  {
    id: 14,
    subject: 'physics',
    title: 'Năng lượng của Trái Đất và năng lượng hóa thạch',
    topic: 'Năng lượng với cuộc sống',
    topicNo: 5,
    opening: 'Gió thổi, mưa rơi, sông chảy và cả than đá dưới lòng đất—tất cả đều liên quan đến một "nhà máy" năng lượng khổng lồ duy nhất. Nguồn gốc đó là gì và nhiên liệu hóa thạch có vấn đề gì?',
    goals: [
      'Mô tả được vòng năng lượng trên Trái Đất bắt nguồn từ Mặt Trời.',
      'Hiểu nhiên liệu hóa thạch (than đá, dầu mỏ, khí thiên nhiên) là năng lượng không tái tạo.',
      'Phân tích được ưu điểm và tác động môi trường khi đốt nhiên liệu hóa thạch.',
    ],
    prompt: 'Chọn một nhánh trong vòng năng lượng (Mưa & Thủy năng / Gió / Sinh khối & Hóa thạch) để theo dõi chuỗi chuyển hóa từ Mặt Trời.',
    simple: 'Mặt Trời giống như "cục pin trung tâm" của Trái Đất: nó làm nước biển bay hơi tạo mưa trên núi (thủy năng), làm không khí nóng lạnh khác nhau tạo ra gió (động năng), và nuôi cây cối lớn lên (hóa năng). Xác sinh vật bị vùi lấp hàng trăm triệu năm biến thành than, dầu, khí—nhưng ta đang đốt hết chúng nhanh gấp hàng triệu lần tốc độ tự nhiên tạo ra!',
    steps: [
      {
        title: '1. Vòng năng lượng trên Trái Đất từ Mặt Trời',
        explanation: 'Bức xạ Mặt Trời làm nước bay hơi thành mây, mưa (tạo thế năng nước trên cao); làm khí quyển nóng không đều sinh ra gió; và giúp thực vật quang hợp tích trữ hóa năng.',
        analogy: 'Ví dụ thực tế: Cơn mưa rào làm đầy hồ thủy điện Hòa Bình trên núi cao thực chất là nhờ nắng Mặt Trời làm nước biển ngoài đại dương bốc hơi, bay vào đất liền và rơi xuống núi!',
        observePrompt: 'Bấm chọn từng nhánh trong mô phỏng để nhìn chấm năng lượng đi từ Mặt Trời qua các bước biến đổi.',
      },
      {
        title: '2. Năng lượng hóa thạch',
        explanation: 'Than đá, dầu mỏ, khí thiên nhiên hình thành từ xác động thực vật bị vùi lấp hàng trăm triệu năm. Chúng thuộc nhóm **năng lượng không tái tạo** (sẽ cạn kiệt dần).',
      },
      {
        title: '3. Ưu điểm và nhược điểm môi trường',
        explanation: 'Ưu điểm: dễ khai thác công nghiệp, tỏa nhiệt lớn, dễ vận chuyển. Nhược điểm: phát thải khí $\\text{CO}_2$ gây hiệu ứng nhà kính (biến đổi khí hậu), $\\text{SO}_2, \\text{NO}_x$ gây mưa acid và bụi mịn.',
      },
    ],
    formulas: [
      {
        label: 'Chuỗi vòng năng lượng Trái Đất',
        latex: String.raw`\text{Mặt Trời} \;\rightarrow\; \text{bay hơi/nóng khí/quang hợp} \;\rightarrow\; \text{mưa, gió, sinh khối}`,
        symbols: 'Nhiên liệu hóa thạch là hóa năng tích tụ trong thời gian địa chất hàng trăm triệu năm.',
      },
    ],
    misconceptions: [
      'Nghĩ rằng dầu mỏ và than đá có thể tự tái tạo nhanh trong vài chục năm như cây trồng.',
    ],
    recap: [
      'Mặt Trời là nguồn gốc của hầu hết các dạng năng lượng trong vòng năng lượng Trái Đất.',
      'Than đá, dầu mỏ, khí thiên nhiên là năng lượng không tái tạo và gây phát thải khí nhà kính khi đốt.',
    ],
    examples: [
      {
        id: 'ex-14-1',
        title: 'Ví dụ: Giải thích nguồn gốc của gió và mưa',
        problem: 'Giải thích vì sao có thể nói năng lượng của gió và thủy điện đều bắt nguồn từ Mặt Trời?',
        hint: 'Xét xem Mặt Trời làm gì với nước biển và bầu khí quyển.',
        steps: [
          'Với mưa/thủy điện: Nhiệt từ Mặt Trời làm nước sông biển bay hơi lên cao (tích trữ thế năng), ngưng tụ thành mây và rơi xuống vùng núi tạo dòng chảy.',
          'Với gió: Mặt Trời đốt nóng các vùng trên Trái Đất không đều gây chênh lệch áp suất khí quyển, khiến không khí dịch chuyển tạo thành gió.',
        ],
        finalAnswer: 'Cả hai đều là kết quả chuyển hóa từ quang năng và nhiệt năng của Mặt Trời.',
      },
    ],
    exercises: [
      {
        id: 'b14-q1',
        kind: 'mcq',
        difficulty: 'nhan-biet',
        prompt: 'Nhóm nhiên liệu nào sau đây toàn là **nhiên liệu hóa thạch** (năng lượng không tái tạo)?',
        options: [
          'Gió, thủy triều, ánh sáng mặt trời',
          'Than đá, dầu mỏ, khí thiên nhiên',
          'Củi khô, khí biogas, địa nhiệt',
          'Nước chảy, sóng biển, pin mặt trời',
        ],
        answer: 1,
        solution: 'Than đá, dầu mỏ và khí thiên nhiên là các nhiên liệu hóa thạch hình thành qua hàng trăm triệu năm, thuộc nhóm không tái tạo.',
      },
      {
        id: 'b14-q2b',
        kind: 'mcq',
        difficulty: 'thong-hieu',
        prompt: 'Nguồn năng lượng ban đầu tạo ra sức gió thổi trên Trái Đất chủ yếu đến từ đâu?',
        options: [
          'Do Trái Đất tự quay quanh Mặt Trăng',
          'Do Mặt Trời đốt nóng các vùng khí quyển không đều tạo chênh lệch áp suất',
          'Do sóng biển đẩy không khí',
          'Do đốt nhiên liệu hóa thạch',
        ],
        answer: 1,
        solution: 'Bức xạ Mặt Trời làm các vùng trên mặt đất và khí quyển nóng lên khác nhau, sinh ra chênh lệch áp suất khiến không khí chuyển động tạo thành gió.',
      },
      {
        id: 'b14-q2c',
        kind: 'mcq',
        difficulty: 'thong-hieu',
        prompt: 'Hạn chế lớn nhất về mặt tài nguyên của than đá và dầu mỏ là gì?',
        options: [
          'Không tỏa nhiệt khi đốt',
          'Là nguồn không tái tạo, mất hàng trăm triệu năm mới hình thành nên sẽ cạn kiệt',
          'Chỉ dùng được vào ban ngày',
          'Không thể vận chuyển đi xa',
        ],
        answer: 1,
        solution: 'Nhiên liệu hóa thạch hình thành trong thời gian địa chất hàng trăm triệu năm nên tốc độ khai thác nhanh hơn rất nhiều so với tự nhiên bổ sung.',
      },
      {
        id: 'b14-q2',
        kind: 'mcq',
        difficulty: 'thong-hieu',
        prompt: 'Khí thải nào sinh ra khi đốt nhiên liệu hóa thạch là nguyên nhân chính làm tăng hiệu ứng nhà kính và nóng lên toàn cầu?',
        options: ['Khí $\\text{O}_2$', 'Khí $\\text{N}_2$', 'Khí $\\text{CO}_2$', 'Hơi nước tinh khiết'],
        answer: 2,
        solution: 'Đốt than, dầu, khí giải phóng lượng lớn khí $\\text{CO}_2$ vào khí quyển, làm tăng hiệu ứng nhà kính.',
      },
      {
        id: 'b14-e1',
        kind: 'essay',
        difficulty: 'van-dung',
        prompt: 'Vì sao các quốc gia hiện nay đều cố gắng giảm dần phụ thuộc vào nhiệt điện than và chuyển sang các nguồn năng lượng sạch hơn, dù than đá hiện vẫn tương đối rẻ?',
        rubric: 'Nêu được ít nhất 2 ý: (1) Than đá là nguồn tài nguyên hữu hạn (không tái tạo), sẽ cạn kiệt; (2) Đốt than phát thải nhiều khí nhà kính ($\\text{CO}_2$) gây biến đổi khí hậu, cùng khí $\\text{SO}_2, \\text{NO}_x$ và bụi mịn gây ô nhiễm không khí, mưa acid và ảnh hưởng sức khỏe con người.',
        sampleSolution: 'Dù chi phí khai thác than trước mắt còn thấp, nhiệt điện than có hai hạn chế lớn: thứ nhất, than đá là nhiên liệu hóa thạch **không tái tạo** nên sẽ cạn kiệt; thứ hai, việc đốt than thải ra rất nhiều khí $\\text{CO}_2$ gây biến đổi khí hậu toàn cầu, cùng bụi mịn và khí gây mưa acid ảnh hưởng nghiêm trọng đến môi trường và sức khỏe.',
      },
    ],
    simulation: 'earth',
    source: 'bai-16.md',
  },
  {
    id: 15,
    subject: 'physics',
    title: 'Một số dạng năng lượng tái tạo',
    topic: 'Năng lượng với cuộc sống',
    topicNo: 5,
    opening: 'Ánh nắng, gió biển và dòng nước chảy đều có thể tạo ra điện sạch. Mỗi dạng năng lượng tái tạo biến đổi năng lượng thế nào và có điểm gì cần cân nhắc?',
    goals: [
      'Nêu được khái niệm năng lượng tái tạo và kể tên các nguồn chính: mặt trời, gió, nước, sinh khối, địa nhiệt.',
      'Mô tả được chuỗi biến đổi năng lượng trong pin mặt trời, tuabin gió, nhà máy thủy điện.',
      'Đánh giá được ưu điểm và nhược điểm thực tế của từng nguồn năng lượng.',
    ],
    prompt: 'Chọn nguồn năng lượng tái tạo (Mặt Trời / Gió / Thủy điện) và thay đổi cường độ tự nhiên để xem công suất phát điện và hiệu suất.',
    simple: 'Năng lượng tái tạo giống như "nguồn tự nhiên tự nạp đầy lại mỗi ngày" (nắng mai lại lên, gió vẫn thổi, mưa vẫn rơi). Nhưng không có phép màu nào đạt hiệu suất 100%: nắng phụ thuộc thời tiết, gió lúc mạnh lúc yếu, còn đập thủy điện thì tốn diện tích và ảnh hưởng dòng sông.',
    steps: [
      {
        title: '1. Pin mặt trời & Điện mặt trời',
        explanation: 'Tấm pin quang điện biến đổi trực tiếp **quang năng** thành **điện năng**. Ưu điểm: sạch, không tiếng ồn. Nhược điểm: phụ thuộc ngày/đêm, mây mưa, cần pin lưu trữ.',
      },
      {
        title: '2. Năng lượng gió & Thủy điện',
        explanation: 'Tuabin gió biến **động năng** của gió thành **điện năng** (nhờ máy phát điện). Nhà máy thủy điện biến **thế năng/động năng** của dòng nước thành **điện năng**.',
        analogy: 'Ví dụ đời thường: Đèn đường năng lượng mặt trời ban ngày hứng nắng sạc vào pin lưu trữ bên trong, đến tối tự động bật sáng mà không cần kéo dây điện lưới.',
        observePrompt: 'Trong mô phỏng, đổi qua lại giữa Điện mặt trời, Điện gió, Thủy điện và kéo mức cường độ để thấy sản lượng điện thay đổi.',
      },
      {
        title: '3. Sinh khối & Địa nhiệt',
        explanation: 'Sinh khối (rơm rạ, bã mía, khí biogas) và địa nhiệt (nhiệt từ lòng đất) cũng là các nguồn tái tạo hữu ích cho đun nấu và phát điện.',
      },
    ],
    formulas: [
      {
        label: 'Chuỗi biến đổi năng lượng tái tạo',
        latex: String.raw`\text{Quang năng / Cơ năng} \;\xrightarrow{\text{Pin / Máy phát}}\; \text{Điện năng} + \text{Nhiệt hao phí}`,
        symbols: 'Hiệu suất luôn nhỏ hơn $100\\%$ vì luôn có một phần năng lượng hao phí (ma sát, nhiệt).',
      },
    ],
    misconceptions: [
      'Nghĩ rằng năng lượng tái tạo hoàn toàn không có nhược điểm hoặc không tác động gì tới môi trường (ví dụ: hồ thủy điện làm thay đổi hệ sinh thái dòng sông).',
    ],
    recap: [
      'Năng lượng tái tạo được bổ sung liên tục trong tự nhiên và ít phát thải khí nhà kính.',
      'Pin mặt trời: quang năng $\\rightarrow$ điện năng; Tuabin gió & Thủy điện: cơ năng $\\rightarrow$ điện năng.',
    ],
    examples: [
      {
        id: 'ex-15-1',
        title: 'Ví dụ: Điện gió và điện mặt trời ở miền Trung – Nam Việt Nam',
        problem: 'Tại sao các tỉnh như Ninh Thuận, Bình Thuận, Bạc Liêu lại phát triển mạnh cả điện mặt trời lẫn điện gió?',
        hint: 'Liên hệ đặc điểm khí hậu nắng nhiều và bờ biển dài có gió ổn định.',
        steps: [
          'Khu vực này có số giờ nắng cao trong năm và cường độ bức xạ mặt trời mạnh $\\rightarrow$ thuận lợi cho điện mặt trời.',
          'Đường bờ biển dài, tốc độ gió lớn và ổn định quanh năm $\\rightarrow$ thuận lợi cho điện gió trên bờ và ngoài khơi.',
        ],
        finalAnswer: 'Do hội tụ đồng thời bức xạ mặt trời cao và nguồn gió biển ổn định.',
      },
    ],
    exercises: [
      {
        id: 'b15-q1',
        kind: 'mcq',
        difficulty: 'nhan-biet',
        prompt: 'Pin mặt trời (tấm quang điện) thực hiện sự biến đổi năng lượng nào?',
        options: [
          'Cơ năng thành điện năng',
          'Quang năng thành điện năng',
          'Hóa năng thành điện năng',
          'Nhiệt năng thành cơ năng',
        ],
        answer: 1,
        solution: 'Pin quang điện biến đổi trực tiếp quang năng (ánh sáng) thành điện năng.',
      },
      {
        id: 'b15-q2b',
        kind: 'mcq',
        difficulty: 'nhan-biet',
        prompt: 'Ở tuabin gió, dạng năng lượng nào của gió được biến đổi thành điện năng?',
        options: ['Quang năng', 'Động năng của luồng không khí chuyển động', 'Hóa năng', 'Nhiệt năng'],
        answer: 1,
        solution: 'Gió thổi mang động năng làm quay cánh quạt tuabin, kéo theo máy phát điện tạo ra điện năng.',
      },
      {
        id: 'b15-q2c',
        kind: 'mcq',
        difficulty: 'thong-hieu',
        prompt: 'Nguồn năng lượng nào sau đây **KHÔNG** thuộc nhóm năng lượng tái tạo?',
        options: ['Năng lượng mặt trời', 'Năng lượng thủy triều', 'Khí đốt tự nhiên (khí hóa thạch)', 'Năng lượng sinh khối (biogas)'],
        answer: 2,
        solution: 'Khí đốt tự nhiên là nhiên liệu hóa thạch (không tái tạo). Mặt trời, thủy triều và sinh khối đều là năng lượng tái tạo.',
      },
      {
        id: 'b15-q2',
        kind: 'mcq',
        difficulty: 'thong-hieu',
        prompt: 'Nhược điểm chung lớn nhất của điện mặt trời và điện gió khi vận hành lưới điện quốc gia là gì?',
        options: [
          'Thải ra quá nhiều khí $\\text{CO}_2$',
          'Nguồn phát không ổn định, phụ thuộc thời tiết và ngày/đêm',
          'Tạo ra chất thải phóng xạ',
          'Làm cạn kiệt nguồn nước ngầm',
        ],
        answer: 1,
        solution: 'Cường độ nắng và tốc độ gió thay đổi theo thời tiết, mùa và ngày/đêm nên cần hệ thống lưu trữ hoặc nguồn điện dự phòng.',
      },
      {
        id: 'b15-e1',
        kind: 'essay',
        difficulty: 'van-dung',
        prompt: 'Nếu gia đình bạn dự định lắp hệ thống điện mặt trời trên mái nhà, hãy nêu 2 lợi ích và 2 điểm cần lưu ý (hạn chế) để gia đình cân nhắc.',
        rubric: 'Nêu được: (1) 2 lợi ích: giảm tiền điện hàng tháng, sử dụng nguồn năng lượng sạch bảo vệ môi trường (hoặc mái nhà mát hơn); (2) 2 lưu ý/hạn chế: chi phí đầu tư ban đầu cao, ban đêm hoặc ngày mưa ít điện nên vẫn cần lưới điện hoặc pin lưu trữ, cần vệ sinh bề mặt tấm pin định kì.',
        sampleSolution: '**Lợi ích:** (1) Tiết kiệm tiền điện sinh hoạt ban ngày và giảm hóa đơn hàng tháng; (2) Dùng năng lượng sạch, không phát thải khí nhà kính và giúp mái nhà đỡ nóng. **Điểm cần lưu ý:** (1) Chi phí lắp đặt ban đầu tương đối cao; (2) Ban đêm hoặc trời nhiều mây không phát đủ điện nên vẫn phải kết nối điện lưới hoặc đầu tư thêm bộ pin lưu trữ, đồng thời cần lau rửa bụi trên tấm pin định kì.',
      },
    ],
    simulation: 'renewable',
    source: 'bai-17.md',
  },
]

export const topic5Review: TopicReview = {
  topicNo: 5,
  title: 'Năng lượng với cuộc sống',
  summaryPoints: [
    'Mặt Trời là nguồn năng lượng gốc duy trì vòng năng lượng trên Trái Đất (mưa, gió, sinh khối).',
    'Nhiên liệu hóa thạch (than, dầu, khí) là nguồn không tái tạo và phát thải $\\text{CO}_2$, $\\text{SO}_2$.',
    'Năng lượng tái tạo (mặt trời, gió, nước, sinh khối, địa nhiệt) sạch hơn nhưng cần giải pháp lưu trữ và cân bằng lưới điện.',
  ],
  keyFormulas: [
    {
      label: 'Chuyển hóa năng lượng sạch',
      latex: String.raw`\text{Quang/Cơ năng} \;\rightarrow\; \text{Điện năng}`,
      symbols: 'Luôn có hiệu suất $< 100\\%$ do hao phí nhiệt và ma sát.',
    },
  ],
  exercises: [
    {
      id: 'r5-q1',
      kind: 'mcq',
      difficulty: 'thong-hieu',
      prompt: 'Trong nhà máy thủy điện, năng lượng của nước trên hồ chứa cao được chuyển hóa theo trình tự nào?',
      options: [
        'Quang năng $\\rightarrow$ Điện năng',
        'Thế năng $\\rightarrow$ Động năng $\\rightarrow$ Điện năng',
        'Hóa năng $\\rightarrow$ Nhiệt năng $\\rightarrow$ Điện năng',
        'Điện năng $\\rightarrow$ Thế năng',
      ],
      answer: 1,
      solution: 'Nước ở trên cao có thế năng trọng trường; khi chảy xuống làm quay tuabin (động năng) và máy phát tạo ra điện năng.',
    },
    {
      id: 'r5-e1',
      kind: 'essay',
      difficulty: 'van-dung',
      prompt: 'Tại sao việc tiết kiệm điện năng cũng đồng nghĩa với việc bảo vệ môi trường?',
      rubric: 'Nêu được: (1) Phần lớn điện năng hiện nay vẫn có đóng góp từ nhiệt điện đốt nhiên liệu hóa thạch; (2) Tiết kiệm điện giúp giảm nhu cầu sản xuất điện, từ đó giảm lượng than/khí đốt bị tiêu thụ và giảm phát thải khí $\\text{CO}_2$, khí độc ra môi trường.',
      sampleSolution: 'Hiện nay một phần lớn điện năng vẫn được sản xuất từ các nhà máy nhiệt điện đốt than và khí tự nhiên. Khi chúng ta tiết kiệm điện, nhu cầu phát điện giảm xuống, giúp giảm lượng nhiên liệu hóa thạch bị đốt cháy, đồng thời giảm lượng khí $\\text{CO}_2$ gây hiệu ứng nhà kính và các chất ô nhiễm thải ra bầu khí quyển.',
    },
  ],
}
