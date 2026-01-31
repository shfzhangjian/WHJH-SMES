/**
 * File: src/features/Planning/CalendarList.jsx
 * Description: 工厂日历与班次管理列表 (启用分页与高度适配版)
 * Update:
 * 1. 恢复外部服务引用 src/services/api/planningService.js
 * 2. 恢复外部组件引用 ./CalendarDetail.jsx
 * 3. 保持 ProTable 纯 CSS 高度自适应补丁
 */
import React, { useState, useRef } from 'react';
import {
    ProTable
} from '@ant-design/pro-components';
import { Button, Space, Tag, message, Modal, theme } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    CalendarOutlined,
    SearchOutlined
} from '@ant-design/icons';

// 引用外部服务和组件
import { PlanningService } from '../../services/api/planningService.js';
import CalendarDetail from './CalendarDetail.jsx';

export default function CalendarList() {
    const { token } = theme.useToken();
    const [modalVisible, setModalVisible] = useState(false);
    const [currentRecord, setCurrentRecord] = useState(null);
    const actionRef = useRef();
    const containerRef = useRef(null);

    const handleEdit = (record) => {
        setCurrentRecord(record);
        setModalVisible(true);
    };

    const handleDelete = (record) => {
        Modal.confirm({
            title: '确认删除',
            content: `确定要删除日历 "${record.name}" 吗？`,
            okType: 'danger',
            onOk: async () => {
                const res = await PlanningService.deleteCalendar(record.id);
                if (res.code === 200) {
                    message.success('删除成功');
                    actionRef.current?.reload();
                }
            }
        });
    };

    const columns = [
        {
            title: '关键词',
            dataIndex: 'keyword',
            hideInTable: true,
            fieldProps: {
                placeholder: '日历名称',
                prefix: <SearchOutlined style={{ color: token.colorTextDescription }} />
            }
        },
        {
            title: '日历名称',
            dataIndex: 'name',
            width: 200,
            render: (text) => <Space><CalendarOutlined />{text}</Space>
        },
        {
            title: '类型',
            dataIndex: 'type',
            width: 90,
            align: 'center',
            render: (text) => <Tag color={text === '标准' ? 'blue' : 'purple'}>{text}</Tag>
        },
        {
            title: '工作日周期',
            dataIndex: 'workday',
            width: 180,
            render: (text) => {
                if (!text) return '-';
                const days = typeof text === 'string' ? text.split(',') : text;
                return Array.isArray(days) ? days.map(d => (
                    <Tag key={d} style={{ margin: '2px' }}>周{d}</Tag>
                )) : '-';
            }
        },
        {
            title: '班次配置',
            dataIndex: 'shifts',
            width: 150,
        },
        {
            title: '状态',
            dataIndex: 'status',
            width: 80,
            align: 'center',
            render: (text) => <Tag color={text === '有效' ? 'success' : 'error'}>{text}</Tag>
        },
        {
            title: '操作',
            valueType: 'option',
            width: 120,
            align: 'center',
            render: (_, record) => (
                <Space>
                    <a onClick={() => handleEdit(record)}><EditOutlined /> 编辑</a>
                    <a style={{ color: token.colorError }} onClick={() => handleDelete(record)}><DeleteOutlined /> 删除</a>
                </Space>
            )
        }
    ];

    return (
        <div
            ref={containerRef}
            style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#f0f2f5', padding: '24px' }}
        >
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
        .ant-table-wrapper, .ant-spin-nested-loading, .ant-spin-container, .ant-table-container, .ant-table {
          height: 100% !important; flex: 1 1 auto !important; display: flex !important;
          flex-direction: column !important; overflow: hidden !important;
        }
        .ant-table-header { flex: 0 0 auto !important; }
        .ant-table-body {
          flex: 1 1 auto !important; max-height: none !important;
          height: 100% !important; overflow-y: auto !important; 
        }
        .ant-pagination { 
          flex: 0 0 auto !important; 
          margin: 16px 0 !important; 
          padding: 0 16px !important;
        }
      `}</style>

            <ProTable
                headerTitle="工厂日历管理"
                actionRef={actionRef}
                rowKey="id"
                columns={columns}
                request={async (params) => {
                    const res = await PlanningService.getCalendars(params);
                    return {
                        data: res.data?.list || [],
                        success: res.code === 200,
                        total: res.data?.total || 0,
                    };
                }}
                search={{ span: 6, labelWidth: 'auto', defaultCollapsed: false }}
                pagination={{
                    defaultPageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    size: 'small'
                }}
                toolbar={{
                    actions: [
                        <Button key="add" type="primary" icon={<PlusOutlined />} onClick={() => { setCurrentRecord(null); setModalVisible(true); }}>
                            新增日历
                        </Button>
                    ]
                }}
                scroll={{ x: 'max-content', y: 100 }}
                cardBordered={false}
            />

            <CalendarDetail
                visible={modalVisible}
                record={currentRecord}
                onClose={() => setModalVisible(false)}
                onSubmit={async (values) => {
                    const res = await PlanningService.saveCalendar({ ...values, id: currentRecord?.id });
                    if (res.code === 200) {
                        message.success('保存成功');
                        setModalVisible(false);
                        actionRef.current?.reload();
                    }
                }}
            />
        </div>
    );
}
