# Ext JS MVVM Adapter Template (Vite + TypeScript Strict + Tailwind CSS v4 + Zod)

Template khởi tạo ứng dụng web theo kiến trúc **Ext JS Modern MVVM** (`Model` / `Store` / `ViewModel` / `ViewController` / `View`) kết hợp **Vite**, **TypeScript Strict**, **Tailwind CSS v4**, **Zod**, và **Lucide Icons**.

## Trạng thái bản quyền & Sencha Registry

- Gói `@sencha/ext-modern` (`8.1.0`) và `@sencha/ext` (`8.1.0`) trên npm công khai sử dụng giấy phép **Commercial / GPLv3** (`SEE LICENSE IN license.txt`), không tương thích với template mã nguồn mở MIT nếu đóng gói trực tiếp.
- Private registry `npm.sencha.com` **chưa được cấu hình** trong môi trường hiện tại.
- Vì lý do bảo mật & bản quyền, template này **không** đóng gói mã nguồn Sencha SDK thương mại, `.npmrc` token hay license key. Thay vào đó, dự án cung cấp lớp **Type-Safe MVVM/Store Adapter** (`src/types/extjs.d.ts`, `src/lib/ext-adapter.ts`) mô phỏng đầy đủ kiến trúc Ext JS Modern để phát triển độc lập hoặc tích hợp `@sencha/ext-modern` / Sencha Cmd khi có license hợp lệ.

## Công nghệ & Phiên bản thực tế

- **Build Tool**: Vite `8.4.6`
- **Ngôn ngữ**: TypeScript `6.0.3` (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Styling**: Tailwind CSS `4.3.5` (`@tailwindcss/vite`, `@import "tailwindcss";`) + `clsx` `2.1.1` + `tailwind-merge` `3.7.3`
- **Validation**: Zod `4.6.7`
- **Icons**: Lucide `1.96.0`
- **Quality Gates**: ESLint `10.17.0` (Flat Config), Prettier `3.10.3` (`prettier-plugin-tailwindcss`), Husky `9.1.7`, `lint-staged` `17.7.1`, Commitlint `21.3.0`

## Cấu trúc thư mục (Feature-Based Hybrid)

```text
src/
├── components/ui/        # UI primitives dùng chung (button, card, badge)
├── config/env.ts         # Kiểm tra biến môi trường bằng Zod
├── features/example/     # Feature mẫu theo Ext JS MVVM
│   ├── api/              # HTTP calls (kèm fallback offline)
│   ├── components/       # ViewModel, ViewController, View
│   ├── schemas/          # Zod schemas
│   ├── stores/           # ExtModel & ExtStore
│   └── types/            # Domain types
├── lib/
│   ├── ext-adapter.ts    # ExtModel, ExtStore, ExtViewModel, ExtViewController, ExtView
│   └── http-client.ts    # Typed fetch wrapper
├── pages/                # Thin pages (Home, 404)
├── types/                # extjs.d.ts, api.ts
└── utils/cn.ts           # clsx + tailwind-merge
```

## Hướng dẫn chạy dự án

```bash
cp .env.example .env
npm install
npm run dev
```

Các lệnh kiểm tra chất lượng:

```bash
npm run type-check
npm run lint
npx prettier --check .
npm run build
```

## Tích hợp `@sencha/ext-modern` hoặc Sencha Cmd (Khi có License)

1. Đăng nhập Sencha private registry **ở máy cục bộ** (không commit `.npmrc`):
   ```bash
   npm login --registry=https://npm.sencha.com --scope=@sencha
   ```
2. Cài đặt gói chính thức:
   ```bash
   npm install @sencha/ext-modern
   ```
3. Hoặc nhúng bundle build từ **Sencha Cmd** thông qua `Ext.application` đã khai báo type sẵn trong `src/types/extjs.d.ts`, giữ nguyên lớp `src/features/*` và thay thế adapter trong `src/lib/ext-adapter.ts`.
