/**
 * 一键更新驶舰之向依赖的明日方舟数据与立绘资源。
 *
 * 按固定依赖顺序执行（前一步是后一步的输入，不能乱序）：
 *   1. update-arknight-data.bat --no-pause
 *        更新 json/arknight 下五张官方表（character / charword / handbook_team / char_patch / skin_table）。
 *        后面三个资源脚本都要读这些表，所以数据永远排第一。
 *   2. update-portraits.mjs --refresh-index
 *        补齐干员立绘。update-skins / update-dynamic-skins 用「是否有立绘」判断本扩展已收录的干员，
 *        新角色不先落立绘会被它们当成未收录而跳过，所以排第二。
 *   3. update-skins.mjs --refresh-index
 *        补齐静态皮肤。动态皮肤脚本要对齐 image/illustration/skin 下的真实文件名来认皮肤名，
 *        所以静态皮肤必须先到位。
 *   4. update-dynamic-skins.mjs --refresh-index
 *        补齐动态皮肤 Spine 资源，并给新发现的模型补 dynamicConfig 默认项。
 *   5. 清理 json/cache/skin.json（源码目录与运行目录各一份）
 *        静态皮肤落盘后必须清掉磁盘扫描缓存，否则游戏重启也看不到新皮肤。
 *        （json/cache/arknight.json 由第 1 步的 bat 在数据变化时自己清）
 *   6. 完整构建（pnpm -F ./packages/extension/WhichWay build）
 *        把新资源同步到 apps/core/extension/WhichWay；否则游戏实际加载的运行目录里没有新图。
 *
 * 默认某一步失败就中止（后续步骤依赖前面的结果）；--keep-going 可继续跑剩余步骤。
 * --dry-run 只检查不写盘（数据用 --check、图片脚本用 --dry-run），不清缓存也不构建。
 * 默认给三个图片脚本加 --refresh-index，强制拉最新远端清单（否则 7 天缓存内可能漏掉刚发布的资源）。
 *
 * 用法：
 *   node scripts/tools/update-all.mjs                     一键更新全部（推荐）
 *   node scripts/tools/update-all.mjs --dry-run           只检查是否有更新，不写任何文件
 *   node scripts/tools/update-all.mjs --skip-build        更新并清缓存，但不执行最终构建
 *   node scripts/tools/update-all.mjs --no-refresh-index  图片脚本沿用 7 天内的远端清单缓存
 *   node scripts/tools/update-all.mjs --keep-going        某步失败后仍继续后续步骤
 *   node scripts/tools/update-all.mjs --proxy http://127.0.0.1:7890
 *   node scripts/tools/update-all.mjs --plan              只打印将要执行的步骤和命令
 *
 * 也可在 scripts\index.bat 菜单里直接选「一键更新」。
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)); // .../scripts/tools
const REPO = path.dirname(path.dirname(HERE)); // 扩展包根目录
const CMD = process.env.ComSpec || "cmd.exe";

function usage() {
	console.log("用法：");
	console.log("  scripts\\index.bat                               打开菜单，选「一键更新」");
	console.log("  node scripts/tools/update-all.mjs               一键更新全部（数据→立绘→静态皮肤→动态皮肤→清缓存→构建）");
	console.log("  node scripts/tools/update-all.mjs --dry-run     只检查，不写任何文件");
	console.log("  node scripts/tools/update-all.mjs --skip-build  更新并清缓存，但不构建");
	console.log("  node scripts/tools/update-all.mjs --keep-going  某步失败后仍继续后续步骤");
	console.log("  node scripts/tools/update-all.mjs --proxy <url> 通过 HTTP(S) 代理访问远端（也读取 HTTPS_PROXY / HTTP_PROXY）");
	console.log("  node scripts/tools/update-all.mjs --plan        只打印步骤和命令，不执行");
}

function parseArgs(argv) {
	const opts = { dryRun: false, skipBuild: false, refreshIndex: true, keepGoing: false, proxy: "", plan: false, help: false };
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		if (arg === "--dry-run" || arg === "--check") opts.dryRun = true;
		else if (arg === "--skip-build") opts.skipBuild = true;
		else if (arg === "--no-refresh-index") opts.refreshIndex = false;
		else if (arg === "--keep-going") opts.keepGoing = true;
		else if (arg === "--plan") opts.plan = true;
		else if (arg === "--help" || arg === "-h") opts.help = true;
		else if (arg === "--proxy") {
			const value = argv[++i];
			if (!value || value.startsWith("--")) throw new Error("--proxy 需要一个地址参数，例如 --proxy http://127.0.0.1:7890");
			opts.proxy = value;
		} else throw new Error(`未知参数：${arg}（用 --help 查看用法）`);
	}
	return opts;
}

/** 向上找无名杀本体根目录：同时存在 pnpm-workspace.yaml 与 apps/core/extension/WhichWay 的那一层 */
function findNonameRoot(start) {
	let dir = path.resolve(start);
	while (true) {
		if (fs.existsSync(path.join(dir, "pnpm-workspace.yaml")) && fs.existsSync(path.join(dir, "apps", "core", "extension", "WhichWay"))) return dir;
		const parent = path.dirname(dir);
		if (parent === dir) return null;
		dir = parent;
	}
}

