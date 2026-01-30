/**
 * File: src/services/api/production.js
 * Description: 生产管理模块的 API 服务层。
 * 目前封装了对本地 Mock JSON 文件的异步调用，解耦页面与数据源。
 * Changelog:
 * - 2026-01-29 [System]: 创建文件，实现 getProcessRoutes 等基础接口。
 */

import { mockRequest, mockPageRequest } from '../mock/adapter';

// 导入本地 Mock 数据
// 注意：如果对应文件不存在，请检查路径或在 data/mock 下创建相应文件
import processRoutes from '../../data/mock/processRoutes.json';
// import productionOrders from '../../data/mock/productionOrders.json'; // 暂未上传此文件，先注释

/**
 * 生产管理相关接口服务
 */
export const ProductionService = {

    /**
     * 获取生产工单列表 (示例)
     * @param {Object} params 查询参数 { current, pageSize, status ... }
     */
    getOrders: async (params = {}) => {
        // 由于 productionOrders.json 未上传，这里临时返回空数组演示
        const mockData = [];

        // 模拟筛选逻辑 (如果有真实数据)
        // let result = mockData;
        // if (params.status) {
        //   result = result.filter(order => order.status === params.status);
        // }

        return mockPageRequest(mockData, {
            current: params.current || 1,
            pageSize: params.pageSize || 10
        });
    },

    /**
     * 获取工艺路线列表
     * @returns {Promise} 返回工艺路线数据
     */
    getProcessRoutes: async () => {
        return mockRequest(processRoutes);
    },

    /**
     * 提交报工记录 (模拟写入)
     * @param {Object} logData 报工表单数据
     */
    submitWorkLog: async (logData) => {
        console.log('[Service] 正在提交报工数据到服务器...', logData);
        // 模拟 800ms 网络延迟后返回成功
        return mockRequest({
            id: `LOG_${Date.now()}`,
            status: 'success',
            createTime: new Date().toISOString(),
            ...logData
        }, 800);
    }
};
