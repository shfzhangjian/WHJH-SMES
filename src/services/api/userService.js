/**
 * File: src/services/api/userService.js
 * Description: 用户管理相关接口服务。
 */
import { mockRequest, mockPageRequest } from '../mock/adapter';
import userData from '../../data/mock/userData.json';

export const UserService = {
    /**
     * 分页获取用户列表
     */
    getUsers: async (params = {}) => {
        let result = [...userData];

        // 模拟搜索
        if (params.keyword) {
            const kw = params.keyword.toLowerCase();
            result = result.filter(u =>
                u.username.toLowerCase().includes(kw) ||
                u.name.includes(kw)
            );
        }
        if (params.status) {
            result = result.filter(u => u.status === params.status);
        }
        if (params.department) {
            result = result.filter(u => u.department === params.department);
        }

        // 模拟分页
        return mockPageRequest(result, params);
    },

    /**
     * 保存用户 (新增/修改)
     */
    saveUser: async (data) => {
        return mockRequest({ ...data, id: data.id || `U${Date.now()}` }, 800);
    },

    /**
     * 删除用户
     */
    deleteUser: async (id) => {
        return mockRequest({ id }, 500);
    }
};
