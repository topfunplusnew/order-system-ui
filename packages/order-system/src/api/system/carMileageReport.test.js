/* 用户需求：报表管理新增车辆里程明细表（DOS-103），不做查看明细。实际改动：测试列表与车牌接口的路径、方法与参数，保证走报表专用接口而不是 /system/vehicles/list。 */
/* global describe, test, expect, jest */
import request from '@/utils/request';
import { listCarMileageReport, listCarMileageVehicles } from './carMileageReport';

jest.mock('@/utils/request', () => jest.fn());

describe('car mileage report API', () => {
	test('requests the mileage report list with query parameters', () => {
		const query = { carNo: '鲁N766CU', startDate: '2020-01-01', endDate: '2026-11-30', pageNum: 1, pageSize: 20 };
		listCarMileageReport(query);

		expect(request).toHaveBeenCalledWith({
			url: '/statistics/carMileageReport/list',
			method: 'get',
			params: query
		});
	});

	test('requests the selectable plates from the report endpoint', () => {
		const query = { licensePlate: '鲁N766CU', pageNum: 1, pageSize: 20 };
		listCarMileageVehicles(query);

		expect(request).toHaveBeenCalledWith({
			url: '/statistics/carMileageReport/vehicles',
			method: 'get',
			params: query
		});
	});
});
