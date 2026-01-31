/**
 * @file: src/features/TaskCenter/TaskCenter.jsx
 * @version: v3.5.0 (Instant Query)
 * @description: 任务中心 - 胶囊按钮点击即刻触发请求，无需等待查询按钮。
 * 修改点：
 * 1. 增加 formRef 引用 ProTable 内部表单。
 * 2. 在 search 配置中增加 onValuesChange 逻辑，监测到状态变化时自动执行 submit。
 * 3. 严格遵循 UserList 布局规范，修复高度与滚动条问题。
 */

import React, { useState, useContext, useEffect, Suspense, lazy, useRef } from 'react';
import {
    ProTable
} from '@ant-design/pro-components';
import {
    Tag,
    Space,
    theme,
    message,
    Spin,
    Typography
} from 'antd';
import {
    SearchOutlined,
    ClockCircleOutlined,
    LoadingOutlined,
    ContainerOutlined
} from '@ant-design/icons';

// 引用 Context
import { SimulationContext } from '../../context/SimulationContext';

const { Text } = Typography;

// --- 1. 模拟后端服务 ---
const TaskService = {
    queryTasks: async (params) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const { keyword, status } = params;

                let dataSource = [
                    { id: 'T20260131001', title: '成品检测结果异常 A-202 批次', tag: '质量', type: 'red', priority: '紧急', status: '待办', time: '2026-01-31 08:30' },
                    { id: 'T20260131002', title: '压铸车间 #3 机台模具更换申请', tag: '生产', type: 'blue', priority: '高', status: '进行中', time: '2026-01-31 08:45' },
                    { id: 'T20260131003', title: '熔炼炉年度安全巡检任务', tag: '设备', type: 'orange', priority: '中', status: '待办', time: '2026-01-31 09:00' },
                    { id: 'T20260131004', title: '周度生产进度复核 - CNC工段', tag: '计划', type: 'blue', priority: '低', status: '已完成', time: '2026-01-30 16:20' },
                    { id: 'T20260131005', title: '物料库存预警：铝合金锭余额不足', tag: '仓储', type: 'red', priority: '紧急', status: '待办', time: '2026-01-31 10:15' },
                    { id: 'T20260131006', title: '模具寿命预警：#128 型号即将超期', tag: '设备', type: 'orange', priority: '高', status: '待办', time: '2026-01-31 11:20' },
                    { id: 'T20260131007', title: '年度体系外审自查计划', tag: '质量', type: 'blue', priority: '中', status: '已完成', time: '2026-01-30 09:00' },
                    { id: 'T20260131008', title: '车间 5S 环境改善验收任务', tag: '生产', type: 'blue', priority: '低', status: '待办', time: '2026-01-31 13:45' },
                ];

                if (keyword) {
                    const kw = keyword.toLowerCase();
                    dataSource = dataSource.filter(i =>
                        i.id.toLowerCase().includes(kw) ||
                        i.title.toLowerCase().includes(kw)
                    );
                }

                if (status && status !== '全部') {
                    dataSource = dataSource.filter(i => i.status === status);
                }

                resolve({
                    code: 200,
                    data: {
                        list: dataSource,
                        total: dataSource.length
                    },
                    success: true
                });
            }, 300);
        });
    }
};

// --- 2. 业务组件懒加载 ---
const AbnormalEventDetail = lazy(() => import('../QMES/AbnormalEventDetail'));
const NonConformingDetail = lazy(() => import('../QMES/NonConformingDetail'));
const ProcessRouteDetail = lazy(() => import('../Production/ProcessRouteDetail'));

const TASK_COMPONENT_MAP = {
    '质量': 'ABNORMAL',
    '生产': 'NCR',
    '计划': 'ROUTE',
    '设备': 'ABNORMAL',
};

