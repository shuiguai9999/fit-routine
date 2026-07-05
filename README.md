# Fit Routine

Fit Routine 是一个自用的手机优先 PWA，用来沉淀健康方案、每日执行、采购清单和备餐步骤。

当前版本是零依赖原型，可以直接用浏览器打开 `index.html`，也可以用任意静态文件服务器运行。

## 当前目标

- 打开就知道今天吃什么。
- 不用回头翻旧对话找采购单和烹饪方法。
- 支持标准版、懒人版、外食版等执行模式。
- 先本地可用，后续再接 React/Vite、Dexie、Supabase 或 Expo。

## 已有功能

- 今日执行：按模式展示餐食、底线任务和营养摘要。
- 下一步提醒：根据库存和周末/工作日给出当前最该做的一步。
- 自我追问：用少量问题帮助判断今天走标准版、应急版还是外食版。
- 方案库：保存方案、食材库、替换规则和关键注意事项。
- 家庭成员：本地保存多成员方案、医生确认状态、忌口、用药、体检指标和提醒边界。
- 采购清单：按平台勾选采购项，并支持清空勾选。
- 核心库存：只追踪鸡肉、鸡蛋、冷冻蔬菜、面包、乳制品这些会影响执行的食材。
- 备餐手册：以步骤卡片保存常用烹饪方法。
- 执行记录：记录完成度、精力状态和当天备注。
- 数据维护：支持导出/导入本地状态 JSON。

## 文件结构

- `index.html`：应用入口。
- `styles.css`：手机优先样式。
- `src/data.js`：方案、采购、备餐种子数据。
- `src/store.js`：本地状态存储。
- `src/app.js`：页面渲染和交互。
- `service-worker.js`：PWA 离线缓存。
- `docs/github-pages-start.md`：GitHub Pages 起步说明。

开发日志属于私人上下文，保留在本地但不纳入公开仓库。

## 本地运行

直接打开 `index.html` 可以使用大部分功能。若要测试 PWA 离线缓存，建议启动静态服务器：

```powershell
python -m http.server 5173 --bind 127.0.0.1
```

然后访问 `http://localhost:5173`。

如果系统 PATH 没有 Python，可以使用 Codex 内置 Python 路径启动，参考 `docs/dev-log.md` 中的验证记录。

## 部署

这是一个纯静态 PWA，没有构建步骤。部署平台的发布目录设为项目根目录即可。

### Netlify

- Build command：留空
- Publish directory：`.`
- 也可以直接把整个项目文件夹拖到 Netlify Drop。

### Vercel

- Framework Preset：Other
- Build Command：留空
- Output Directory：`.`

### GitHub Pages

- 发布源选择 `main` 分支根目录。
- `.nojekyll` 已经加入，用来避免 GitHub Pages 按 Jekyll 项目处理。
- 详细起步流程见 `docs/github-pages-start.md`。

### 隐私提醒

部署后，代码和内置方案会被托管平台公开访问。你的执行记录、库存、成员资料和勾选状态目前只保存在浏览器本地 `localStorage`，不会随部署上传。

家庭成员里的真实姓名、用药、体检指标、医生建议等属于私人健康资料。导出的 JSON 需要自行保管，不要提交到 GitHub。
