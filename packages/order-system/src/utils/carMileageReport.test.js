/* 用户需求：报表管理新增车辆里程明细表（DOS-103），表头按需求给定的 29 列对齐。实际改动：测试里程/日期/油卡等展示格式、查询条件校验与导出文件名。 */
/* global describe, test, expect */
import { MILEAGE_REPORT_DEFAULT_START_DATE, MILEAGE_REPORT_EXPORT_URL, buildMileageExportFileName, buildMileageQueryParams, formatDisplayDate, formatMileage, formatOilCardNos, formatUseOilCard, todayString, validateMileageQuery } from './carMileageReport';

describe('car mileage report formatting', () => {
	test('formats mileage to two decimals and keeps negatives verbatim', () => {
		expect(formatMileage(495.8)).toBe('495.80');
		expect(formatMileage('1049.3')).toBe('1049.30');
		expect(formatMileage(40.8000000000002)).toBe('40.80');
		expect(formatMileage(-495.8)).toBe('-495.80');
		expect(formatMileage(0)).toBe('0.00');
	});

	test('renders missing mileage as a dash instead of zero', () => {
		expect(formatMileage(null)).toBe('-');
		expect(formatMileage(undefined)).toBe('-');
		expect(formatMileage('')).toBe('-');
		expect(formatMileage('abc')).toBe('-');
	});

	test('shows the date part of trip timestamps like the reference sheet', () => {
		expect(formatDisplayDate('2026-10-07 10:00:00')).toBe('2026-10-07');
		expect(formatDisplayDate('2026-10-13')).toBe('2026-10-13');
		expect(formatDisplayDate(null)).toBe('-');
	});

	test('maps the oil card flag to 是/否', () => {
		expect(formatUseOilCard(1)).toBe('是');
		expect(formatUseOilCard(0)).toBe('否');
		expect(formatUseOilCard(null)).toBe('-');
	});

	test('joins oil card numbers for the 携带油卡 column', () => {
		expect(formatOilCardNos([{ oilCardId: 1, oilCardNo: '中石化副卡-山东鹏展' }])).toBe('中石化副卡-山东鹏展');
		expect(formatOilCardNos([{ oilCardNo: 'A' }, { oilCardNo: 'B' }])).toBe('A，B');
		expect(formatOilCardNos([])).toBe('-');
		expect(formatOilCardNos(null)).toBe('-');
	});
});

describe('car mileage report query', () => {
	test('requires plate, start date and end date', () => {
		expect(validateMileageQuery({})).toBe('请先选择车牌号');
		expect(validateMileageQuery({ carNo: '鲁N766CU' })).toBe('请选择开始时间');
		expect(validateMileageQuery({ carNo: '鲁N766CU', startDate: '2026-10-01' })).toBe('请选择结束时间');
	});

	test('rejects an inverted date range', () => {
		expect(validateMileageQuery({ carNo: '鲁N766CU', startDate: '2026-11-30', endDate: '2026-10-01' })).toBe('开始时间不能晚于结束时间');
		expect(validateMileageQuery({ carNo: '鲁N766CU', startDate: '2026-10-01', endDate: '2026-11-30' })).toBe('');
	});

	test('trims the query payload to the documented fields', () => {
		const params = buildMileageQueryParams({ carNo: '鲁N766CU', startDate: '2026-10-01', endDate: '2026-11-30', pageNum: 2, pageSize: 20, extra: 'ignored' });

		expect(params).toEqual({ carNo: '鲁N766CU', startDate: '2026-10-01', endDate: '2026-11-30', pageNum: 2, pageSize: 20 });
	});

	test('builds the export file name from report, plate and range', () => {
		expect(buildMileageExportFileName('鲁N766CU', '2026-10-01', '2026-11-30')).toBe('车辆里程明细表_鲁N766CU_2026-10-01_2026-11-30.xlsx');
	});

	test('exposes the documented export url and default start date', () => {
		expect(MILEAGE_REPORT_EXPORT_URL).toBe('statistics/carMileageReport/export');
		expect(MILEAGE_REPORT_DEFAULT_START_DATE).toBe('2020-01-01');
	});

	test('formats today as yyyy-MM-dd', () => {
		expect(todayString(new Date(2026, 11, 4))).toBe('2026-12-04');
		expect(todayString(new Date(2026, 0, 9))).toBe('2026-01-09');
	});
});
