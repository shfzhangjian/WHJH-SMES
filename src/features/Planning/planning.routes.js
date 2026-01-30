/**
 * File: src/features/Planning/planning.routes.js
 * 对应 menu.json: "计划排程", "工厂建模" -> 日历
 */
export default [
    {
        path: '/planning/center',
        title: 'APS排程工作台',
        component: 'PlanningCenter'
    },
    {
        path: '/planning/calendar',
        title: '工厂日历设置',
        component: 'WorkCalendar'
    }
];
