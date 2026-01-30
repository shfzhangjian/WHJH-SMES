/**
 * @file: src/features/System/OrgList.jsx
 * @description: 组织架构管理 (修复展开图标显示逻辑)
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
    UsergroupAddOutlined
} from '@ant-design/icons';
import OrgDetail from './OrgDetail';
import { SystemService } from '../../services/api/system';

// --- 1. 数据转换函数 (核心修复) ---
const transformOrgData = (nodes, parentPath = '') => {
    if (!nodes || !Array.isArray(nodes)) return [];

    return nodes.map(node => {
        const currentPath = parentPath ? `${parentPath} / ${node.name}` : node.name;

        // 先递归处理子节点
        const children = node.children ? transformOrgData(node.children, currentPath) : [];

        return {
            ...node,
            fullPath: currentPath,
            // 【关键修复】
            // 如果 children 为空数组，强制设为 null。
            // Ant Design Table 看到 null 会自动隐藏展开图标 (+)
            children: children.length > 0 ? children : null
        };
    });
};

export default function OrgList() {
    const [modalVisible, setModalVisible] = useState(false);
    const [currentRecord, setCurrentRecord] = useState(null);
    const [parentNode, setParentNode] = useState(null);
    const [expandedRowKeys, setExpandedRowKeys] = useState([]);

    // Ref 锁，防止死循环
    const isInitExpandRef = useRef(false);

    const actionRef = useRef();
    const containerRef = useRef(null);

    // --- 业务辅助函数 ---
    const getIconByType = (type) => {
        switch (type) {
            case '公司': return <BankOutlined style={{ color: '#1890ff' }} />;
            case '中心': return <ClusterOutlined style={{ color: '#722ed1' }} />;
            case '部门': return <TeamOutlined style={{ color: '#13c2c2' }} />;
            case '车间': return <DesktopOutlined style={{ color: '#fa8c16' }} />;
            default: return <UsergroupAddOutlined style={{ color: '#8c8c8c' }} />;
        }
    };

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
                message.success('删除成功');
                actionRef.current?.reload();
            }
        });
    };

    const columns = [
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
            valueEnum: {
                '公司': { text: '公司', status: 'Processing' },
                '部门': { text: '部门', status: 'Default' },
            },
            render: (_, entity) => <Tag>{entity.type}</Tag>
        },
        { title: '负责人', dataIndex: 'leader', width: 120 },
        { title: '电话', dataIndex: 'phone', width: 150, hideInSearch: true },
        {
            title: '操作',
            valueType: 'option',
            width: 220,
            fixed: 'right',
            render: (_, record) => [
                <a key="edit" onClick={() => handleEdit(record)}>编辑</a>,
                <a key="add" onClick={() => handleAdd(record)}>下级</a>,
                <a key="del" style={{ color: '#ff4d4f' }} onClick={() => handleDelete(record)}>删除</a>,
            ],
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
                .ant-pro-table {
                    height: 100% !important;
                    display: flex !important;
                    flex-direction: column !important;
                }
                .ant-pro-table-search {
                    flex: 0 0 auto !important;
                    margin-bottom: 24px !important;
                }
                .ant-pro-table-search + .ant-pro-card {
                    flex: 1 1 auto !important;
                    height: 0 !important;
                    min-height: 0 !important;
                    display: flex !important;
                    flex-direction: column !important;
                    margin-bottom: 0 !important;
                }
                .ant-pro-table-search + .ant-pro-card > .ant-pro-card-body {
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
                .ant-table-header {
                    flex: 0 0 auto !important;
                }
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
                headerTitle="组织架构管理"
                actionRef={actionRef}
                rowKey="id"
                columns={columns}

                request={async (params) => {
                    const res = await SystemService.getOrgTree(params);
                    const rawData = res.data || [];

                    // 1. 加工数据 (自动处理 children: null)
                    const transformedData = transformOrgData(rawData);

                    // 2. 初始化展开状态
                    if (!isInitExpandRef.current && transformedData.length > 0) {
                        setExpandedRowKeys(transformedData.map(item => item.id));
                        isInitExpandRef.current = true;
                    }

                    return { data: transformedData, success: true };
                }}

                expandable={{
                    expandedRowKeys,
                    onExpandedRowsChange: setExpandedRowKeys,
                    // 【双重保险】：只有当 children 存在且长度大于0时，才允许展开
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
            />
        </div>
    );
}
