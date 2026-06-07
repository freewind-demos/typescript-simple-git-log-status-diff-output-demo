import type { LogResult, StatusResult } from 'simple-git';
import { printJson, printText } from './print.js';
import { setupSandboxRepo } from './setup-sandbox.js';

// StatusResult 带 isClean() 方法，JSON.stringify 会丢方法，所以拆成可序列化字段
const toPrintableStatus = (status: StatusResult) => ({
  not_added: status.not_added,
  conflicted: status.conflicted,
  created: status.created,
  deleted: status.deleted,
  modified: status.modified,
  renamed: status.renamed,
  staged: status.staged,
  files: status.files,
  ahead: status.ahead,
  behind: status.behind,
  current: status.current,
  tracking: status.tracking,
  isClean: status.isClean(),
});

// LogResult 里的 commit 对象结构固定，直接整包打印即可
const toPrintableLog = (log: LogResult) => ({
  total: log.total,
  latest: log.latest,
  all: log.all,
});

const main = async () => {
  console.log('正在准备 sandbox 仓库（含 2 次提交 + 混合改动）...');
  const git = await setupSandboxRepo();

  // 1. git log —— 结构化对象，不是终端里那种纯文本
  const log = await git.log({ maxCount: 5 });
  printJson('simpleGit.log() 返回值（LogResult）', toPrintableLog(log));

  // 2. git status —— 解析后的状态对象
  const status = await git.status();
  printJson('simpleGit.status() 返回值（StatusResult）', toPrintableStatus(status));

  // 3. git diff —— 默认对比工作区 vs HEAD，返回原始 diff 字符串
  const workingTreeDiff = await git.diff();
  printText('simpleGit.diff() 返回值（string，工作区改动）', workingTreeDiff);

  // 4. 补充：暂存区 diff 也是 string，只是参数不同
  const stagedDiff = await git.diff(['--cached']);
  printText('simpleGit.diff(["--cached"]) 返回值（string，暂存区改动）', stagedDiff);

  // 5. 补充：diffSummary 是结构化摘要，和 diff 字符串是两种形态
  const diffSummary = await git.diffSummary();
  printJson('simpleGit.diffSummary() 返回值（DiffResult，改动摘要）', diffSummary);

  const stagedDiffSummary = await git.diffSummary(['--cached']);
  printJson(
    'simpleGit.diffSummary(["--cached"]) 返回值（DiffResult，暂存区摘要）',
    stagedDiffSummary,
  );
};

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
