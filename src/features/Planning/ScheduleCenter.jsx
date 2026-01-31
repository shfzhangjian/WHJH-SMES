/**
 * File: src/features/Planning/ScheduleCenter.jsx
 * Description: APS 排程工作台视图 (纯 CSS 自适应高度版)
 * Fix: 修复导入路径及依赖解析问题
 */
import React, { useRef } from 'react';
// 尝试使用更通用的导入方式或确保环境依赖正确
import { ProTable } from '@ant-design/pro-components';
import { Button, Tag, Space, message, theme } from 'antd';
import { RocketOutlined, InteractionOutlined, FieldTimeOutlined } from '@ant-design/icons';

// 移除 .js 后缀，由构建工具自动解析，确保路径正确
import { PlanningService } from '../../services/api/planningService';

export default function ScheduleCenter() {
    const { token } = theme.useToken();
    const actionRef = useRef();
    const containerRef = useRef(null);

    const handleAutoSchedule = () => {
        message.loading('APS 引擎正在计算排程最优解...', 1.5).then(() => {
            message.success('自动排程计算完成，建议已生成');
            actionRef.current?.reload();
        });
    };

    const columns = [
        {
            title: '工单编号',
            dataIndex: 'id',
            width: 150,
            render: (text) => <b>{text}</b>
        },
        {
            title: '产品物料',
            dataIndex: 'material',
            width: 180
        },
        {
            title: '计划数量',
            dataIndex: 'quantity',
            width: 100,
            align: 'right'
        },
        {
            title: '交付日期',
            dataIndex: 'dueDate',
            width: 120,
            align: 'center',
            valueType: 'date'
        },
        {
            title: '优先级',
            dataIndex: 'priority',
            width: 80,
            align: 'center',
            render: (text) => {
                const color = text === '高' ? 'error' : (text === '中' ? 'warning' : 'default');
                return <Tag color={color}>{text}</Tag>;
            }
        },
        {
            title: '状态',
            dataIndex: 'status',
            width: 100,
            align: 'center',
            render: (text) => <Tag color={text === '已排产' ? 'success' : 'processing'}>{text}</Tag>
        },
        {
            title: '操作',
            valueType: 'option',
            width: 120,
            fixed: 'right',
            align: 'center',
            render: (_, record) => (
                <Space>
                    <a onClick={() => message.info('手动调整排程')}>调整</a>
                    <a onClick={() => message.success('下发生产')}>发布</a>
                </Space>
            )
        }
    ];

    return (
        <div
            ref={containerRef}
            style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                background: '#f0f2f5',
                padding: '24px'
            }}
        >
            {/* 核心 CSS 适配补丁 - 严格对标 UserList.jsx */}
            <style>{`
                .ant-pro-table { 
                    height: 100% !important; 
                    display: flex !important; 
                    flex-direction: column !important; 
                }
                .ant-pro-table-search { 
                    flex: 0 0 auto !important; 
                    margin-bottom: 24px !important; 
                }
                .ant-pro-card {
                    flex: 1 1 auto !important; 
                    height: 0 !important; 
                    min-height: 0 !important;
                    display: flex !important; 
                    flex-direction: column !important; 
                    margin-bottom: 0 !important;
                }
                .ant-pro-card-body {
                    flex: 1 1 auto !important; 
                    display: flex !important; 
                    flex-direction: column !important;
                    height: 100% !important; 
                    padding-bottom: 0 !important;
                }
                .ant-table-wrapper, 
                .ant-spin-nested-loading, 
                .ant-spin-container, 
                .ant-table-container, 
                .ant-table {
                    height: 100% !important; 
                    flex: 1 1 auto !important; 
                    display: flex !important;
                    flex-direction: column !important; 
                    overflow: hidden !important;
                }
                .ant-table-header { flex: 0 0 auto !important; }
                .ant-table-body {
                    flex: 1 1 auto !important; 
                    max-height: none !important;
                    height: 100% !important; 
                    overflow-y: auto !important; 
                }
                .ant-pagination { 
                    flex: 0 0 auto !important; 
                    margin: 16px 0 !important; 
                }
            `}</style>

            <ProTable
                headerTitle={<span><InteractionOutlined /> 待排产任务工作台</span>}
                actionRef={actionRef}
                rowKey="id"
                columns={columns}
                request={async () => {
                    try {
                        const res = await PlanningService.getSchedulingTasks();
                        return {
                            data: res.data?.list || [],
                            success: res.code === 200,
                            total: res.data?.total || 0,
                        };
                    } catch (error) {
                        return { data: [], success: false };
                    }
                }}
                search={false}
                pagination={false}
                toolbar={{
                    actions: [
                        <Button key="manual" icon={<FieldTimeOutlined />}>手动甘特图排程</Button>,
                        <Button key="auto" type="primary" icon={<RocketOutlined />} onClick={handleAutoSchedule}>
                            APS 智能排程
                        </Button>
                    ]
                }}
                scroll={{
                    x: 'max-content',
                    y: 100
                }}
                cardBordered={false}
            />
        </div>
    );
}