function envWithProxy(proxy) {
	if (!proxy) return process.env;
	return { ...process.env, HTTPS_PROXY: proxy, https_proxy: proxy, HTTP_PROXY: proxy, http_proxy: proxy };
}

function childFailed(result, what) {
	if (result.error) {
		console.error(`[ERROR] ${what} 启动失败：${result.error.message}`);
		return 1;
	}
	if (result.signal) {
		console.error(`[ERROR] ${what} 被信号终止：${result.signal}`);
		return 1;
	}
	return result.status ?? 1;
}

function runBat(file, args, env) {
	const abs = path.join(HERE, file);
	const argLine = args.join(" ");
	//cmd 的引号规则：整条命令再套一层引号 + /s，路径里的空格与参数里的引号才不会被吃掉
	const inner = `"${abs}"${argLine ? ` ${argLine}` : ""}`;
	const result = spawnSync(CMD, ["/d", "/s", "/c", `"${inner}"`], {
		stdio: "inherit",
		cwd: REPO,
		env,
		windowsVerbatimArguments: true,
	});
	return childFailed(result, file);
}

function runNode(file, args, env) {
	const result = spawnSync(process.execPath, [path.join(HERE, file), ...args], {
		stdio: "inherit",
		cwd: REPO,
		env,
	});
	return childFailed(result, file);
}

function clearSkinCaches(nonameRoot) {
	const targets = [path.join(REPO, "json", "cache", "skin.json")];
	if (nonameRoot) targets.push(path.join(nonameRoot, "apps", "core", "extension", "WhichWay", "json", "cache", "skin.json"));
	let cleared = 0;
	for (const file of targets) {
		if (!fs.existsSync(file)) continue;
		fs.rmSync(file, { force: true });
		cleared++;
		console.log(`  已删除 ${file}`);
	}
	if (!cleared) console.log("  （源码目录与运行目录都没有 json/cache/skin.json，无需清理）");
	return 0;
}

function buildExtension(nonameRoot, env) {
	if (!nonameRoot) {
		console.error("[ERROR] 找不到无名杀根目录（需要包含 pnpm-workspace.yaml 与 apps/core/extension/WhichWay），无法构建。");
		return 1;
	}
	const standardRepo = path.resolve(nonameRoot, "packages", "extension", "WhichWay");
	if (path.resolve(REPO) !== standardRepo) {
		console.warn("[WARN] 当前扩展源码目录不在无名杀工作区的标准位置（例如在 .agents/worktrees 下），跳过最终构建，避免构建错目录。");
		console.warn("       资源与缓存已更新；请回到主扩展目录后再构建（或单独执行 pnpm -F ./packages/extension/WhichWay build）。");
		return 0;
	}
	const rel = path.relative(nonameRoot, standardRepo).split(path.sep).join("/");
	const args = ["-F", `./${rel}`, "build"];
	console.log(`  cwd: ${nonameRoot}`);
	console.log(`  $ pnpm ${args.join(" ")}`);
	const result = spawnSync("pnpm", args, {
		stdio: "inherit",
		cwd: nonameRoot,
		env,
		shell: process.platform === "win32",
	});
	return childFailed(result, "pnpm build");
}

function printPlan(steps) {
	console.log("将按以下顺序执行：");
	steps.forEach((step, index) => console.log(`  ${index + 1}. ${step.title}\n     ${step.command}`));
}

