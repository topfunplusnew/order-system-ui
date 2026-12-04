/*
 * 用户需求：票据余额表切换页面回来要能保留搜索条件与分页，改为走 keep-alive 缓存，不再用 sessionStorage 记忆。
 * 实际改动：以源码契约测试锁定「组件 name 与路由名一致」「不使用 sessionStorage」「路由被强制纳入 keep-alive 白名单」。
 */
import fs from 'fs';
import path from 'path';
import { describe, expect, test } from '@jest/globals';

const pageSource = fs.readFileSync(path.resolve(__dirname, 'BalanceList.vue'), 'utf8');
const keepAliveSource = fs.readFileSync(path.resolve(__dirname, '../../../router/keepAliveRoutes.js'), 'utf8');
const permissionSource = fs.readFileSync(path.resolve(__dirname, '../../../store/modules/permission.js'), 'utf8');

describe('票据余额表 keep-alive 缓存契约', () => {
	test('组件 name 与路由名一致，keep-alive 的 include 才能命中', () => {
		// 路由名来自后端菜单 path 首字母大写，本页 path 为 BalanceList
		expect(pageSource).toContain("name: 'BalanceList'");
	});

	test('页面状态由 keep-alive 保留，不再使用 sessionStorage 记忆查询条件', () => {
		expect(pageSource).not.toContain('sessionStorage.getItem');
		expect(pageSource).not.toContain('sessionStorage.setItem');
		expect(pageSource).not.toContain('sessionStorage.removeItem');
		expect(pageSource).not.toContain('bank-acceptance-balance-query');
	});

	test('路由被纳入强制缓存白名单并在路由生成时生效', () => {
		expect(keepAliveSource).toContain("FORCED_KEEP_ALIVE_ROUTE_NAMES = ['BalanceList']");
		expect(keepAliveSource).toContain('noCache: false');
		expect(permissionSource).toContain('applyForceKeepAlive');
	});

	test('默认查询条件仍使用单值 billDate', () => {
		expect(pageSource).toContain('createBalanceListQueryParams');
	});
});
