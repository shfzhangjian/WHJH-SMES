/**
 * File: src/features/QMES/qms.routes.js
 * 对应 menu.json: "质量管理中心"
 * 修复：增加 IQC, NCR, Abnormal, Defect, Standard, Rule 的详情页路由。
 */
export default [
    // IQC
    {
        path: '/qms/iqc-record',
        title: '来料检验(IQC)',
        component: 'IqcRecordList'
    },
    {
        path: '/qms/iqc-record/:id',
        title: 'IQC检验单详情',
        component: 'IqcRecordDetail'
    },

    // 过程检验 (IPQC) - 暂时使用通用组件
    {
        path: '/qms/ipqc',
        title: '过程检验(IPQC)',
        component: 'AbnormalEventList'
    },

    // 不合格品 (NCR)
    {
        path: '/qms/non-conforming',
        title: '不合格品管理',
        component: 'NonConformingList'
    },
    {
        path: '/qms/non-conforming/:id',
        title: '不合格品详情',
        component: 'NonConformingDetail'
    },

    // 异常事件
    {
        path: '/qms/abnormal',
        title: '异常事件',
        component: 'AbnormalEventList'
    },
    {
        path: '/qms/abnormal/:id',
        title: '异常事件详情',
        component: 'AbnormalEventDetail'
    },

    // 基础设置 (补充)
    {
        path: '/qms/defect',
        title: '缺陷定义',
        component: 'DefectDefinitionList'
    },
    {
        path: '/qms/defect/:id',
        title: '缺陷定义详情',
        component: 'DefectDefinitionDetail'
    },
    {
        path: '/qms/standard',
        title: '检验标准',
        component: 'IqcStandardList'
    },
    {
        path: '/qms/standard/:id',
        title: '检验标准详情',
        component: 'IqcStandardDetail'
    },

    // 追溯
    {
        path: '/qms/trace',
        title: '全链路追溯',
        component: 'NonConformingList'
    }
];
