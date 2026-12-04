/**
 * 需要强制保留页面状态（keep-alive 缓存）的路由白名单。
 *
 * 背景：布局层用 <keep-alive :include="cachedViews"> 缓存页面，include 匹配的是「组件的 name」，
 *      而 cachedViews 里存的是「路由名」（后端菜单 path 首字母大写），因此：
 *      1) 组件 name 必须与路由名完全一致，否则即使进了 cachedViews 也命中不了；
 *      2) 后端菜单「是否缓存」为不缓存时，路由 meta.noCache=true，路由名不会进入 cachedViews。
 *
 * 这里的路由名会在路由生成阶段强制把 meta.noCache 置为 false，
 * 这样即使菜单配置成不缓存，页面切换回来时仍保留搜索条件、分页等状态。
 */
export const FORCED_KEEP_ALIVE_ROUTE_NAMES = ['BalanceList'];

/**
 * 判断某个路由是否被强制要求缓存
 * @param {string} name - 路由名（需与组件 name 一致）
 * @returns {boolean} 是否需要强制缓存
 */
export function shouldForceKeepAlive(name) {
	return Boolean(name) && FORCED_KEEP_ALIVE_ROUTE_NAMES.includes(name);
}

/**
 * 让路由的 meta 允许被 keep-alive 缓存（不改变其它 meta 字段）
 * @param {Object} route - 路由配置
 * @returns {Object} 原路由对象
 */
export function applyForceKeepAlive(route) {
	if (!route || !shouldForceKeepAlive(route.name)) return route;
	route.meta = Object.assign({}, route.meta, { noCache: false });
	return route;
}
