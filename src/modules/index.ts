import { lib, game, ui, get, ai, _status } from "noname";
import { whichWayFile } from "../file.js";
import { onContent, onSetDev } from "../hooks/index.js";
import { whichWayUtil } from "../utill.js";
import { modules, modulesList , modulesConfig } from "./data.js";

const modulesSet = window.whichWaySave.modulesSet;

class WhichWayCharacterModules {
	modules:Record<string,Record<string,modulesConfig>> = {};

	modulesList: string[] = [];

	/**
	 * 角色被模组改写前的原始数据快照。
	 *
	 * 模组效果直接写 `lib.character[name]`（hp/maxHp/skills 等），必须保留一份不可变原值，
	 * 否则切回默认模组或切换其它模组时会一直残留上一次的效果。
	 */
	private charOriginals = new Map<string, Record<string, any>>();
	/** 记录模组应用过程中新增到角色模板上的字段（例如 maxHp），还原时只清理这些字段 */
	private moduleAddedKeys = new Map<string, Set<string>>();

	async init() {
		//初始化模组
		this.modules = {
			...modules,
		};
		this.modulesList.push(...modulesList);

		onContent({
			name: "whichWayCharacterModules_init",
			fn: () => {
				this.initCharModules();
			},
		});
	}

	/**
	 * 构造基础证章（`default`）模组。`intro` 会内嵌角色译名，故需传入角色名。
	 */
	private buildDefaultModule(charName: string): characterModulesUIConfig {
		return {
			url: whichWayFile.compilePath("mod:default.png"),
			name: `基础证章`,
			id: "default",
			intro: ["基础证章，无特殊效果。", `${get.translation(charName)}通过罗德岛人事部考核，准许参加外勤任务`, "特别颁发此证章", "以兹证明"],
		};
	}

	/**
	 * 获取指定角色的所有可用模组或当前装备的模组。
	 *
	 * 返回值有三种形态，由 `current` 与 `name` 的语义共同决定，用重载签名精确表达：
	 * - `current === true`（默认）：返回**单个**当前模组（未装备则返回基础证章 `default`；
	 *   当 `name` 本身是模组 ID 时，返回该模组）。类型为 `characterModulesUIConfig | undefined`。
	 * - `current === false` 且 `name` 为角色名：返回该角色**全部可用模组的字典**
	 *   （键为模组 ID，含 `default`）。类型为 `characterModulesUIConfigs | undefined`。
	 * - 角色名/模组 ID 都不匹配时：返回 `undefined`。
	 *
	 * @param name - 角色名、模组 ID，或 Player 对象
	 * @param current - 是否只获取当前激活的模组（仅当 `name` 为角色名时影响返回值形态）。
	 */
	getCharModules(name: string | Player, current?: true): characterModulesUIConfig | undefined;
	getCharModules(name: string | Player, current: false): characterModulesUIConfigs | undefined;
	getCharModules(name: string | Player, current: boolean = true): characterModulesUIConfig | characterModulesUIConfigs | undefined {
		const id = get.itemtype(name) === "player" ? (name as Player).name : (name as string);

		if (window.whichWaySave.hasChar(id) && this.modulesList.includes(id)) {
			throw new Error(`${id} 即是角色名也是模组名，请重新命名模组！`);
		}

		if (id === "default") return this.buildDefaultModule(id);

		if (window.whichWaySave.hasChar(id)) {
			if (current) {
				if (!modulesSet[id]) return this.buildDefaultModule(id);

				// modulesSet[id] 存的是模组 ID，递归解析为单个模组
				return this.getCharModules(modulesSet[id]);
			}

			// 返回该角色全部模组：以模组 ID 为键，附带 default 基础证章
			const allModules: characterModulesUIConfigs = { default: this.buildDefaultModule(id) };
			const charModules = this.modules[id];
			if (!charModules) return allModules;
			for (const key in charModules) {
				const info = charModules[key] as unknown as characterModulesUIConfig;
				if (!info.url) info.url = whichWayFile.compilePath(`mod:${id}/${key}.png`);
				if (!info.id) info.id = key;
				allModules[key] = info;
			}
			return allModules;
		}

		if (this.modulesList.includes(id)) {
			for (const key in this.modules) {
				const info = this.modules[key];

				if (Object.keys(info).includes(id)) {
					return {
						url: whichWayFile.compilePath(`mod:${key}/${id}.png`),
						id,

						...info[id],
					};
				}
			}
		}

		if (whichWayUtil.isDeveloperMode()) console.warn(`角色或模组 ${id} 不存在`);
		return undefined;
	}

