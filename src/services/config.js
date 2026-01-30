/**
 * File: src/services/config.js
 * Description: API 全局配置文件。定义基础 URL、超时时间及 Token 获取方式。
 * 未来对接真实接口时，将在此处配置 Axios 拦截器。
 * Changelog:
 * - 2026-01-29 [System]: 创建文件，定义 API_CONFIG 常量。
 */

// 环境变量获取 API 地址，若未定义则默认为 /api
// const BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const API_CONFIG = {
    timeout: 10000, // 请求超时时间 10s
    headers: {
        'Content-Type': 'application/json'
    }
};

/**
 * 获取当前用户 Token
 * @returns {string|null}
 */
export const getToken = () => {
    return localStorage.getItem('auth_token');
};
