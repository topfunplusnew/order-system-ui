# Tasks: Add car mileage detail report page

## 1. API and helpers

- [x] 1.1 Add the `carMileageReport` API module for list / vehicles plus the export URL constant.
- [x] 1.2 Add pure display and query helpers (2-decimal mileage, date-only display, oil-card text, query validation, export file name) with Jest coverage.

## 2. Page

- [x] 2.1 Add the 报表管理 page component `system/Statement/carMileageReport.vue` with the 车牌号 / 开始时间 / 结束时间 search form.
- [x] 2.2 Render the 29 requested header columns in order, with per-column visibility, header tips for the two derived columns, and no summary row.
- [x] 2.3 Wire pagination and export; no action column and no detail dialog.

## 3. Verification

- [x] 3.1 Add source-contract tests for the page and API bindings.
- [x] 3.2 Run focused Jest tests (23 passed; the 3 pre-existing failures in `backuplog/goodsorder` and `inventoryMain.editReason` also fail on a clean tree).
- [x] 3.3 Run ESLint/Prettier checks on the touched files.
