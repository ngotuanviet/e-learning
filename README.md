# E-Learning Platform (Ucademy)

Nền tảng học trực tuyến (E-Learning) toàn diện xây dựng với **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **MongoDB (Mongoose)**, **Clerk Authentication**, **Cloudflare R2** và **SePay VietQR**.

---

## Tính năng chính

### Học viên & Khóa học
- **Khám phá & Chi tiết khóa học**: Danh sách khóa học công khai, xem trước video giới thiệu, tổng số bài học, tổng thời lượng, lượt xem tự động cập nhật và đánh giá từ học viên.
- **Khu vực học tập (`/study`, `/[course]/lesson`)**:
  - Phát video YouTube & Cloudflare R2 (presigned URL).
  - Tự động lưu và mở lại bài học gần nhất (`localStorage`), tự động chuyển bài tiếp theo khi xem xong video.
  - Đánh dấu hoàn thành bài học và thanh tiến độ theo từng chương.
- **Đánh giá khóa học**: Học viên gửi đánh giá 1–5 sao kèm nhận xét ngay trong bài học; đồng bộ điểm trung bình khóa học.
- **Bình luận đa cấp (Module Comment)**: Bình luận với `useTransition`, trả lời nhiều cấp, ẩn/hiện phản hồi, hiển thị thời gian tương đối.
- **Mã giảm giá (Coupon) & Thanh toán SePay**:
  - Áp dụng mã giảm giá theo phần trăm (`PERCENT`) hoặc số tiền (`AMOUNT`), kiểm tra hạn dùng, lượt dùng và khóa học áp dụng.
  - Trang thanh toán hiển thị mã **QR VietQR** tự động điền số tiền + nội dung `DH-xxxxxx`, tự động polling trạng thái và nhận **Webhook SePay** (`/api/webhook/sepay`) để tự động mở khóa học sau vài giây.

### Quản trị & Phân quyền (`/manage/*`)
- **Phân quyền theo vai trò (RBAC)**:
  - **Học viên (`USER`) / Chưa đăng nhập**: Chỉ thấy **Khám phá** và **Khu vực học tập**.
  - **Giảng viên (`EXPERT`)**: Truy cập **Quản lý khoá học**, **Quản lý bình luận**, **Quản lý đánh giá**.
  - **Quản trị viên (`ADMIN`)**: Toàn quyền tất cả các mục quản trị, bao gồm **Quản lý thành viên**, **Quản lý mã giảm giá**, **Quản lý đơn hàng**.
- **Kéo thả sắp xếp nội dung (Drag & Drop)**: Sắp xếp thứ tự Chương và Bài học (hoặc chuyển bài học sang chương khác) trực tiếp bằng kéo thả.
- **Quản lý thành viên**: Tìm kiếm, lọc theo vai trò/trạng thái, đổi quyền, khóa tài khoản (`BANNED`), cấp/gỡ khóa học thủ công.
- **Tìm kiếm, lọc trạng thái & phân trang**: Đồng bộ query string qua `useQueryString`, tái sử dụng `TableSearch`, `StatusFilter`, `Pagination`.
- **Tự động đồng bộ tài khoản**: Tự động đồng bộ người dùng từ Clerk sang MongoDB nếu chưa được tạo qua Webhook.

---

## Công nghệ sử dụng

- **Framework**: Next.js 16, React 19, TypeScript
- **Styling & UI**: Tailwind CSS v4, Base UI, Lucide React, TinyMCE, SweetAlert2, React Toastify
- **Database**: MongoDB & Mongoose 9
- **Auth & Storage**: Clerk (`@clerk/nextjs`), Cloudflare R2 (`@aws-sdk/client-s3`), UploadThing
- **Payment**: SePay VietQR & Webhook (`/api/webhook/sepay`)
- **State & Validation**: Zustand, React Hook Form, Zod
- **Testing & CI**: Jest, React Testing Library, Playwright, GitHub Actions
- **Container**: Docker & Docker Compose

---

## Biến môi trường

Sao chép `.env.example` thành `.env.local` và điền các giá trị tương ứng:

```bash
cp .env.example .env.local
```

```env
MONGODB_URI=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Cloudflare R2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_URL=

# SePay Payment Gateway
SEPAY_API_KEY=
NEXT_PUBLIC_SEPAY_BANK_CODE=
NEXT_PUBLIC_SEPAY_ACCOUNT_NUMBER=
NEXT_PUBLIC_SEPAY_ACCOUNT_NAME=
```

### Cấu hình Webhook SePay
1. Đăng nhập **[my.sepay.vn](https://my.sepay.vn)** $\rightarrow$ **Tích hợp** $\rightarrow$ **Webhooks** $\rightarrow$ **Thêm Webhook**.
2. Điền URL: `https://<domain-cua-ban>/api/webhook/sepay` (khi test ở local có thể dùng `ngrok` hoặc `cloudflared`).
3. Chọn sự kiện **Có tiền vào**, kiểu chứng thực **API Key** và điền khóa khớp với `SEPAY_API_KEY` trong `.env.local`.

---

## Chạy dự án ở Local

```bash
# Cài đặt dependencies
npm install

# Chạy môi trường development
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) trên trình duyệt.

---

## Kiểm thử & CI

```bash
# Kiểm tra TypeScript & ESLint
npx tsc --noEmit
npm run lint

# Chạy Unit & Component Test (Jest)
npm test
npm run test:ci

# Chạy E2E Test (Playwright - cài trình duyệt lần đầu: npx playwright install chromium)
npm run test:e2e
```

Workflow CI được cấu hình tại [`.github/workflows/ci.yml`](.github/workflows/ci.yml) gồm 3 jobs: `lint-and-typecheck`, `unit-tests` (Jest) và `e2e-tests` (Playwright).

---

## Chạy bằng Docker

```bash
# Build và khởi chạy app + MongoDB
docker compose --env-file .env.local up --build -d

# Xem logs ứng dụng
docker compose logs -f app

# Dừng các container
docker compose down
```

Ứng dụng chạy tại [http://localhost:3000](http://localhost:3000) và MongoDB tại cổng `27017`.