	/**
	 * 设置角色的模组
	 *
	 * 如果尚未存在全局配置对象 `lib.config.sjzxModuleSet`，则会自动创建。
	 * 如果未提供 `moduleName`，则默认使用 "default" 模组。
	 * 如果指定的角色或模组不存在，则会抛出错误。
	 *
	 * @param {string} name - 角色名称，用于标识要设置模组的角色。
	 * @param {string} [moduleName] - 要设置的模组名称，默认为 "default"。
	 * @returns {string} 模组名。
	 */
	setCharModules(name: string, moduleName: string = "default"): string {
		const charModules = this.getCharModules(name, false);
		if (!charModules) return moduleName;
		if (!charModules[moduleName]) throw new Error(`设置失败：${name} 的模组 ${moduleName} 不存在`);
		modulesSet[name] = moduleName;
		whichWayUtil.saveConfig("modulesSet", modulesSet);
		this.initCharModules();
		return moduleName;
	}

	/** 首次改写某角色前保存原始快照（skills 单独复制，避免后续数组操作改到快照） */
	private saveOriginalCharacter(name: string): void {
		if (this.charOriginals.has(name)) return;
		const char = lib.character[name];
		if (!char) return;
		const snapshot: Record<string, any> = { ...(char as any) };
		if (Array.isArray((char as any).skills)) snapshot.skills = [...(char as any).skills];
		this.charOriginals.set(name, snapshot);
	}

	/** 把角色数据还原到首次应用模组前的状态 */
	private restoreOriginalCharacter(name: string): void {
		const snapshot = this.charOriginals.get(name);
		const char = lib.character[name] as any;
		if (!snapshot || !char) return;
		const added = this.moduleAddedKeys.get(name);
		if (added) {
			for (const key of added) {
				if (!(key in snapshot)) delete char[key];
			}
			this.moduleAddedKeys.delete(name);
		}
		Object.assign(char, snapshot);
		if (Array.isArray(snapshot.skills)) char.skills = [...snapshot.skills];
	}

	/** 记录本次模组应用到模板上新增的字段，供 restoreOriginalCharacter 精准清理 */
	private recordModuleAddedKeys(name: string): void {
		const snapshot = this.charOriginals.get(name);
		const char = lib.character[name] as any;
		if (!snapshot || !char) return;
		const added = new Set<string>();
		for (const key of Object.keys(char)) {
			if (!(key in snapshot)) added.add(key);
		}
		if (added.size) this.moduleAddedKeys.set(name, added);
		else this.moduleAddedKeys.delete(name);
	}

