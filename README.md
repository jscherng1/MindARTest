# MindAR 圖片辨識測試

這是一個最小的 WebAR 測試：掃描 `assets/card.png` 後，在圖片上顯示 Three.js 生成的 3D 幾何物件。

## 本機測試

請在此資料夾啟動任何靜態伺服器，例如：

```bash
npx serve .
```

手機測試必須使用 HTTPS 網址（或 localhost），因為瀏覽器會限制相機權限。部署到 GitHub Pages、Netlify 或 Vercel 後，直接把網址分享給手機即可。

## 替換成自己的圖片

用 MindAR Image Target Compiler 將圖片編譯成 `.mind` 檔，放到 `assets/`，再把 `index.html` 的預覽圖片和 `app.js` 的 `imageTargetSrc` 改成你的檔名。
