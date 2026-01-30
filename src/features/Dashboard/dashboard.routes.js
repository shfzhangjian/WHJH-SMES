/**
 * File: src/features/Dashboard/dashboard.routes.js
 * Description: 仪表盘模块路由配置。
 * 修复：确保包含 /dashboard/main 路径，匹配 menu.json 中的配置。
 */

export const routes = [
    {
        path: '/dashboard',
        title: '仪表盘',
        component: 'Dashboard'
    },
    {
        path: '/dashboard/main', // 匹配 menu.json 中的 "门户桌面"
        title: '门户桌面',
        component: 'Dashboard' // 复用 Dashboard 组件
    },
    {
        path: '/dashboard/analysis',
        title: '分析页',
        component: 'Dashboard'
    }
];

export default routes;
