/* 用户需求：报表管理新增车辆里程明细表（DOS-103），表头按需求给定的 29 列对齐、导出交给后端 29 列接口。实际改动：测试页面查询/导出/明细的数据流、列顺序与「不走模块权限、不加合计行」的约束。 */
/* global describe, test, expect */
import fs from 'fs';
import path from 'path';

const readSource = relativePath => fs.readFileSync(path.resolve(__dirname, relativePath), 'utf8');

describe('car mileage report page', () => {
	const source = readSource('./carMileageReport.vue');

	test('queries the report list with the documented parameters', () => {
		expect(source).toContain("import { listCarMileageReport, listCarMileageVehicles } from '@/api/system/carMileageReport';");
		expect(source).toContain('listCarMileageReport(buildMileageQueryParams(this.queryParams))');
		expect(source).toContain('pageSize: 20');
		expect(source).toContain(':page.sync="queryParams.pageNum"');
	});

	test('picks the plate from the report-specific vehicle endpoint', () => {
		expect(source).toContain(':get-data="listCarMileageVehicles"');
		expect(source).toContain('query-info="licensePlate"');
		expect(source).not.toContain('listVehicles');
	});

	test('contains 车牌号 / 开始时间 / 结束时间 search fields', () => {
		expect(source).toContain('label="车牌号"');
		expect(source).toContain('label="开始时间"');
		expect(source).toContain('label="结束时间"');
		expect(source).toContain('value-format="yyyy-MM-dd"');
	});

	test('keeps the 29 requested header columns in order', () => {
		const labels = [
			'车牌号',
			'申请人',
			'用车时间',
			'出车前里程',
			'还车时间',
			'回来后里程',
			'用车里程数',
			'与上次还车里程对比',
			'里程变动差额',
			'申请时间',
			'关联出差单ID',
			'部门',
			'是否携带油卡',
			'携带油卡',
			'随同乘车人员',
			'用车事由',
			'出车前车况',
			'回来后车况',
			'回程停靠位置',
			'行程中违法次数',
			'违章罚款金额',
			'行程中是否维修/保养',
			'维修金额',
			'保养金额',
			'审核状态',
			'现金加油次数',
			'现金加油',
			'派车人',
			'备注'
		];
		let cursor = -1;
		labels.forEach(label => {
			const next = source.indexOf(`label="${label}"`, cursor + 1);
			expect(next).toBeGreaterThan(cursor);
			cursor = next;
		});
	});

	test('binds every header column to its API field', () => {
		const bindings = [
			'prop="carNo"',
			'prop="applyUser"',
			'prop="startMile"',
			'prop="endMile"',
			'prop="usedMiles"',
			'prop="compareLastReturnMile"',
			'prop="mileageChangeDiff"',
			'prop="applyDate"',
			'prop="businessTripIds"',
			'prop="department"',
			'prop="isUseOilCard"',
			'prop="oilCardBindings"',
			'prop="peers"',
			'prop="applyPurpose"',
			'prop="startCarState"',
			'prop="endCarState"',
			'prop="backStopPlace"',
			'prop="violationsCount"',
			'prop="fine"',
			'prop="isMaintenance"',
			'prop="repairMoney"',
			'prop="maintenanceMoney"',
			'prop="auditState"',
			'prop="cashRefuelingFrequency"',
			'prop="cashRefueling"',
			'prop="dispatchPerson"',
			'prop="comments"'
		];
		bindings.forEach(binding => {
			expect(source).toContain(binding);
		});
		expect(source).toContain('{{ formatDisplayDate(scope.row.startTime) }}');
		expect(source).toContain('{{ formatDisplayDate(scope.row.endTime) }}');
		expect(source).toContain('{{ formatUseOilCard(scope.row.isUseOilCard) }}');
		expect(source).toContain('{{ formatOilCardNos(scope.row.oilCardBindings) }}');
	});

	test('renders the derived columns from backend values without recomputing', () => {
		expect(source).toContain('{{ formatMileage(scope.row.compareLastReturnMile) }}');
		expect(source).toContain('{{ formatMileage(scope.row.mileageChangeDiff) }}');
		expect(source).toContain('{{ formatMileage(scope.row.usedMiles) }}');
		expect(source).not.toContain('show-summary');
	});

	test('stays read-only without a trip detail entry', () => {
		expect(source).not.toContain('查看明细');
		expect(source).not.toContain('getCarMileageReportDetail');
		expect(source).not.toContain('CAR_APPLY');
		expect(source).not.toContain('<el-dialog');
		expect(source).not.toContain('v-hasPermi');
	});

	test('exports through the backend workbook with the current filters', () => {
		expect(source).toContain('this.download(MILEAGE_REPORT_EXPORT_URL, { carNo: this.queryParams.carNo, startDate: this.queryParams.startDate, endDate: this.queryParams.endDate }');
		expect(source).toContain('buildMileageExportFileName(this.queryParams.carNo, this.queryParams.startDate, this.queryParams.endDate)');
	});

	test('validates the required filters before querying and exporting', () => {
		expect(source).toContain('const error = validateMileageQuery(this.queryParams);');
		expect(source).toContain('this.$message.warning(error);');
	});

	test('is not gated by module permissions', () => {
		expect(source).not.toContain('v-hasPermi');
		expect(source).not.toContain('checkPermi');
		expect(source).not.toContain('getCarApply');
		expect(source).not.toContain('listVehicles');
	});
});
