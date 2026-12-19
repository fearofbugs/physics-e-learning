# Thiết lập tài khoản và triển khai

Đây là cấu hình dự kiến cho một gia đình. Chưa triển khai dịch vụ hay kiểm thử chính sách trên một dự án Supabase thực tế. Trước khi cho học sinh sử dụng, thực hiện đầy đủ kiểm thử bên dưới. Không dùng cơ sở dữ liệu có dữ liệu quan trọng để thử lần đầu.

## 1. Tạo dự án Supabase

1. Tạo dự án Supabase riêng và lưu thông tin quản trị an toàn. Tắt đăng ký công khai trong cấu hình Auth. Tạo hai người dùng bằng chức năng quản trị Auth: một người anh và một học sinh. Xác nhận email theo cách quản trị phù hợp. Không chia sẻ mật khẩu qua mã nguồn.
2. Chạy `supabase/migrations/001_init.sql`, sau đó `supabase/migrations/002_secure_family_access.sql` trong SQL Editor với quyền quản trị. Migration 002 là bắt buộc: migration 001 một mình không an toàn cho triển khai.
3. Lấy UUID của hai tài khoản từ danh sách người dùng Auth. Trong SQL Editor, chạy lệnh sau sau khi thay UUID và email bằng thông tin thật. Không đặt mật khẩu hoặc khóa bí mật vào SQL lưu trong dự án.

```sql
insert into public.profiles (id, email, display_name, role)
values
  ('MENTOR-UUID', 'mentor@example.com', 'Admin', 'admin'),
  ('STUDENT-UUID', 'student@example.com', 'User', 'user');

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

## Cloudflare Workers and AI

The root `wrangler.toml` deploys the Vite `dist` directory and `workers/site/index.ts` together. Run `pnpm build` before a Wrangler deployment so Vite includes its public Supabase settings. Authenticate Wrangler with `pnpm exec wrangler login` in your own terminal. Preview with `pnpm exec wrangler deploy --dry-run`; deploying changes the hosted site and should only be done after review.

The chat endpoint verifies the Supabase session through Auth and checks that the account has an application profile before using Workers AI. It has bounded prompts and a Cloudflare rate limit (six requests per minute per account per Cloudflare location); this is approximate and not a global spending cap. Accepted questions and AI responses are stored in Supabase for the signed-in account and can be viewed by its linked admin. The chatbot notifies the learner. A question is saved before AI inference; an absent answer means no answer was saved. Rejected, invalid, offline or rate-limited requests are not recorded. Answers are written using the signed-in account, so history is not tamper-proof. Questions and recent conversation context are sent to Cloudflare Workers AI. AI answers can be wrong. The local Vite server does not implement `/api/chat`; use an authenticated Cloudflare Worker preview to test the complete flow.

Set the public Vite variables at build time; the Worker variables in `wrangler.toml` are also public values. Do not put a Supabase database password, secret key, or `service_role` key in the frontend or in Wrangler vars. Add the final deployed URL to Supabase Auth's allowed redirect URLs before testing password reset. The older essay-evaluator Worker is not part of this deployment and must not be deployed without authentication and abuse controls.
