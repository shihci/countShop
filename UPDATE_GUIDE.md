# 專案更新與維護指南

這份指南是給您在**每次修改程式碼後**使用的。
如果您已經完成了 `DEPLOY.md` 中的初次設定，以後只需要參考這份文件即可。

## 1. 日常開發流程
當您想要修改設計或功能時：

1.  開啟終端機 (Terminal)。
2.  啟動開發伺服器（如果還沒啟動）：
    ```bash
    npm run dev
    ```
3.  修改程式碼，並在瀏覽器 (`http://localhost:5173/countShop/`) 確認修改結果。
4.  確認滿意後，按 `Ctrl + C` 停止開發伺服器。

## 2. 備份程式碼 (Git Backup)
這一步是將您的最新修改保存到 GitHub 的 `main` 分支（您的原始碼倉庫）。

請依序執行：

```bash
# 1. 加入所有修改的檔案
git add .

# 2. 提交修改說明 (引號內可寫成您這次改了什麼，例如 "修正顏色" 或 "新增功能")
git commit -m "update styles and features"

# 3. 推送到 GitHub (備份)
git push
```

## 3. 更新線上網站 (Re-deploy)
這一步是將最新的修改發布到 GitHub Pages（您的公開網站）。

### 方式 A：使用自動腳本 (推薦)
如果您之前能成功執行腳本：

```bash
sh deploy.sh
```

### 方式 B：手動指令 (Windows)
如果腳本無法執行，請手動輸入以下指令：

```bash
# 1. 重新打包網站
npm run build

# 2. 進入打包好的資料夾
cd dist

# 3. 初始化並提交
git init
git checkout -b main
git add -A
git commit -m 'deploy'

# 4. 強制更新到線上網站
git push -f https://github.com/shihci/countShop.git main:gh-pages

# 5. 回到上層目錄
cd ..
```

---
**小提醒**：
*   **步驟 2 (備份)** 和 **步驟 3 (發布)** 是分開的。
    *   如果您只是想存檔，做完步驟 2 即可。
    *   如果您希望別人能透過網址看到新版，一定要做完步驟 3。
