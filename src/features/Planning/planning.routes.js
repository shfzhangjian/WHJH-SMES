/**
 * File: src/features/Planning/planning.routes.js
 * Description: 计划模块路由定义
 */

export const routes = [
    {
        path: '/planning/calendar',
        component: 'CalendarList', // 必须对应 componentMap 中的 Key
        name: '工厂日历设置'
    },
    {
        path: '/planning/center',
        component: 'ScheduleCenter',
        name: 'APS排程工作台'
    }
];

export default routes;
