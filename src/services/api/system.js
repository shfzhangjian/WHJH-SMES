/**
 * File: src/services/api/system.js
 * Description: 系统服务。
 * 作用：负责加载菜单、组织架构等系统基础数据。
 * 修复：
 * 1. 移入 MOCK_ORG_TREE 数据，实现数据源抽离。
 * 2. 增加 getOrgTree 接口。
 */

import { mockRequest } from '../mock/adapter';
import menuData from '../../data/menu.json';
// 引入组织架构 Mock 数据
import orgTreeData from '../../data/mock/orgTree.json';

export const SystemService = {
    /**
     * 获取用户菜单
     */
    getUserMenus: async () => {
        return mockRequest(menuData, 300);
    },

    /**
     * 获取组织架构树
     * @param {Object} params 查询参数
     */
    getOrgTree: async (params = {}) => {
        // 模拟根据关键词过滤 (简单实现：如果搜关键字，仅返回匹配节点，这里暂略)
        console.log('[Mock API] Fetching Org Tree with params:', params);
        // 使用导入的 JSON 数据
        return mockRequest(orgTreeData, 600);
    },


};
