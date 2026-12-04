<!-- 需求：报表管理新增「车辆里程明细表」（DOS-103）。表头严格按需求给定的 29 列逐字逐序对齐，只读、无操作列，导出交给后端 29 列 Excel 接口。 -->
<template>
	<div class="app-container">
		<el-form id="top-search-form-item" ref="queryForm" v-show="showSearch" :model="queryParams" size="mini" :inline="true" label-width="100px">
			<el-form-item label="车牌号" prop="carNo">
				<div class="car-no-picker">
					<el-input v-model="queryParams.carNo" placeholder="请选择或输入车牌号" size="mini" style="width: 180px" clearable @clear="handleClearCarNo" />
					<!-- 车牌数据来自公司车辆信息，走报表专用接口，避免仅有报表权限的角色选车时报 403 -->
					<SearchOption :limit-info="{}" :get-data="listCarMileageVehicles" title="选择公司车辆" query-label="车牌号" query-info="licensePlate" :query-name="queryCarNo" @update:queryName="updateQueryCarNo" @commitBack="handleCommitBackCarNo">
						<template #table-columns>
							<el-table-column label="车牌号" prop="licensePlate" />
							<el-table-column label="车辆型号" prop="model" />
							<el-table-column label="购买时间" prop="purchaseDate" />
							<el-table-column label="行驶里程" prop="mileage" />
						</template>
					</SearchOption>
				</div>
			</el-form-item>
			<el-form-item label="开始时间" prop="startDate">
				<el-date-picker v-model="queryParams.startDate" type="date" placeholder="选择开始时间" value-format="yyyy-MM-dd" size="mini" clearable style="width: 160px" />
			</el-form-item>
			<el-form-item label="结束时间" prop="endDate">
				<el-date-picker v-model="queryParams.endDate" type="date" placeholder="选择结束时间" value-format="yyyy-MM-dd" size="mini" clearable style="width: 160px" />
			</el-form-item>
			<el-form-item>
				<el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
				<el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
				<el-button plain icon="el-icon-download" size="mini" @click="handleExport">导出</el-button>
			</el-form-item>
		</el-form>

		<el-row :gutter="10" class="mb8">
			<right-toolbar :showSearch.sync="showSearch" :columns="columns" table-name="car-mileage-report-columns" @queryTable="getList" />
		</el-row>

		<el-table id="printBox" v-loading="loading" v-horizontal-scroll="'always'" border :data="list" size="mini" :empty-text="emptyText" :cell-style="() => ({ padding: '1.5px' })">
			<el-table-column v-if="columns[0].visible" label="车牌号" prop="carNo" align="center" width="120" fixed="left" show-overflow-tooltip />
			<el-table-column v-if="columns[1].visible" label="申请人" prop="applyUser" align="center" width="100" show-overflow-tooltip />
			<el-table-column v-if="columns[2].visible" label="用车时间" prop="startTime" align="center" width="110" show-overflow-tooltip>
				<template #default="scope">
					{{ formatDisplayDate(scope.row.startTime) }}
				</template>
			</el-table-column>
			<el-table-column v-if="columns[3].visible" label="出车前里程" prop="startMile" align="center" width="110" show-overflow-tooltip>
				<template #default="scope">
					{{ formatMileage(scope.row.startMile) }}
				</template>
			</el-table-column>
			<el-table-column v-if="columns[4].visible" label="还车时间" prop="endTime" align="center" width="110" show-overflow-tooltip>
				<template #default="scope">
					{{ formatDisplayDate(scope.row.endTime) }}
				</template>
			</el-table-column>
			<el-table-column v-if="columns[5].visible" label="回来后里程" prop="endMile" align="center" width="110" show-overflow-tooltip>
				<template #default="scope">
					{{ formatMileage(scope.row.endMile) }}
				</template>
			</el-table-column>
			<el-table-column v-if="columns[6].visible" label="用车里程数" prop="usedMiles" align="center" width="110" show-overflow-tooltip>
				<template #default="scope">
					{{ formatMileage(scope.row.usedMiles) }}
				</template>
			</el-table-column>
			<el-table-column v-if="columns[7].visible" label="与上次还车里程对比" prop="compareLastReturnMile" align="center" width="170">
				<template #header>
					<span>与上次还车里程对比</span>
					<el-tooltip :content="compareTip" placement="top">
						<i class="el-icon-question column-tip" />
					</el-tooltip>
				</template>
				<template #default="scope">
					{{ formatMileage(scope.row.compareLastReturnMile) }}
				</template>
			</el-table-column>
			<el-table-column v-if="columns[8].visible" label="里程变动差额" prop="mileageChangeDiff" align="center" width="150">
				<template #header>
					<span>里程变动差额</span>
					<el-tooltip :content="diffTip" placement="top">
						<i class="el-icon-question column-tip" />
					</el-tooltip>
				</template>
				<template #default="scope">
					{{ formatMileage(scope.row.mileageChangeDiff) }}
				</template>
			</el-table-column>
			<el-table-column v-if="columns[9].visible" label="申请时间" prop="applyDate" align="center" width="110" show-overflow-tooltip>
				<template #default="scope">
					{{ formatDisplayDate(scope.row.applyDate) }}
				</template>
			</el-table-column>
			<el-table-column v-if="columns[10].visible" label="关联出差单ID" prop="businessTripIds" align="center" width="130" show-overflow-tooltip />
			<el-table-column v-if="columns[11].visible" label="部门" prop="department" align="center" width="120" show-overflow-tooltip />
			<el-table-column v-if="columns[12].visible" label="是否携带油卡" prop="isUseOilCard" align="center" width="110">
				<template #default="scope">
					{{ formatUseOilCard(scope.row.isUseOilCard) }}
				</template>
			</el-table-column>
			<el-table-column v-if="columns[13].visible" label="携带油卡" prop="oilCardBindings" align="center" min-width="240" show-overflow-tooltip>
				<template #default="scope">
					{{ formatOilCardNos(scope.row.oilCardBindings) }}
				</template>
			</el-table-column>
			<el-table-column v-if="columns[14].visible" label="随同乘车人员" prop="peers" align="center" min-width="160" show-overflow-tooltip />
			<el-table-column v-if="columns[15].visible" label="用车事由" prop="applyPurpose" align="center" min-width="200" show-overflow-tooltip />
			<el-table-column v-if="columns[16].visible" label="出车前车况" prop="startCarState" align="center" min-width="140" show-overflow-tooltip />
			<el-table-column v-if="columns[17].visible" label="回来后车况" prop="endCarState" align="center" min-width="140" show-overflow-tooltip />
			<el-table-column v-if="columns[18].visible" label="回程停靠位置" prop="backStopPlace" align="center" min-width="180" show-overflow-tooltip />
			<el-table-column v-if="columns[19].visible" label="行程中违法次数" prop="violationsCount" align="center" width="120" show-overflow-tooltip />
			<el-table-column v-if="columns[20].visible" label="违章罚款金额" prop="fine" align="center" width="120" show-overflow-tooltip />
			<el-table-column v-if="columns[21].visible" label="行程中是否维修/保养" prop="isMaintenance" align="center" width="150" show-overflow-tooltip />
			<el-table-column v-if="columns[22].visible" label="维修金额" prop="repairMoney" align="center" width="100" show-overflow-tooltip />
			<el-table-column v-if="columns[23].visible" label="保养金额" prop="maintenanceMoney" align="center" width="100" show-overflow-tooltip />
			<el-table-column v-if="columns[24].visible" label="审核状态" prop="auditState" align="center" width="100" show-overflow-tooltip />
			<el-table-column v-if="columns[25].visible" label="现金加油次数" prop="cashRefuelingFrequency" align="center" width="110" show-overflow-tooltip />
			<el-table-column v-if="columns[26].visible" label="现金加油" prop="cashRefueling" align="center" width="100" show-overflow-tooltip />
			<el-table-column v-if="columns[27].visible" label="派车人" prop="dispatchPerson" align="center" width="100" show-overflow-tooltip />
			<el-table-column v-if="columns[28].visible" label="备注" prop="comments" align="center" min-width="160" show-overflow-tooltip />
		</el-table>

		<pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize" @pagination="getList" />
	</div>
