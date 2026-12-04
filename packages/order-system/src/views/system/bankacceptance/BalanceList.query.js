// 需求：票据余额表使用单值 billDate 作为日期查询参数，页面状态由 keep-alive 保留，这里只负责初始查询条件。
// 实际改动：查询工厂提供单值 billDate，供余额表列表和导出请求使用。
export function createBalanceListQueryParams() {
	return {
		pageNum: 1,
		pageSize: 20,
		billNo: '',
		billAccount: '',
		billDate: '',
		dueDateRange: [],
		balanceOperator: '',
		balanceValue: ''
	};
}
