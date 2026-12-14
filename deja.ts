// 只提供手动 /deja 搜索，不注册任何自动召回或工具结果注入钩子。
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { accessSync, constants, statSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { delimiter, join, resolve } from "node:path";

const run = promisify(execFile);

export function resolveDeja(): string {
  const exe = process.platform === "win32" ? "deja.exe" : "deja";
  const platform = process.platform === "win32" ? "windows" : process.platform;
  const arch = process.arch === "x64" ? "amd64" : process.arch;
  const dirs = (process.env.PATH || "").split(delimiter).filter(Boolean);
  const fromPath = (name: string) => dirs.map(dir => resolve(dir.replace(/^"(.*)"$/, "$1"), name));
  const candidates: string[] = [];
  const override = process.env.DEJA_BIN;
  if (override) {
    const name = process.platform === "win32" && !/\.exe$/i.test(override) ? override + ".exe" : override;
    if (/[\\/]/.test(name)) candidates.push(resolve(name));
    else candidates.push(...fromPath(name));
  }
  candidates.push(...fromPath(exe), join(homedir(), ".local", "bin", exe));
  // Git 扩展和 Pi 管理的 npm 包位于不同目录。
  const agent = process.env.PI_CODING_AGENT_DIR || join(homedir(), ".pi", "agent");
  for (const base of [import.meta.url, resolve(agent, "npm", "package.json")]) {
    try {
      candidates.push(createRequire(base).resolve(`@vshulcz/deja-vu-${platform}-${arch}/bin/${exe}`));
    } catch { /* 可选平台包未安装 */ }
  }
  for (const candidate of candidates) {
    try {
      accessSync(candidate, constants.X_OK);
      if (statSync(candidate).isFile()) return candidate;
    } catch {
      continue;
    }
  }
  throw new Error("找不到可执行的 deja，请安装 deja-vu 或设置 DEJA_BIN");
}

export default function (pi: any) {
  pi.registerCommand("deja", {
    description: "手动搜索过去的编程会话（无自动召回）",
    handler: async (args: string, ctx: any) => {
      const query = (args || "").trim();
      if (!query) {
        ctx.ui.notify("用法：/deja <要查找的文件、命令、报错或历史操作>；/deja status 检查版本和路径", "info");
        return;
      }
      try {
        const bin = resolveDeja();
        const status = query === "status";
        const term = query.startsWith("-- ") ? query.slice(3) : query;
        const { stdout, stderr } = await run(bin, status ? ["--version"] : ["search", "--no-embed", "--", term], {
          windowsHide: true,
          encoding: "utf8",
          timeout: status ? 5000 : 120000,
          maxBuffer: 4 * 1024 * 1024,
        });
        const output = status ? (stdout || stderr).trim() + "\n" + bin : stdout.trim();
        ctx.ui.notify(output || `历史中没有匹配：${term}`, "info");
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        ctx.ui.notify(`deja 执行失败：${message}`, "error");
      }
    },
  });
}
