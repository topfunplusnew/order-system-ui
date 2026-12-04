import request from '@/utils/request';

/**
 * 车辆里程明细报表接口（报表管理 / 车辆里程明细表，需求 DOS-103）
 *
 * 说明：
 * 1. 列表与车牌接口都刻意不校验 `system:vehicles:*` 模块权限，
 *    只有「报表管理 → 车辆里程明细表」菜单权限的角色也能正常使用，避免 403。
 * 2. 因此页面选择车牌时必须调用本文件里的 `listCarMileageVehicles`，
 *    不能复用 `/system/vehicles/list`（会校验基础资料权限）。
 * 3. 导出走 `statistics/carMileageReport/export`，由页面 this.download 发起。
 */

/**
 * 查询车辆里程明细表（分页）
 * @param {object} query 查询参数
 * @param {string} query.carNo 车牌号（必填，精确匹配公司车辆车牌）
 * @param {string} query.startDate 开始日期（必填，yyyy-MM-dd，包含当天，按用车时间 startTime 过滤）
 * @param {string} query.endDate 结束日期（必填，yyyy-MM-dd，包含当天，不能早于 startDate）
 * @param {number} [query.pageNum] 页码，默认 1
 * @param {number} [query.pageSize] 每页条数，默认 10，页面使用 20
 * @returns {Promise} TableDataInfo，rows 为里程明细行，total 为符合条件的总条数
 */
export function listCarMileageReport(query) {
	return request({
		url: '/statistics/carMileageReport/list',
		method: 'get',
		params: query
	});
}

/**
 * 查询车辆里程明细表可选车牌列表
 * @param {object} query 查询参数
 * @param {string} [query.licensePlate] 车牌号（模糊匹配）
 * @param {string} [query.model] 车辆型号（模糊匹配）
 * @param {number} [query.pageNum] 页码
 * @param {number} [query.pageSize] 每页条数
 * @returns {Promise} TableDataInfo，rows 为公司车辆信息列表，字段与 /system/vehicles/list 一致
 * @description 供页面「车牌号」搜索弹窗（SearchOption）直接使用；不校验 system:vehicles:list 权限
 */
export function listCarMileageVehicles(query) {
	return request({
		url: '/statistics/carMileageReport/vehicles',
		method: 'get',
		params: query
	});
}
