import { formatAmount } from './tableSummary';

/**
 * 车辆里程明细表（报表管理 / 车辆里程明细表，DOS-103）的展示与查询辅助函数。
 *
 * 口径约定（与后端一致，前端只做展示、不重新计算）：
 * - `usedMiles`：用车里程数 = 回来后里程 - 出车前里程
 * - `compareLastReturnMile`：与上次还车里程对比 = 本次回来后里程 - 上一趟回来后里程，查询区间首行固定 0.00
 * - `mileageChangeDiff`：里程变动差额 = 与上次还车里程对比 - 用车里程数
 * 异常数据（如换仪表盘归零）由后端原样返回，前端也原样展示，不做高亮、取绝对值或合计。
 */

/** 导出接口地址：POST form-urlencoded，由 this.download 调用 */
export const MILEAGE_REPORT_EXPORT_URL = 'statistics/carMileageReport/export';

/** 导出文件名前缀，工作簿内的 29 列表头由后端固定 */
export const MILEAGE_REPORT_FILE_NAME = '车辆里程明细表';

/**
 * 查询区间默认开始日期。
 * 后端建议取足够早的日期，保证区间内含车辆全部历史行程，
 * 首行的「与上次还车里程对比」才不会无谓地丢失上一条数据。
 */
export const MILEAGE_REPORT_DEFAULT_START_DATE = '2020-01-01';

/** 后端要求的日期格式 yyyy-MM-dd */
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** 「与上次还车里程对比」列头说明 */
export const MILEAGE_COMPARE_TIP = '与上次还车里程对比：本次回来后里程 − 上一趟行程的回来后里程；查询区间内的第一趟行程没有上一趟数据，固定为 0.00。';

/** 「里程变动差额」列头说明 */
export const MILEAGE_DIFF_TIP = '里程变动差额：与上次还车里程对比 − 本次用车里程数；为 0 表示两趟行程之间没有额外里程，不为 0 说明该差额里程未被任何用车申请登记。';

/**
 * 取 yyyy-MM-dd 格式的今天
 * @param {Date} [date] 指定日期，默认当前时间
 * @returns {string} yyyy-MM-dd
 */
export function todayString(date = new Date()) {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

/**
 * 里程/差额统一保留两位小数
 * @param {number|string|null|undefined} value 后端返回的里程数
 * @returns {string} 两位小数字符串，空值返回 '-'
 */
export function formatMileage(value) {
	if (value === null || value === undefined || value === '') {
		return '-';
	}
	const num = Number(value);
	if (!Number.isFinite(num)) {
		return '-';
	}
	return formatAmount(num, 2);
}

/**
 * 时间列只显示到日（与参考表《车辆里程明细表》一致）
 * @param {string|null|undefined} value 后端返回的 yyyy-MM-dd HH:mm:ss
 * @returns {string} yyyy-MM-dd，空值返回 '-'
 */
export function formatDisplayDate(value) {
	if (value === null || value === undefined || value === '') {
		return '-';
	}
	const text = String(value).trim();
	return text.length >= 10 ? text.slice(0, 10) : text;
}

/**
 * 是否携带油卡：0 否 / 1 是
 * @param {number|string|boolean|null|undefined} value 后端返回的 isUseOilCard
 * @returns {string} 是 / 否 / -
 */
export function formatUseOilCard(value) {
	if (value === 1 || value === '1' || value === true || value === '是') {
		return '是';
	}
	if (value === 0 || value === '0' || value === false || value === '否') {
		return '否';
	}
	return '-';
}

/**
 * 把携带油卡明细拼成可读文本
 * @param {Array<object|string>|null|undefined} oilCardBindings 后端返回的携带油卡列表
 * @returns {string} 多个油卡以中文逗号分隔，空值返回 '-'
 */
export function formatOilCardNos(oilCardBindings) {
	if (!Array.isArray(oilCardBindings) || oilCardBindings.length === 0) {
		return '-';
	}
	const cardNos = oilCardBindings.map(item => (item && typeof item === 'object' ? item.oilCardNo : item)).filter(cardNo => cardNo !== null && cardNo !== undefined && cardNo !== '');
	return cardNos.length > 0 ? cardNos.join('，') : '-';
}

/**
 * 校验报表查询条件：车牌号、开始时间、结束时间均必填
 * @param {object} query 查询条件
 * @param {string} [query.carNo] 车牌号
 * @param {string} [query.startDate] 开始日期 yyyy-MM-dd
 * @param {string} [query.endDate] 结束日期 yyyy-MM-dd
 * @returns {string} 错误提示，校验通过返回空字符串
 */
export function validateMileageQuery({ carNo, startDate, endDate } = {}) {
	if (!carNo) {
		return '请先选择车牌号';
	}
	if (!startDate) {
		return '请选择开始时间';
	}
	if (!endDate) {
		return '请选择结束时间';
	}
	if (!DATE_PATTERN.test(String(startDate)) || !DATE_PATTERN.test(String(endDate))) {
		return '时间格式应为 yyyy-MM-dd';
	}
	if (String(startDate) > String(endDate)) {
		return '开始时间不能晚于结束时间';
	}
	return '';
}

/**
 * 组装查询/导出参数，只保留接口声明的字段
 * @param {object} params 页面查询条件
 * @param {string} params.carNo 车牌号
 * @param {string} params.startDate 开始日期
 * @param {string} params.endDate 结束日期
 * @param {number} [params.pageNum] 页码
 * @param {number} [params.pageSize] 每页条数
 * @returns {object} 接口参数
 */
export function buildMileageQueryParams({ carNo, startDate, endDate, pageNum = 1, pageSize = 20 } = {}) {
	return { carNo, startDate, endDate, pageNum, pageSize };
}

/**
 * 导出文件名：报表名_车牌_开始日期_结束日期.xlsx
 * @param {string} carNo 车牌号
 * @param {string} startDate 开始日期
 * @param {string} endDate 结束日期
 * @returns {string} 文件名
 */
export function buildMileageExportFileName(carNo, startDate, endDate) {
	const parts = [MILEAGE_REPORT_FILE_NAME, carNo, startDate, endDate].filter(part => part !== null && part !== undefined && part !== '');
	return `${parts.join('_')}.xlsx`;
}
