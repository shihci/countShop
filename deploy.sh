#!/usr/bin/env sh

# 發生錯誤時終止腳本
set -e

# 建置
npm run build

# 移動至建置目錄
cd dist

# 部署到自定義網域
# echo 'www.example.com' > CNAME

git init
git checkout -b main
git add -A
git commit -m 'deploy'

# 部署到 https://<USERNAME>.github.io/<REPO>
git push -f git@github.com:<USERNAME>/countShop.git main:gh-pages

cd -
