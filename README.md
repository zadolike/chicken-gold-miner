<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/181XUBfyD9xlmIZN4FDe2NGZelyvJ3Bx8

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy to GitHub Pages

1. 如果站点托管在 `https://<user>.github.io/<repo>/`，先在 `.env` 或 `vite.config.ts` 同级目录下创建 `.env.production`，写入 `VITE_BASE_URL=/\<repo\>/`，这样构建时资源路径会被正确重写（不配置时默认使用 `./`，也能在大多数子路径正常工作）。
2. 执行 `npm run build` 生成静态文件（默认输出到 `dist/`）。
3. 将 `dist/` 内容发布到 GitHub Pages（例如推送到 `gh-pages` 分支或在仓库设置中选择 `GitHub Actions` / `Deploy from a branch` 并指向 `dist`）。完成后即可通过 GitHub Pages 直接访问。