	initCharModules() {
		//无论局内局外：先还原所有被模组改过的角色，再按当前 modulesSet 重新应用。
		if (_status.gameStarted) {
			const players = [...game.players, ...((game.dead as Player[] | undefined) || [])];
			const prevSkills = new Map<Player, string[]>();
			const prevTemplates = new Map<Player, { hp: number | undefined; maxHp: number | undefined }>();
			for (const player of players) {
				if (!player?.name) continue;
				const char = lib.character[player.name] as any;
				prevSkills.set(player, Array.isArray(char?.skills) ? [...char.skills] : []);
				if (char) {
					prevTemplates.set(player, {
						hp: typeof char.hp === "number" ? char.hp : undefined,
						maxHp: typeof char.maxHp === "number" ? char.maxHp : typeof char.hp === "number" ? char.hp : undefined,
					});
				}
			}

			for (const name of this.charOriginals.keys()) this.restoreOriginalCharacter(name);

			for (const player of players) {
				const name = player?.name;
				if (!name || !lib.character[name]) continue;
				const char = lib.character[name] as any;
				const baseSkills: string[] = Array.isArray(char.skills) ? [...char.skills] : [];
				const previous = prevSkills.get(player) || [];
				//把上一轮模组换掉的技能组换回原始技能组（玩家在局内临时获得的其它技能保持不动）
				const changed = previous.length !== baseSkills.length || previous.some(skill => !baseSkills.includes(skill));
				if (changed) {
					player.removeSkill(previous);
					player.addSkill(baseSkills);
				}

				const moduleName = modulesSet[name];
				const module = moduleName && moduleName !== "default" ? this.getCharModules(moduleName) : undefined;
				if (module && module.id !== "default" && module.effect) {
					this.saveOriginalCharacter(name);
					const effect = module.effect;
					if (effect.content) effect.content(char, player);
					if (effect.changeSkill) {
						const changeSkill = Array.isArray(effect.changeSkill) ? effect.changeSkill : [effect.changeSkill];
						player.removeSkill(baseSkills);
						player.addSkill(changeSkill);
						char.skills = changeSkill;
					}
					this.recordModuleAddedKeys(name);
				}

				//同步活体玩家的体力 / 体力上限：按模板从旧状态到新状态的变化量调整；
				//否则局内切回 default 后角色模板恢复了，Player 仍带着模组加成
				const prev = prevTemplates.get(player);
				const finalMaxHp = typeof char.maxHp === "number" ? char.maxHp : typeof char.hp === "number" ? char.hp : undefined;
				const finalHp = typeof char.hp === "number" ? char.hp : finalMaxHp;
				if (prev && prev.maxHp !== undefined && prev.hp !== undefined && finalMaxHp !== undefined && finalHp !== undefined) {
					const maxDiff = finalMaxHp - prev.maxHp;
					const hpDiff = finalHp - prev.hp;
					if (maxDiff) player.maxHp = Math.max(1, player.maxHp + maxDiff);
					if (hpDiff) player.hp = Math.max(1, player.hp + hpDiff);
					if (player.hp > player.maxHp) player.hp = player.maxHp;
				}
			}
			return;
		}

		//局外：先还原快照（包括之前选过模组、现在切回默认的角色），再应用当前模组
		for (const name of this.charOriginals.keys()) this.restoreOriginalCharacter(name);
		this.clearCharModuleDefaultSet();
		for (let name in modulesSet) {
			let moduleName = modulesSet[name];
			if (!moduleName || moduleName === "default") continue;
			let module = this.getCharModules(moduleName);
			let playerObj = lib.character[name];

			if (!module || module.id === "default" || !playerObj) continue;
			this.saveOriginalCharacter(name);
			if (module.effect) {
				let effect = module.effect;
				if (effect.content) effect.content(playerObj);
				if (effect.changeSkill) {
					let changeSkill = Array.isArray(effect.changeSkill) ? effect.changeSkill : [effect.changeSkill];
					lib.character[name].skills = changeSkill;
				}
				this.recordModuleAddedKeys(name);
			}
		}
	}

	clearCharModuleDefaultSet() {
		for (let charName in modulesSet) {
			if (modulesSet[charName] === "default") delete modulesSet[charName];
		}
		whichWayUtil.saveConfig("modulesSet", modulesSet);
		return modulesSet;
	}
}

export const whichWayCharacterModules = new WhichWayCharacterModules();

await whichWayCharacterModules.init();

onSetDev({
	name: "whichWayCharacterModules_setDev",
	fn: () => {
		//@ts-ignore
		window.whichWayCharacterModules = whichWayCharacterModules;
	},
});

window.whichWay.register("characterModules", whichWayCharacterModules);
