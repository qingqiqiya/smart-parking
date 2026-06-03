# 🚀 智能停车辅助系统 - 云端部署指南

## 📋 部署前准备

✅ 已完成的配置：
- Vercel 部署配置 (vercel.json)
- Railway 部署配置 (railway.json)
- 环境变量支持
- Git 忽略文件 (.gitignore)

---

## 🌐 快速部署步骤

### 第一步：将代码推送到 GitHub

确保已安装 Git，然后在 PowerShell 中运行：

```powershell
cd d:\trae文件
git init
git add .
git commit -m "初始化项目"
git branch -M main
git remote add origin https://github.com/qingqiqiya/smart-parking.git
git push -u origin main
```

如果遇到认证问题，请在 GitHub 上创建 Personal Access Token。

---

### 第二步：部署后端到 Railway

1. 访问 https://railway.app/new
2. 选择 **"Deploy from GitHub repo"**
3. 选择你的 `smart-parking` 仓库
4. 点击 **"Variables"** → 添加以下环境变量：

| 变量名 | 值 |
|--------|-----|
| `MONGODB_URI` | 你的 MongoDB Atlas 连接字符串 |
| `JWT_SECRET` | `smart_parking_jwt_secret_key` |
| `PORT` | `5000` |

5. 点击 **"Deploy"** 等待部署完成
6. 部署成功后，复制你的 Railway 域名（类似 `https://smart-parking-production.up.railway.app`）

---

### 第三步：部署前端到 Vercel

1. 访问 https://vercel.com/new
2. 选择你的 `smart-parking` 仓库
3. 在项目设置中：
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Root Directory**: 选择 `frontend`

4. 添加环境变量：

| 变量名 | 值 |
|--------|-----|
| `VITE_API_URL` | 你的 Railway 域名（如 `https://smart-parking-production.up.railway.app`） |

5. 点击 **"Deploy"**

---

## 🎉 部署完成后

| 服务 | 访问地址 |
|------|---------|
| 前端页面 | Vercel 分配的域名（类似 `https://smart-parking.vercel.app`） |
| 后端 API | Railway 分配的域名（类似 `https://smart-parking-production.up.railway.app`） |

任何人都可以通过前端地址访问你的系统！

---

## ⚠️ 重要提示

1. **MongoDB Atlas IP 白名单**：确保在 MongoDB Atlas 中允许所有 IP 访问（0.0.0.0/0）
2. **免费套餐限制**：Railway 和 Vercel 的免费套餐有使用限制
3. **环境变量安全**：不要将 `.env` 文件提交到 Git

---

## 📱 本地开发

如需本地运行，确保：
- 前端：`cd frontend; npm run dev`
- 后端：`cd backend; npm run dev`
