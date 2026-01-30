/**
 * File: src/features/Business/biz.routes.js
 * 修复：增加 Partner 详情路由。
 */
export default [
    {
        path: '/business/partner',
        title: '合作伙伴',
        component: 'PartnerList'
    },
    {
        path: '/business/partner/:id',
        title: '合作伙伴详情',
        component: 'PartnerDetail'
    },
    {
        path: '/business/brand',
        title: '品牌管理',
        component: 'BrandList'
    }
];
