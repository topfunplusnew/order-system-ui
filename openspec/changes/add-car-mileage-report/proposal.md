# Change: Add car mileage detail report page

## Why

The backend now exposes the DOS-103 "车辆里程明细表" report (`/statistics/carMileageReport/*`), which returns per-trip mileage rows for one company vehicle together with two derived comparison columns. The frontend has no menu component for it yet, so the report cannot be opened from 报表管理.

## What Changes

- Add the page component `system/Statement/carMileageReport.vue` under the existing 报表管理 menu group.
- Add API bindings for `/statistics/carMileageReport/list` and `/statistics/carMileageReport/vehicles`, plus a shared constant for the export endpoint.
- Query form: 车牌号 (chosen from 公司车辆信息 through `SearchOption`), 开始时间, 结束时间 — all three required, dates sent as `yyyy-MM-dd`, sorted server-side by 用车时间.
- Table renders the 29 header columns requested by the business in this exact order — 车牌号、申请人、用车时间、出车前里程、还车时间、回来后里程、用车里程数、与上次还车里程对比、里程变动差额、申请时间、关联出差单ID、部门、是否携带油卡、携带油卡、随同乘车人员、用车事由、出车前车况、回来后车况、回程停靠位置、行程中违法次数、违章罚款金额、行程中是否维修/保养、维修金额、保养金额、审核状态、现金加油次数、现金加油、派车人、备注 — with mileage formatted to two decimals and no summary row.
- The page is strictly read-only: no action column, no 查看明细 dialog, so `NeedToShow/CAR_APPLY.vue` is left untouched.
- Export reuses the backend Excel export (29 fixed columns, worksheet 车辆里程明细表) with the current filters.
- Do **not** gate the page actions with `v-hasPermi`: access is controlled by the 报表管理 → 车辆里程明细表 menu, and the report endpoints intentionally skip module permission checks to avoid 403.

## Impact

- Affected capability: car mileage detail report (`reports/car-mileage-report`)
- Affected code:
  - `packages/order-system/src/api/system/carMileageReport.js` (new)
  - `packages/order-system/src/utils/carMileageReport.js` (new)
  - `packages/order-system/src/views/system/Statement/carMileageReport.vue` (new)
- Backend impact: none (contract already published as `docs/26-12-4开发记录/车辆历程.json`)
- Menu impact: the backend must add a 报表管理 child menu whose component is `system/Statement/carMileageReport.vue`