</template>

<script>
import SearchOption from '@/components/SearchOption.vue';
import { listCarMileageReport, listCarMileageVehicles } from '@/api/system/carMileageReport';
import {
	MILEAGE_COMPARE_TIP,
	MILEAGE_DIFF_TIP,
	MILEAGE_REPORT_DEFAULT_START_DATE,
	MILEAGE_REPORT_EXPORT_URL,
	buildMileageExportFileName,
	buildMileageQueryParams,
	formatDisplayDate,
	formatMileage,
	formatOilCardNos,
	formatUseOilCard,
	todayString,
	validateMileageQuery
} from '@/utils/carMileageReport';

export default {
	name: 'CarMileageReport',
	components: { SearchOption },
	data() {
		return {
			// 遮罩层
			loading: false,
			// 是否已经发起过一次查询，用于区分空态文案
			searched: false,
			// 显示搜索条件
			showSearch: true,
			// 总条数
			total: 0,
			// 里程明细数据
			list: [],
			// 车牌搜索框的输入值
			queryCarNo: '',
			// 查询参数：车牌号、开始时间、结束时间均必选
			queryParams: {
				pageNum: 1,
				pageSize: 20,
				carNo: '',
				startDate: MILEAGE_REPORT_DEFAULT_START_DATE,
				endDate: todayString()
			},
			// 列显隐：与需求给定的 29 列表头逐字、逐序一致
			columns: [
				{ key: 0, label: '车牌号', visible: true },
				{ key: 1, label: '申请人', visible: true },
				{ key: 2, label: '用车时间', visible: true },
				{ key: 3, label: '出车前里程', visible: true },
				{ key: 4, label: '还车时间', visible: true },
				{ key: 5, label: '回来后里程', visible: true },
				{ key: 6, label: '用车里程数', visible: true },
				{ key: 7, label: '与上次还车里程对比', visible: true },
				{ key: 8, label: '里程变动差额', visible: true },
				{ key: 9, label: '申请时间', visible: true },
				{ key: 10, label: '关联出差单ID', visible: true },
				{ key: 11, label: '部门', visible: true },
				{ key: 12, label: '是否携带油卡', visible: true },
				{ key: 13, label: '携带油卡', visible: true },
				{ key: 14, label: '随同乘车人员', visible: true },
				{ key: 15, label: '用车事由', visible: true },
				{ key: 16, label: '出车前车况', visible: true },
				{ key: 17, label: '回来后车况', visible: true },
				{ key: 18, label: '回程停靠位置', visible: true },
				{ key: 19, label: '行程中违法次数', visible: true },
				{ key: 20, label: '违章罚款金额', visible: true },
				{ key: 21, label: '行程中是否维修/保养', visible: true },
				{ key: 22, label: '维修金额', visible: true },
				{ key: 23, label: '保养金额', visible: true },
				{ key: 24, label: '审核状态', visible: true },
				{ key: 25, label: '现金加油次数', visible: true },
				{ key: 26, label: '现金加油', visible: true },
				{ key: 27, label: '派车人', visible: true },
				{ key: 28, label: '备注', visible: true }
			],
			compareTip: MILEAGE_COMPARE_TIP,
			diffTip: MILEAGE_DIFF_TIP
		};
	},
	computed: {
		emptyText() {
			return this.searched ? '暂无数据' : '请先选择车牌号与时间范围后点击搜索';
		}
	},
	methods: {
		listCarMileageVehicles,
		formatDisplayDate,
		formatMileage,
		formatUseOilCard,
		formatOilCardNos,
		updateQueryCarNo(value) {
			this.queryCarNo = value;
		},
		handleCommitBackCarNo(row) {
			this.queryParams.carNo = (row && row.licensePlate) || '';
		},
		handleClearCarNo() {
			this.queryParams.carNo = '';
			this.queryCarNo = '';
		},
		handleQuery() {
			const error = validateMileageQuery(this.queryParams);
			if (error) {
				this.$message.warning(error);
				return;
			}
			this.queryParams.pageNum = 1;
			this.getList();
		},
		/**
		 * 查询车辆里程明细表
		 * @returns {void}
		 */
		getList() {
			// 车牌、时间必填：条件不全时不发请求，避免后端校验报错
			if (validateMileageQuery(this.queryParams)) {
				this.list = [];
				this.total = 0;
				return;
			}
			this.loading = true;
			this.searched = true;
			listCarMileageReport(buildMileageQueryParams(this.queryParams))
				.then(res => {
					this.list = res.rows || [];
					this.total = res.total || 0;
				})
				.catch(() => {
					this.list = [];
					this.total = 0;
				})
				.finally(() => {
					this.loading = false;
				});
		},
		resetQuery() {
			this.queryParams = {
				pageNum: 1,
				pageSize: this.queryParams.pageSize,
				carNo: '',
				startDate: MILEAGE_REPORT_DEFAULT_START_DATE,
				endDate: todayString()
			};
			this.queryCarNo = '';
			this.list = [];
			this.total = 0;
			this.searched = false;
		},
		/**
		 * 按当前条件全量导出（后端固定 29 列，不受分页影响）
		 * @returns {void}
		 */
		handleExport() {
			const error = validateMileageQuery(this.queryParams);
			if (error) {
				this.$message.warning(error);
				return;
			}
			this.download(MILEAGE_REPORT_EXPORT_URL, { carNo: this.queryParams.carNo, startDate: this.queryParams.startDate, endDate: this.queryParams.endDate }, buildMileageExportFileName(this.queryParams.carNo, this.queryParams.startDate, this.queryParams.endDate));
		}
	}
};
</script>

<style scoped lang="scss">
.car-no-picker {
	display: inline-flex;
	align-items: center;
	gap: 6px;
}

.column-tip {
	margin-left: 4px;
	color: #909399;
	cursor: help;
}
</style>
