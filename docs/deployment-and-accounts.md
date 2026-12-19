# Thiết lập tài khoản và triển khai

Đây là cấu hình dự kiến cho một gia đình. Chưa triển khai dịch vụ hay kiểm thử chính sách trên một dự án Supabase thực tế. Trước khi cho học sinh sử dụng, thực hiện đầy đủ kiểm thử bên dưới. Không dùng cơ sở dữ liệu có dữ liệu quan trọng để thử lần đầu.

## 1. Tạo dự án Supabase

1. Tạo dự án Supabase riêng và lưu thông tin quản trị an toàn. Tắt đăng ký công khai trong cấu hình Auth. Tạo hai người dùng bằng chức năng quản trị Auth: một người anh và một học sinh. Xác nhận email theo cách quản trị phù hợp. Không chia sẻ mật khẩu qua mã nguồn.
2. Chạy `supabase/migrations/001_init.sql`, sau đó `supabase/migrations/002_secure_family_access.sql` trong SQL Editor với quyền quản trị. Migration 002 là bắt buộc: migration 001 một mình không an toàn cho triển khai.
3. Lấy UUID của hai tài khoản từ danh sách người dùng Auth. Trong SQL Editor, chạy lệnh sau sau khi thay UUID và email bằng thông tin thật. Không đặt mật khẩu hoặc khóa bí mật vào SQL lưu trong dự án.

```sql
insert into public.profiles (id, email, display_name, role)
values
  ('MENTOR-UUID', 'mentor@example.com', 'Anh', 'mentor'),
  ('STUDENT-UUID', 'student@example.com', 'Em', 'student');

insert into public.mentor_students (mentor_id, student_id)
values ('MENTOR-UUID', 'STUDENT-UUID');
```

Chạy bước này bằng quản trị viên đáng tin cậy. Không cho phép tài khoản frontend tạo hay sửa vai trò và liên kết. Với dữ liệu đã tồn tại, tạo liên kết cho các tài khoản tương ứng sau migration; sao lưu và kiểm tra trước khi áp dụng.

## 2. Chạy trên máy

Sao chép `.env.example` thành `.env.local`, điền `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` từ cấu hình API của dự án. Đây là khóa client công khai; tuyệt đối không dùng khóa `service_role` hoặc secret trong biến `VITE_`. Để `VITE_CF_WORKER_EVAL_URL` trống nếu chưa triển khai dịch vụ đánh giá. Chạy `pnpm install` và `pnpm dev`. Đăng nhập học sinh từ trang học; vào `/#/mentor` bằng tài khoản người anh.

## 3. Triển khai giao diện

Chọn dịch vụ static hosting hỗ trợ Vite, cấu hình lệnh cài `pnpm install --frozen-lockfile`, lệnh build `pnpm build`, thư mục xuất bản `dist`, cùng hai biến môi trường Supabase ở trên. Xác minh giá và hạn mức hiện tại của nhà cung cấp trước khi dùng. Bật HTTPS và cấu hình URL trang web trong Supabase Auth theo môi trường được sử dụng. Không đưa Worker AI lên công khai cho đến khi có xác thực, giới hạn sử dụng và kiểm soát chi phí phù hợp.

## 4. Kiểm thử trước khi chia sẻ

- Đăng nhập từng tài khoản, làm mới trang và đăng xuất; kiểm tra bằng hai trình duyệt hoặc thiết bị.
- Học sinh hoàn thành bài, làm bài trắc nghiệm, lưu tự luận; người anh thấy dữ liệu tương ứng, giao bài, xem bài đã nộp và lưu nhận xét.
- Dùng tài khoản học sinh thử gọi trực tiếp API để đổi `profiles.role`, đọc hoặc sửa dữ liệu học sinh khác, sửa nhận xét, sửa bài giao và tạo liên kết. Các thao tác phải bị từ chối. Kiểm tra thêm tài khoản mentor không được liên kết cũng không thể đọc dữ liệu của học sinh.
- Kiểm tra báo lỗi khi mất mạng và sau khi kết nối lại. Xem lại dữ liệu và chính sách trong Supabase trước khi đưa dữ liệu thật vào.
- Chỉ trạng thái bài tự đánh dấu, không phải bằng chứng đã hiểu bài. Công thức và nội dung phải được đối chiếu SGK Chân trời sáng tạo trước khi xuất bản.

## Giới hạn hiện tại

- Bài học có thể mở khi chưa đăng nhập; tiến độ khách không tự nhập vào tài khoản. Lưu trên máy là riêng từng tài khoản từ phiên bản mới. Dữ liệu tự luận lưu theo khóa cũ vẫn còn trong localStorage nhưng chưa có chức năng nhập.
- Tự luận được gửi lên cloud để người anh xem, nhưng trang học hiện chưa tải lại bản tự luận và nhận xét từ cloud trên thiết bị khác. Không coi đây là tính năng đồng bộ tự luận hoàn chỉnh.
- Không có hàng đợi tự đồng bộ khi ngoại tuyến; sau lỗi cần thử lưu lại. Các lượt làm bài khách không được lưu lên cloud.
- Không có đánh giá AI hoạt động nếu Worker chưa được cấu hình. Cần xem lại bảo mật Worker trước khi bật.
- Tạo bản sao lưu dữ liệu theo khả năng của gói Supabase đã chọn và định kỳ thử khôi phục; không xem bộ nhớ trình duyệt là bản sao lưu.
