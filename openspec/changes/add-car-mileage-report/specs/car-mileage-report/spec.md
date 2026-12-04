## ADDED Requirements

### Requirement: Car mileage detail report query form

The frontend SHALL provide the 报表管理 page component `system/Statement/carMileageReport.vue` whose search form contains 车牌号, 开始时间 and 结束时间, all required.

#### Scenario: Pick the plate from company vehicles

- **WHEN** the user opens the plate search of the query form
- **THEN** the candidates come from `/statistics/carMileageReport/vehicles` (公司车辆信息), not from `/system/vehicles/list`
- **AND** the confirmed plate is written into the `carNo` query field

#### Scenario: Query with an incomplete filter

- **WHEN** the user searches or exports before choosing a plate or without both dates
- **THEN** the frontend blocks the request and shows a validation message
- **AND** no HTTP call is issued

#### Scenario: Query with complete filters

- **WHEN** the plate plus `startDate` and `endDate` (`yyyy-MM-dd`) are present
- **THEN** the frontend calls `/statistics/carMileageReport/list` with `carNo`, `startDate`, `endDate`, `pageNum` and `pageSize`
- **AND** rows are displayed in the order returned by the backend (用车时间 ascending)

### Requirement: Car mileage derivations are rendered as returned

The report table SHALL display the derived columns `compareLastReturnMile` (与上次还车里程对比) and `mileageChangeDiff` (里程变动差额) exactly as computed by the backend, formatted to two decimals, without recomputing or correcting them in the frontend.

#### Scenario: First trip in the queried range

- **WHEN** a row is the first trip of the queried range
- **THEN** 与上次还车里程对比 shows `0.00`
- **AND** 里程变动差额 shows the negated 用车里程数, matching the backend value

#### Scenario: Later trips in the queried range

- **WHEN** a row has a previous trip inside the queried range
- **THEN** 与上次还车里程对比 shows 本次回来后里程 − 上一趟回来后里程
- **AND** 里程变动差额 shows 与上次还车里程对比 − 用车里程数

#### Scenario: Abnormal mileage is shown verbatim

- **WHEN** the backend returns a negative or unexpected 里程变动差额 (for example after an instrument-cluster reset)
- **THEN** the page renders the value as-is, with no highlight, no absolute value and no summary row

### Requirement: Car mileage table columns

The report table SHALL render the 29 business-approved header columns in this exact order: 车牌号、申请人、用车时间、出车前里程、还车时间、回来后里程、用车里程数、与上次还车里程对比、里程变动差额、申请时间、关联出差单ID、部门、是否携带油卡、携带油卡、随同乘车人员、用车事由、出车前车况、回来后车况、回程停靠位置、行程中违法次数、违章罚款金额、行程中是否维修/保养、维修金额、保养金额、审核状态、现金加油次数、现金加油、派车人、备注, followed by a trailing 用车明细 action column.

#### Scenario: Mileage and date formatting

- **WHEN** a row is rendered
- **THEN** 出车前里程、回来后里程、用车里程数、与上次还车里程对比、里程变动差额 are formatted to two decimals
- **AND** 用车时间、还车时间、申请时间 display the `yyyy-MM-dd` date part
- **AND** missing mileage values render as `-`

#### Scenario: Coded and composite values

- **WHEN** a row carries `isUseOilCard` or `oilCardBindings`
- **THEN** 是否携带油卡 renders 是 / 否
- **AND** 携带油卡 renders the joined oil card numbers

#### Scenario: Column visibility

- **WHEN** the user toggles a column through the toolbar
- **THEN** that column is hidden or shown without losing the current query result

### Requirement: The report page is read-only

The report page SHALL be read-only: it has no action column, no 查看明细 entry and no detail dialog. Row data comes only from the list endpoint.

#### Scenario: No per-row actions

- **WHEN** a row is rendered
- **THEN** the table contains no operation column and no 查看明细 button
- **AND** the page does not request `/statistics/carMileageReport/detail/{id}`

### Requirement: Car mileage export

The page SHALL export the current filter through the backend Excel endpoint so the file matches the reference sheet《页面格式导出数据》.

#### Scenario: Export with current filters

- **WHEN** the user clicks 导出 with a valid plate and date range
- **THEN** the frontend posts `carNo`, `startDate` and `endDate` to `statistics/carMileageReport/export`
- **AND** the downloaded file is named after the report, plate and date range
- **AND** the exported workbook keeps the backend-defined 29 columns without a totals row

### Requirement: Report pages are not gated by module permissions

The report page SHALL NOT gate 查询 or 导出 with `v-hasPermi`, because access is controlled by the 报表管理 → 车辆里程明细表 menu and the report endpoints intentionally skip module permission checks.

#### Scenario: Report-only role opens the page

- **WHEN** a user only holds the report menu permission
- **THEN** the query and export actions remain visible and usable
- **AND** no `system:carapply:*` or `system:vehicles:*` permission is requested
