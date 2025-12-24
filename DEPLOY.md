# GitHub Pages 部署指南

您已經設定好 `vite.config.js` 的 `base` 路徑為 `/countShop/`。
以下是將專案部署到 GitHub Pages 的步驟。

## 1. 建立 GitHub Repository
1. 登入 GitHub。
2. 建立一個新的 Repository，名稱命名為 `countShop`。
3. **不要** 勾選 "Initialize with README" 或其他初始化選項（保持空白）。

## 2. 初始化本地專案並推送到 GitHub
請在終端機 (Terminal) 執行以下指令：

```bash
# 初始化 git
git init

# 加入所有檔案
git add .

# 提交第一次變更
git commit -m "initial commit"

# 設定主要分支為 main
git branch -M main

# 連結到您的 GitHub Repository
# 請將 <USERNAME> 替換為您的 GitHub 帳號名稱
git remote add origin https://github.com/<USERNAME>/countShop.git

# 推送程式碼
git push -u origin main
```

## 3. 部署到 GitHub Pages

有兩種方式可以部署：

### 方式 A：使用腳本 (推薦 Mac/Linux 或有安裝 Git Bash 的 Windows 用戶)
1. 找到專案目錄下的 `deploy.sh` 檔案。
2. 編輯 `deploy.sh`，將第 18 行的 `<USERNAME>` 改為您的 GitHub 帳號名稱。
3. 在終端機執行：
   ```bash
   sh deploy.sh
   ```

### 方式 B：手動部署 (適用於所有 Windows 用戶)
如果您無法執行 `.sh` 腳本，請依序執行以下指令：

```bash
# 1. 建置專案
npm run build

# 2. 進入建置好的資料夾
cd dist

# 3. 初始化臨時的 git
git init
git checkout -b main
git add -A
git commit -m 'deploy'

# 4. 強制推送到 gh-pages 分支
# 請將 <USERNAME> 替換為您的 GitHub 帳號名稱
git push -f https://github.com/<USERNAME>/countShop.git main:gh-pages

# 5. 回到上層目錄
cd ..
```

## 4. 設定 GitHub Pages
1. 回到 GitHub Repository 頁面。
2. 點擊 **Settings** (設定) > **Pages** (左側選單)。
3. 在 **Build and deployment** 下的 **Source** 選擇 **Deploy from a branch**。
4. 在 **Branch** 選擇 `gh-pages` 分支，資料夾選擇 `/ (root)`。
5. 點擊 **Save**。

稍等幾分鐘，您的網站就會在 `https://<USERNAME>.github.io/countShop/` 上線了！
