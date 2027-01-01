import { ref } from "vue";

/**
 * 引擎「武将前缀」设置（`lib.config.buttoncharacter_prefix`）的响应式版本号。
 *
 * 该设置存放在普通对象 `lib.config` 上，不是 Vue 响应式数据；这里在 `game.saveConfig`
 * 写入后自增版本号，让已打开的武将卡名字立即重算（`off` 隐藏前缀 / `simple` 不显示颜色），
 * 并随之重新适配字号。
 */
export const characterCardPrefixConfigVersion = ref(0);
