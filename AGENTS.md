# Hướng dẫn cho agent

## Mục tiêu và phạm vi
- Website học Khoa học tự nhiên 9 cho hai anh em, trước tiên hoàn thiện Vật lí theo bộ Chân trời sáng tạo. Không nhầm với Kết nối tri thức.
- Học sinh ưu tiên dùng máy tính, cần cách giải thích dễ tiếp cận, thí nghiệm tương tác và bài tập theo SGK, thêm vận dụng giúp hiểu sâu.
- Người anh giao thêm bài và theo dõi tiến độ. Sau này mở rộng Hóa, Sinh và chatbot.

## Công nghệ
- React, TypeScript, Vite và pnpm. Supabase dành cho xác thực và dữ liệu khi được cấu hình. Mục tiêu vận hành trong hạn mức miễn phí, ngoài phí domain.
- Trước khi phát triển nội dung đọc docs/README.md và các tài liệu tương ứng. Nội dung là nghiên cứu tóm tắt, cần đối chiếu SGK và kiểm tra khoa học trước khi xuất bản.
- Không công bố khóa bí mật trong frontend. Dùng biến môi trường và phân quyền Supabase theo từng tài khoản; không coi việc ẩn nút giao diện là phân quyền.
- Lưu bài tự luận bằng văn bản. Dự kiến đánh giá qua model Cloudflare trong giai đoạn sau, hiển thị là đánh giá tự động và cho phép xem lại. Không giả vờ chức năng AI đã hoạt động.
- Ưu tiên minh họa tương tác chính xác về vật lí; 3D khi hữu ích và 2D khi giải thích rõ hơn. Ghi rõ mô hình lý tưởng, điều kiện và đơn vị.
- Giao diện hiện đại, tối giản, thân thiện; hỗ trợ bàn phím, nhãn điều khiển và bố cục màn hình nhỏ.
- Không sao chép nguyên văn SGK hoặc hình có bản quyền vào sản phẩm; tự biên soạn và dẫn nguồn.

## Kiểm tra
- Dùng `pnpm install`, `pnpm dev`, `pnpm build`. Kiểm tra công thức, đơn vị, giới hạn của mô phỏng và các trường hợp đặc biệt trước khi công bố.
- Không khẳng định có chức năng chưa hoàn thành. Thay đổi cơ sở dữ liệu cần có migration, chính sách truy cập và hướng dẫn thiết lập.

## Giao diện học tập
- Khi học, ưu tiên một cột đọc yên tĩnh theo luồng tương tự hội thoại, nội dung và thí nghiệm là trung tâm. Ẩn điều hướng phụ; nút quay về lộ trình luôn dễ tìm khi cuộn.
- Dùng font hệ thống hỗ trợ tiếng Việt: `system-ui, -apple-system, "Segoe UI", Arial, sans-serif`. Không chọn font thiếu dấu tiếng Việt; nếu thay font phải kiểm tra dấu và phương án dự phòng.
- Chữ nội dung bài khoảng 18px trên desktop, ít nhất 17px trên màn hình nhỏ; dòng thoáng, độ tương phản rõ và chiều rộng đoạn đọc hợp lý. Điều khiển, ghi chú và đáp án cũng phải dễ đọc và có nhãn.
- Mỗi bài cần đủ để học độc lập: tình huống, thí nghiệm hoặc minh họa phù hợp, giải thích khái niệm, công thức cùng ký hiệu và điều kiện, ví dụ giải từng bước, luyện tập và phản hồi. Tăng dần độ khó cho học sinh trung bình khá.
- `docs/physics` chứa tài liệu theo Kết nối tri thức; đối chiếu SGK Chân trời sáng tạo và số bài trước khi dùng. Không khẳng định nội dung bài hoặc ngân hàng câu hỏi đầy đủ khi chưa được kiểm tra.
