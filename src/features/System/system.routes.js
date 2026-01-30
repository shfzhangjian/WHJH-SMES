/**
 * File: src/features/System/system.routes.js
 * 对应 menu.json: "系统管理"
 * 修复：确保组件映射到具体的 List/Detail 组件，防止重复渲染主框架。
 */
export default [
    // 组织架构
    {
        path: '/system/org',
        title: '组织架构定义',
        component: 'OrgList' // 务必检查 componentMap 中 OrgList 是否指向了正确的组件
    },
    {
        path: '/system/org/:id',
        title: '组织详情',
        component: 'OrgDetail'
    },

    // 用户管理
    {
        path: '/system/user',
        title: '用户管理',
        component: 'UserList'
    },
    {
        path: '/system/user/:id',
        title: '用户详情',
        component: 'UserDetail'
    },

    // 角色管理
    {
        path: '/system/role',
        title: '角色管理',
        component: 'RoleList'
    },
    {
        path: '/system/role/:id',
        title: '角色详情',
        component: 'RoleDetail'
    },

    // 菜单管理
    {
        path: '/system/menu',
        title: '菜单管理',
        component: 'MenuList'
    },
    {
        path: '/system/menu/:id',
        title: '菜单详情',
        component: 'MenuDetail'
    },

    // 职务管理
    {
        path: '/system/duty',
        title: '职务管理',
        component: 'DutyList'
    },
    {
        path: '/system/duty/:id',
        title: '职务详情',
        component: 'DutyDetail'
    }
];