const TaskCenter = () => {
    const { token } = theme.useToken();
    const actionRef = useRef();
    // --- 核心：创建 formRef 引用表单实例 ---
    const formRef = useRef();

    const { openTodoDetail } = useContext(SimulationContext);

    const [activeModal, setActiveModal] = useState(null);
    const [currentDetailRecord, setCurrentDetailRecord] = useState(null);

    const handleAction = (task) => {
        const modalType = TASK_COMPONENT_MAP[task.tag];
        if (modalType) {
            setCurrentDetailRecord(task.record || task);
            setActiveModal(modalType);
        } else {
            if (openTodoDetail) openTodoDetail(task);
            else message.info(`查看详情: ${task.id}`);
        }
    };

    const columns = [
        {
            title: '关键词',
            dataIndex: 'keyword',
            hideInTable: true,
            fieldProps: {
                placeholder: '输入编号或摘要搜索',
                prefix: <SearchOutlined style={{ color: 'rgba(0,0,0,0.25)' }} />
            }
        },
        {
            title: '任务状态',
            dataIndex: 'status',
            valueType: 'radioButton',
            initialValue: '全部',
            valueEnum: {
                '全部': { text: '全部' },
                '待办': { text: '待处理' },
                '进行中': { text: '进行中' },
                '已完成': { text: '已完成' },
            },
            fieldProps: { buttonStyle: 'solid' },
            width: 100,
            align: 'center',
            render: (text, record) => {
                const statusMap = { '待办': 'warning', '进行中': 'processing', '已完成': 'success' };
                return <Tag color={statusMap[record.status]} bordered={false}>{record.status}</Tag>;
            }
        },
        {
            title: '任务编号',
            dataIndex: 'id',
            key: 'id',
            width: 140,
            search: false,
            render: (text) => <code style={{ color: token.colorPrimary, fontWeight: 'bold' }}>{text}</code>
        },
        {
            title: '摘要内容',
            dataIndex: 'title',
            key: 'title',
            search: false,
            render: (_, record) => (
                <Space>
                    <Tag color={record.type === 'red' ? 'error' : record.type === 'orange' ? 'warning' : 'processing'}>{record.tag}</Tag>
                    <Text strong title={record.title} style={{ maxWidth: 450 }} ellipsis>{record.title}</Text>
                </Space>
            )
        },
        {
            title: '优先级',
            dataIndex: 'priority',
            width: 100,
            align: 'center',
            search: false,
            render: (text) => (
                <Text style={{
                    color: ['紧急', '高'].includes(text) ? token.colorError : token.colorTextSecondary,
                    fontWeight: ['紧急', '高'].includes(text) ? 'bold' : 'normal'
                }}>
                    {text}
                </Text>
            )
        },
        {
            title: '发起时间',
            dataIndex: 'time',
            width: 160,
            search: false,
            render: (text) => <Space style={{ color: token.colorTextDescription, fontSize: '12px' }}><ClockCircleOutlined />{text}</Space>
        },
        {
            title: '操作',
            valueType: 'option',
            width: 80,
            fixed: 'right',
            align: 'center',
            render: (_, record) => (
                <a onClick={() => handleAction(record)} style={{ fontWeight: 600 }}>
                    {record.status === '待办' ? '办理' : '查看'}
                </a>
            )
        }
    ];

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#f0f2f5', padding: '24px' }}>
            <style>{`
                .ant-pro-table { height: 100% !important; display: flex !important; flex-direction: column !important; }
                .ant-pro-table-search { flex: 0 0 auto !important; margin-bottom: 24px !important; }
                .ant-pro-table-search + .ant-pro-card {
                    flex: 1 1 auto !important; height: 0 !important; min-height: 0 !important;
                    display: flex !important; flex-direction: column !important;
                }
                .ant-pro-table-search + .ant-pro-card > .ant-pro-card-body {
                    flex: 1 1 auto !important; display: flex !important; flex-direction: column !important;
                    height: 100% !important; padding-bottom: 0 !important;
                }
                .ant-pro-table-list-toolbar { display: none !important; }
                .ant-table-wrapper, .ant-spin-nested-loading, .ant-spin-container, .ant-table-container, .ant-table {
                    height: 100% !important; flex: 1 1 auto !important; display: flex !important;
                    flex-direction: column !important; overflow: hidden !important;
                }
                .ant-table-header { flex: 0 0 auto !important; }
                .ant-table-body {
                    flex: 1 1 auto !important; max-height: none !important; height: 100% !important;
                    overflow-y: auto !important; 
                }
                .ant-pagination { flex: 0 0 auto !important; margin: 16px 0 !important; }
            `}</style>

            <ProTable
                headerTitle={<span><ContainerOutlined /> 协同任务列表</span>}
                actionRef={actionRef}
                formRef={formRef} // 绑定 formRef
                rowKey="id"
                columns={columns}
                request={async (params) => {
                    const res = await TaskService.queryTasks(params);
                    return {
                        data: res.data.list,
                        success: res.success,
                        total: res.data.total
                    };
                }}
                search={{
                    labelWidth: 'auto',
                    defaultCollapsed: false,
                    span: 8,
                    layout: 'horizontal',
                    // --- 核心：数值变化时立即提交表单 ---
                    onValuesChange: (changedValues) => {
                        // 如果变化的字段是 status (状态胶囊)，立即提交
                        if ('status' in changedValues) {
                            formRef.current?.submit();
                        }
                    }
                }}
                pagination={{ defaultPageSize: 10, size: 'small', showSizeChanger: true }}
                toolBarRender={false}
                scroll={{ x: 'max-content', y: 100 }}
                cardBordered={false}
            />

            <Suspense fallback={
                <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 2000 }}>
                    <Spin indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />} tip="正在加载业务模块..." />
                </div>
            }>
                {activeModal === 'ABNORMAL' && <AbnormalEventDetail visible={true} record={currentDetailRecord} isEditing={true} onClose={() => setActiveModal(null)} />}
                {activeModal === 'NCR' && <NonConformingDetail visible={true} record={currentDetailRecord} isEditing={true} onClose={() => setActiveModal(null)} />}
                {activeModal === 'ROUTE' && <ProcessRouteDetail visible={true} record={currentDetailRecord} isEditing={true} onClose={() => setActiveModal(null)} />}
            </Suspense>
        </div>
    );
};

export default TaskCenter;
