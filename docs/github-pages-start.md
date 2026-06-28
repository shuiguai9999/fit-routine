# GitHub Pages 起步指南

这份项目当前是纯静态 PWA，不需要构建命令。GitHub Pages 可以直接发布仓库根目录。

## 推荐仓库结构

如果你想同时维护个人主页和这个工具，建议分两个仓库：

- `你的用户名.github.io`：个人主页，对应 `https://你的用户名.github.io/`
- `fit-routine`：这个健康执行工具，对应 `https://你的用户名.github.io/fit-routine/`

## 第一次发布 Fit Routine

### 1. 在 GitHub 创建仓库

在 GitHub 新建仓库：

- Repository name：`fit-routine`
- Visibility：建议先选 Public，因为 GitHub Pages 免费公开站点最顺
- 不要勾选初始化 README、`.gitignore` 或 License，本地项目里已经有文件

### 2. 本地初始化 Git 并提交

在项目目录运行：

```powershell
git init
git branch -M main
git add .
git commit -m "Initial Fit Routine PWA"
```

### 3. 连接远程仓库

把下面的 `YOUR_NAME` 换成你的 GitHub 用户名：

```powershell
git remote add origin https://github.com/YOUR_NAME/fit-routine.git
git push -u origin main
```

### 4. 开启 GitHub Pages

进入 GitHub 仓库页面：

1. 打开 `Settings`
2. 左侧打开 `Pages`
3. Source 选择 `Deploy from a branch`
4. Branch 选择 `main`
5. Folder 选择 `/root`
6. 保存

几分钟后访问：

```text
https://YOUR_NAME.github.io/fit-routine/
```

## 手机使用

手机打开部署后的网址，然后：

- iPhone Safari：分享按钮 -> 添加到主屏幕
- Android Chrome：菜单 -> 添加到主屏幕/安装应用

## 数据迁移提醒

部署后的网址和本地 `file://` 是不同来源，浏览器本地数据不会自动迁移。

迁移方式：

1. 在旧页面的“记录”页点击“导出数据”
2. 打开 GitHub Pages 网址
3. 在“记录”页点击“导入数据”

## 后续更新

以后每次改完代码：

```powershell
git add .
git commit -m "Update Fit Routine"
git push
```

GitHub Pages 会自动更新线上页面。
