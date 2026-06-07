import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { simpleGit } from 'simple-git';

// sandbox 目录名，每次 start 都会重建
export const SANDBOX_DIR = 'sandbox-repo';

// 准备一个带提交历史、暂存区、工作区改动的本地仓库
export const setupSandboxRepo = async () => {
  // 删掉旧 sandbox，保证每次运行输出一致
  await rm(SANDBOX_DIR, { recursive: true, force: true });
  await mkdir(SANDBOX_DIR, { recursive: true });

  const git = simpleGit(SANDBOX_DIR);

  // 初始化仓库并设置提交者信息（否则 commit 会失败）
  await git.init();
  await git.addConfig('user.name', 'demo-user');
  await git.addConfig('user.email', 'demo@example.com');

  const readmePath = join(SANDBOX_DIR, 'README.md');
  const notesPath = join(SANDBOX_DIR, 'notes.txt');

  // 第一次提交：只有 README
  await writeFile(readmePath, '# demo\n\ninitial content\n');
  await git.add('README.md');
  await git.commit('chore: initial commit');

  // 第二次提交：加入 notes
  await writeFile(notesPath, 'first note\n');
  await git.add('notes.txt');
  await git.commit('feat: add notes');

  // 制造当前工作区状态：
  // - README 已修改但未暂存（modified）
  // - config.json 新建且已暂存（created + staged）
  // - notes.txt 已暂存删除（deleted + staged）
  await writeFile(readmePath, '# demo\n\nupdated in working tree\n');
  await writeFile(join(SANDBOX_DIR, 'config.json'), '{\n  "debug": true\n}\n');
  await git.add('config.json');
  await rm(notesPath);
  await git.add('notes.txt');

  return git;
};
