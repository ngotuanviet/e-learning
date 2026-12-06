# E-Learning Platform

Nền tảng học trực tuyến (E-Learning) xây dựng với **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **MongoDB (Mongoose)** và **Clerk Authentication**.

## Tính năng chính

- **Khám phá & Chi tiết khóa học**: Danh sách khóa học công khai, xem trước video giới thiệu, tổng số bài học, thời lượng, lượt xem tự động cập nhật và đánh giá từ học viên.
- **Khu vực học tập**: Lưu bài học đang học gần nhất (`localStorage`), phát video YouTube / Cloudflare R2, tự động chuyển bài tiếp theo khi kết thúc video, đánh dấu hoàn thành bài học và thanh tiến độ theo chương.
- **Đánh giá khóa học**: Học viên gửi đánh giá 1–5 sao kèm nhận xét; Admin duyệt/ẩn hoặc xóa đánh giá.
- **Mã giảm giá (Coupon) & Đơn hàng**: Áp dụng mã giảm giá theo phần trăm hoặc số tiền cố định, kiểm tra hạn sử dụng, lượt dùng và khóa học áp dụng; tạo và duyệt đơn hàng.
- **Trang quản trị (`/manage`)**: Quản lý khóa học, bài giảng/bài học, thành viên, đơn hàng, mã giảm giá, đánh giá với tìm kiếm, lọc trạng thái và phân trang đồng bộ URL.

## Công nghệ sử dụng

- **Framework**: Next.js 16, React 19, TypeScript
- **Styling & UI**: Tailwind CSS v4, Base UI, Lucide React, TinyMCE, SweetAlert2, React Toastify
- **Database**: MongoDB & Mongoose
- **Auth & Storage**: Clerk, Cloudflare R2 (`@aws-sdk/client-s3`), UploadThing
- **State & Validation**: Zustand, React Hook Form, Zod
- **Testing & CI**: Jest, React Testing Library, Playwright, GitHub Actions
- **Container**: Docker & Docker Compose

## Biến môi trường

Sao chép file `.env.example` thành `.env.local` và điền đầy đủ giá trị:

```bash
cp .env.example .env.local
```

Các biến cơ bản trong `.env.example`:

```env
MONGODB_URI=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
```

## Chạy dự án ở Local

```bash
# Cài đặt dependencies
npm install

# Chạy môi trường development
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) trên trình duyệt.

## Kiểm thử & CI

```bash
# Kiểm tra TypeScript & ESLint
npx tsc --noEmit
npm run lint

# Chạy Unit Test (Jest)
npm test
npm run test:ci

# Chạy E2E Test (Playwright - cài trình duyệt lần đầu bằng: npx playwright install chromium)
npm run test:e2e
```

Workflow CI được cấu hình sẵn tại [`.github/workflows/ci.yml`](.github/workflows/ci.yml) để tự động chạy `lint-and-typecheck`, `unit-tests` (Jest) và `e2e-tests` (Playwright) khi `push` hoặc tạo `pull_request` vào `main`/`master`.

## Chạy bằng Docker

```bash
# Build và khởi chạy app + MongoDB
docker compose --env-file .env.local up --build -d

# Xem logs ứng dụng
docker compose logs -f app

# Dừng các container
docker compose down
```

Ứng dụng sẽ chạy tại [http://localhost:3000](http://localhost:3000) và MongoDB tại cổng `27017`.
