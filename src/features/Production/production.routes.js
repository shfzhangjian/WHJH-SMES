/**
 * File: src/features/Production/production.routes.js
 * 对应 menu.json: "生产管理中心", "物料工程"
 * 修复：增加 FactoryModel, Product, Route, Order 的详情页路由。
 */
export default [
    // --- 物料工程 ---
    {
        path: '/production/material',
        title: '物料主数据',
        component: 'MaterialList'
    },
    {
        path: '/production/product/:id', // 物料/产品详情
        title: '产品详情',
        component: 'ProductDetail'
    },
    {
        path: '/production/bom',
        title: 'BOM结构清单',
        component: 'BOMList'
    },
    {
        path: '/production/factory-model',
        title: '工厂资源台账',
        component: 'FactoryModelList'
    },
    {
        path: '/production/factory-model/:id',
        title: '资源详情',
        component: 'FactoryModelDetail'
    },
    {
        path: '/production/route',
        title: '工艺路线',
        component: 'ProcessRouteList'
    },
    {
        path: '/production/route/:id',
        title: '工艺路线详情',
        component: 'ProcessRouteDetail'
    },

    // --- 计划排程 ---
    {
        path: '/production/order',
        title: '生产工单管理',
        component: 'ProductionOrderList'
    },
    {
        path: '/production/order/:id',
        title: '工单详情',
        component: 'ProductionOrderDetail'
    },

    // --- 车间执行 ---
    {
        path: '/production/execution/melt',
        title: '熔炼作业执行',
        component: 'WorkOrderExecution'
    },
    {
        path: '/production/execution/cast',
        title: '压铸作业执行',
        component: 'WorkOrderExecution'
    },
    {
        path: '/production/execution/cnc',
        title: '机加作业执行',
        component: 'WorkOrderExecution'
    },

    // --- 进度监控 ---
    {
        path: '/production/dashboard',
        title: '全局生产监控',
        component: 'MESExecutionDashboard'
    },
    {
        path: '/production/trace/wo',
        title: '工单全流程追踪',
        component: 'ProductionOrderList'
    },
    {
        path: '/production/andon',
        title: 'Andon异常监控',
        component: 'AbnormalEventList'
    }
];
