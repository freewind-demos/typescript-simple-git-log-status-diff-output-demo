# TypeScript simple-git 输出形态演示

用命令行跑一个最小 TypeScript 脚本，直接打印 `simple-git` 对 `log`、`status`、`diff` 的返回值长什么样。

很多人第一次用 `simple-git` 会以为它和终端里的 `git log` / `git status` / `git diff` 一样返回纯文本。实际上：

- `log()` → **结构化对象** `LogResult`
- `status()` → **结构化对象** `StatusResult`
- `diff()` → **原始 diff 字符串**（和 `git diff` 终端输出同类）
- `diffSummary()` → **结构化摘要** `DiffResult`（额外补充，方便对比）

## 快速开始

### 环境要求

- Node.js 18+
- pnpm
- 本机已安装 `git` 命令

### 运行

```bash
cd typescript-simple-git-log-status-diff-output-demo
pnpm install
pnpm start
```

每次 `pnpm start` 会重建 `sandbox-repo/`，里面自动完成：

1. `git init` + 2 次 commit
2. 工作区修改 `README.md`（未暂存）
3. 暂存新增 `config.json`
4. 暂存删除 `notes.txt`

然后依次打印上述 API 的返回值。

## 注意事项

- `sandbox-repo/` 是临时演示目录，已在 `.gitignore` 中忽略
- `StatusResult.isClean()` 是方法，`JSON.stringify` 不会自动带上，demo 里手动展开成 `isClean: boolean`
- 想看暂存区 diff，用 `git.diff(['--cached'])`，不是另一个函数名

## 教程

### 关键概念

`simple-git` 是 Node.js 对 `git` CLI 的封装。它解析部分命令输出成 TypeScript 类型，但 `diff()` 仍保留 patch 文本，方便你直接展示或写入文件。

### demo 原理

1. `setup-sandbox.ts` 造一个可控的 git 状态
2. `index.ts` 依次调用 `log` / `status` / `diff` / `diffSummary`
3. `print.ts` 用分隔线把每段输出分开，避免终端里混在一起

### 关键代码

`status()` 返回的 `files` 数组里，每个文件有：

- `path`：文件路径
- `index`：暂存区状态字母（如 `A` 新增、`D` 删除、空格表示无暂存变更）
- `working_dir`：工作区状态字母（如 `M` 修改）

`log()` 返回：

- `total`：匹配到的提交数
- `latest`：最新一条
- `all`：提交数组，默认字段含 `hash`、`date`、`message`、`author_name` 等

`diff()` 无参数时，等价于比较 **工作区 vs 最后一次提交**。
