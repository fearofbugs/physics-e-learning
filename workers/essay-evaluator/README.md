# Cloudflare Worker — Chấm tự luận Vật lí 9

Worker mẫu sử dụng **Cloudflare Workers AI** (`@cf/meta/llama-3.1-8b-instruct`) để chấm câu trả lời tự luận theo rubric của từng bài.

## Cách triển khai

1. Cài Wrangler CLI và đăng nhập Cloudflare:
   ```bash
   npx wrangler login
   ```
2. Chạy thử local hoặc deploy từ thư mục này:
   ```bash
   cd workers/essay-evaluator
   npx wrangler deploy
   ```
3. Lấy URL Worker vừa deploy (ví dụ `https://physics-essay-evaluator.<subdomain>.workers.dev`) và điền vào file `.env` ở thư mục gốc:
   ```env
   VITE_CF_WORKER_EVAL_URL=https://physics-essay-evaluator.<subdomain>.workers.dev
   ```
4. Nên đặt biến `ALLOWED_ORIGIN` trong Cloudflare Dashboard thành domain chính thức của website học tập.