function main() {
	let opts;
	try {
		opts = parseArgs(process.argv.slice(2));
	} catch (error) {
		console.error(`[ERROR] ${error.message}`);
		usage();
		return 2;
	}
	if (opts.help) {
		usage();
		return 0;
	}

	const env = envWithProxy(opts.proxy);
	const nonameRoot = findNonameRoot(REPO);
	const dataArgs = ["--no-pause"];
	if (opts.dryRun) dataArgs.push("--check");

	const imageArgs = [];
	if (opts.dryRun) imageArgs.push("--dry-run");
	if (opts.refreshIndex) imageArgs.push("--refresh-index");
	if (opts.proxy) imageArgs.push("--proxy", opts.proxy);

	const toolPath = file => path.join("scripts", "tools", file).replaceAll("\\", "/");
	const steps = [
		{
			title: "更新明日方舟 JSON 数据（五张表，含 skin_table）",
			command: `cmd /c ${toolPath("update-arknight-data.bat")} ${dataArgs.join(" ")}`,
			run: () => runBat("update-arknight-data.bat", dataArgs, env),
		},
		{
			title: "更新干员立绘（补齐缺失）",
			command: `node ${toolPath("update-portraits.mjs")} ${imageArgs.join(" ")}`.trim(),
			run: () => runNode("update-portraits.mjs", imageArgs, env),
		},
		{
			title: "更新静态皮肤（补齐缺失）",
			command: `node ${toolPath("update-skins.mjs")} ${imageArgs.join(" ")}`.trim(),
			run: () => runNode("update-skins.mjs", imageArgs, env),
		},
		{
			title: "更新动态皮肤 Spine 资源并补默认配置（补齐缺失）",
			command: `node ${toolPath("update-dynamic-skins.mjs")} ${imageArgs.join(" ")}`.trim(),
			run: () => runNode("update-dynamic-skins.mjs", imageArgs, env),
		},
	];
	if (!opts.dryRun) {
		steps.push({
			title: "清理皮肤磁盘扫描缓存（json/cache/skin.json）",
			command: "删除源码目录与运行目录的 json/cache/skin.json（如存在）",
			run: () => clearSkinCaches(nonameRoot),
		});
		if (!opts.skipBuild) {
			steps.push({
				title: "完整构建扩展并同步资源到运行目录",
				command: `pnpm -F ./packages/extension/WhichWay build（cwd: ${nonameRoot ?? "未找到无名杀根目录"}）`,
				run: () => buildExtension(nonameRoot, env),
			});
		}
	}

	if (opts.plan) {
		printPlan(steps);
		return 0;
	}

	console.log(`WhichWay 一键更新${opts.dryRun ? "（只检查，不写盘）" : ""}`);
	console.log(`扩展目录：${REPO}`);
	console.log(`图片脚本：${opts.refreshIndex ? "强制刷新远端清单" : "允许使用 7 天内的远端清单缓存"}${opts.proxy ? `；代理：${opts.proxy}` : "；代理：沿用 HTTPS_PROXY / HTTP_PROXY"}`);

	const failures = [];
	for (let i = 0; i < steps.length; i++) {
		const step = steps[i];
		console.log(`\n${"=".repeat(78)}`);
		console.log(`[${i + 1}/${steps.length}] ${step.title}`);
		console.log(`  ${step.command}`);
		console.log(`${"=".repeat(78)}`);
		const started = Date.now();
		let code;
		try {
			code = step.run();
		} catch (error) {
			console.error(`[ERROR] 步骤执行异常：${error?.stack ?? error}`);
			code = 1;
		}
		const seconds = ((Date.now() - started) / 1000).toFixed(1);
		if (code === 0) {
			console.log(`\n[步骤 ${i + 1} 完成] ${step.title}（${seconds}s）`);
			continue;
		}
		failures.push({ index: i + 1, title: step.title, code });
		console.error(`\n[步骤 ${i + 1} 失败] ${step.title}（退出码 ${code}，${seconds}s）`);
		if (!opts.keepGoing) {
			console.error("[中止] 后续步骤依赖前面的结果；修好后再运行，或加 --keep-going 强制继续剩余步骤。");
			return code || 1;
		}
	}

	if (failures.length) {
		console.error(`\n[未全部成功] ${failures.length} 个步骤失败：`);
		for (const item of failures) console.error(`  - [${item.index}] ${item.title}（退出码 ${item.code}）`);
		return failures[0].code || 1;
	}
	console.log(`\n[完成] 一键更新全部成功${opts.dryRun ? "（仅检查，未写盘）" : opts.skipBuild ? "（已跳过构建）" : ""}。`);
	if (!opts.dryRun && !opts.skipBuild) console.log("构建产物已同步到 apps/core/extension/WhichWay；重启游戏即可看到最新数据与资源。");
	return 0;
}

process.exitCode = main();
