/**
 * File: src/services/api/auth.js
 * Description: 认证服务。包含 MOCK 用户数据和登录模拟逻辑。
 * Changelog:
 * - 2026-01-29 [System]: 创建服务，迁移原 AppContext 中的 MOCK_USERS 逻辑。
 */

import { mockRequest } from '../mock/adapter';

// 模拟用户数据库
const MOCK_USERS = [
    {
        id: '1',
        username: 'admin',
        password: '123', // 实际项目中不要存储明文密码
        name: '系统管理员',
        role: 'ADMIN',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
        department: 'IT部'
    },
    {
        id: '2',
        username: 'user',
        password: '123',
        name: '张工',
        role: 'USER',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user',
        department: '铸造一车间'
    }
];

export const AuthService = {
    /**
     * 登录接口
     * @param {string} username
     * @param {string} password
     */
    login: async (username, password) => {
        // 模拟网络延迟
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const user = MOCK_USERS.find(u => u.username === username && u.password === password);

                if (user) {
                    // 登录成功，生成一个模拟 Token
                    const token = `mock_token_${user.id}_${Date.now()}`;
                    const { password, ...userInfo } = user; // 剔除密码返回

                    resolve({
                        code: 200,
                        message: '登录成功',
                        data: {
                            token,
                            user: userInfo
                        }
                    });
                } else {
                    reject({
                        code: 401,
                        message: '用户名或密码错误 (admin/123)'
                    });
                }
            }, 600);
        });
    },

    /**
     * 获取当前用户信息 (用于页面刷新后通过 token 换取用户信息)
     */
    getCurrentUser: async () => {
        // 简单模拟：默认返回 admin，实际应解析 token
        const user = MOCK_USERS[0];
        const { password, ...userInfo } = user;
        return mockRequest(userInfo);
    },

    /**
     * 退出登录
     */
    logout: async () => {
        return mockRequest({});
    }
};
