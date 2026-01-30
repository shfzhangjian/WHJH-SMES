/**
 * File: src/services/mock/adapter.js
 * Description: Mock 请求适配器。用于模拟异步网络请求、延迟响应和随机错误，
 * 使前端开发不依赖真实后端，同时保持 Service 层的异步调用结构。
 * Changelog:
 * - 2026-01-29 [System]: 创建文件，实现 mockRequest 和 mockPageRequest 基础方法。
 */

/**
 * 模拟通用 API 请求
 * @param {any} data - 需要返回的模拟数据
 * @param {number} delay - 模拟网络延迟 (毫秒)，默认 500ms
 * @param {boolean} shouldFail - 是否强制模拟失败 (用于测试错误处理)
 * @returns {Promise}
 */
export const mockRequest = (data, delay = 500, shouldFail = false) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // 模拟网络错误或服务器异常
            if (shouldFail || Math.random() < 0.01) { // 1% 的概率随机失败，测试前端容错性
                console.error('[Mock API Error] Simulated network failure');
                reject({
                    code: 500,
                    message: '模拟网络连接超时或服务器错误',
                });
                return;
            }

            // 模拟成功返回标准 RESTful 结构
            console.log('[Mock API Success] Response:', data);
            resolve({
                code: 200,
                message: 'success',
                success: true,
                data: data,
                timestamp: new Date().getTime()
            });
        }, delay);
    });
};

/**
 * 模拟分页查询请求
 * @param {Array} list - 完整的数据列表
 * @param {Object} pageParams - 分页参数 { current, pageSize }
 * @param {number} delay - 延迟时间
 * @returns {Promise}
 */
export const mockPageRequest = (list, pageParams, delay = 500) => {
    const { current = 1, pageSize = 10 } = pageParams;
    const start = (current - 1) * pageSize;
    const end = start + pageSize;

    // 截取当前页数据
    const pageData = list ? list.slice(start, end) : [];

    return mockRequest({
        list: pageData,
        total: list ? list.length : 0,
        current,
        pageSize
    }, delay);
};
