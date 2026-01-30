/**
 * File: src/features/demo/demo.routes.js
 * 作用：为 menu.json 中尚未开发的 WMS, Asset, AI 模块提供占位路由，防止 404。
 */
export default [
    // --- WMS ---
    {
        path: '/demo/wms/stock',
        title: '库存现存量',
        component: 'WMSDemo'
    },
    {
        path: '/demo/wms/age',
        title: '库龄预警分析',
        component: 'WMSDemo'
    },
    {
        path: '/demo/wms/in',
        title: '入库作业PDA',
        component: 'WMSDemo'
    },
    {
        path: '/demo/wms/out',
        title: '出库作业PDA',
        component: 'WMSDemo'
    },

    // --- Asset ---
    {
        path: '/demo/asset/mold',
        title: '模具全生命周期',
        component: 'AssetDemo'
    },
    {
        path: '/demo/asset/equipment',
        title: '设备台账',
        component: 'AssetDemo'
    },

    // --- AI ---
    {
        path: '/ai/agent',
        title: 'AI智能助手',
        component: 'AIAgent'
    },
    {
        path: '/demo/ai/twin',
        title: '工厂3D驾驶舱',
        component: 'ComponentDemo'
    },
    {
        path: '/demo/ai/decision',
        title: 'AI调度决策',
        component: 'ComponentDemo'
    },
    {
        path: '/demo/ai/kb',
        title: '知识库管理',
        component: 'ComponentDemo'
    }
];
