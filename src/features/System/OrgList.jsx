/**
 * @file: src/features/System/OrgList.jsx
 * @description: 组织架构管理
 * Update:
 * - 移除本地 transformOrgData，逻辑移至 OrgService
 * - 操作列按钮居中
 * - 增加排序列和图标
 */
import React, { useState, useRef } from 'react';
import { ProTable } from '@ant-design/pro-components';
import { Button, Space, Tag, message, Modal } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    BankOutlined,
    ClusterOutlined,
    TeamOutlined,
    DesktopOutlined,
    UsergroupAddOutlined,
    ArrowUpOutlined,
    ArrowDownOutlined,
    SearchOutlined
} from '@ant-design/icons';
import OrgDetail from './OrgDetail.jsx';
import { OrgService } from '../../services/api/orgService.js';

export default function OrgList() {
    const [modalVisible, setModalVisible] = useState(false);
    const [currentRecord, setCurrentRecord] = useState(null);
    const [parentNode, setParentNode] = useState(null);
    const [expandedRowKeys, setExpandedRowKeys] = useState([]);

    const isInitExpandRef = useRef(false);
    const actionRef = useRef();
    const containerRef = useRef(null);

    // --- 图标映射 ---
    const getIconByType = (type) => {
        switch (type) {
            case '公司': return <BankOutlined style={{ color: '#1890ff' }} />;
            case '中心': return <ClusterOutlined style={{ color: '#722ed1' }} />;
            case '部门': return <TeamOutlined style={{ color: '#13c2c2' }} />;
            case '车间': return <DesktopOutlined style={{ color: '#fa8c16' }} />;
            default: return <UsergroupAddOutlined style={{ color: '#8c8c8c' }} />;
        }
    };

    // --- 业务操作 ---
    const handleEdit = (record) => {
        setCurrentRecord(record);
        setParentNode(null);
        setModalVisible(true);
    };

    const handleAdd = (record) => {
        setCurrentRecord(null);
        setParentNode(record);
        setModalVisible(true);
    };

    const handleDelete = (record) => {
        Modal.confirm({
            title: '确认删除',
            content: `确定要删除组织 "${record.name}" 及其子节点吗？`,
            okType: 'danger',
            onOk: async () => {
                const res = await OrgService.deleteOrg(record.id);
                if (res.code === 200) {
                    message.success('删除成功');
                    actionRef.current?.reload();
                }
            }
        });
    };

    const handleMove = (record, direction, e) => {
        e.stopPropagation();
        message.loading('正在移动...');
        setTimeout(() => {
            message.success(`"${record.name}" 已${direction === 'up' ? '上移' : '下移'}`);
            actionRef.current?.reload();
        }, 300);
    };

    const columns = [
        {
            title: '关键词',
            dataIndex: 'keyword',
            hideInTable: true,
            fieldProps: {
                placeholder: '组织名称/编码',
                prefix: <SearchOutlined style={{ color: 'rgba(0,0,0,0.25)' }} />
            }
        },
        {
            title: '组织名称',
            dataIndex: 'name',
            width: 300,
            fixed: 'left',
            render: (_, entity) => (
                <Space>
                    {getIconByType(entity.type)}
                    <span style={{ fontWeight: 500 }}>{entity.name}</span>
                </Space>
            ),
        },
        {
            title: '类型',
            dataIndex: 'type',
            width: 120,
            valueType: 'select',
            render: (_, entity) => <Tag>{entity.type}</Tag>
        },
        { title: '负责人', dataIndex: 'leader', width: 120, search: false },
        { title: '电话', dataIndex: 'phone', width: 150, search: false },
        {
            title: '排序',
            dataIndex: 'sort',
            width: 100,
            align: 'center',
            search: false,
            render: (_, record) => (
                <Space size={2}>
                    <Button
                        type="text"
                        size="small"
                        icon={<ArrowUpOutlined />}
                        onClick={(e) => handleMove(record, 'up', e)}
                        style={{ color: '#8c8c8c' }}
                    />
                    <Button
                        type="text"
                        size="small"
                        icon={<ArrowDownOutlined />}
                        onClick={(e) => handleMove(record, 'down', e)}
                        style={{ color: '#8c8c8c' }}
                    />
                </Space>
            )
        },
        {
            title: '操作',
            valueType: 'option',
            width: 220,
            fixed: 'right',
            align: 'center',
            render: (_, record) => (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', width: '100%' }}>
                    <a onClick={() => handleEdit(record)}>
                        <Space size={4}><EditOutlined />编辑</Space>
                    </a>
                    <a onClick={() => handleAdd(record)}>
                        <Space size={4}><PlusOutlined />下级</Space>
                    </a>
                    <a style={{ color: '#ff4d4f' }} onClick={() => handleDelete(record)}>
                        <Space size={4}><DeleteOutlined />删除</Space>
                    </a>
                </div>
            ),
        },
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
                padding: '24px',
            }}
        >
            <style>{`
                .ant-pro-table { height: 100% !important; display: flex !important; flex-direction: column !important; }
                .ant-pro-table-search { flex: 0 0 auto !important; margin-bottom: 24px !important; }
                .ant-pro-table-search + .ant-pro-card {
                    flex: 1 1 auto !important; height: 0 !important; min-height: 0 !important;
                    display: flex !important; flex-direction: column !important; margin-bottom: 0 !important;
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
                .ant-table-body { flex: 1 1 auto !important; max-height: none !important; height: 100% !important; overflow-y: auto !important; }
                .ant-pagination { flex: 0 0 auto !important; margin: 16px 0 !important; }
            `}</style>

            <ProTable
                headerTitle="组织架构管理"
                actionRef={actionRef}
                rowKey="id"
                columns={columns}
                request={async (params) => {
                    const res = await OrgService.getOrgTree(params);
                    const data = res.data || [];

                    // 初始化展开状态
                    if (!isInitExpandRef.current && data.length > 0) {
                        setExpandedRowKeys(data.map(item => item.id));
                        isInitExpandRef.current = true;
                    }

                    return { data, success: true };
                }}
                expandable={{
                    expandedRowKeys,
                    onExpandedRowsChange: setExpandedRowKeys,
                    rowExpandable: (record) => record.children && record.children.length > 0
                }}
                search={{ labelWidth: 'auto' }}
                scroll={{ x: 'max-content', y: 100 }}
                pagination={false}
                toolbar={{
                    actions: [
                        <Button key="add" type="primary" icon={<PlusOutlined />} onClick={() => handleAdd(null)}>
                            新增根组织
                        </Button>
                    ]
                }}
            />

            <OrgDetail
                visible={modalVisible}
                record={currentRecord}
                parentNode={parentNode}
                onClose={() => setModalVisible(false)}
                onSubmit={async (values) => {
                    const res = await OrgService.saveOrg(values);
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
