/**
 * File: src/features/System/MenuList.jsx
 * Description: 菜单管理列表页 (纯 CSS 自适应高度版)
 * Update:
 * - [UI] 操作按钮增加图标 (EditOutlined, PlusOutlined, DeleteOutlined)
 * - 列表状态列适配 "有效/禁用"
 */
import React, { useState, useRef } from 'react';
import { ProTable } from '@ant-design/pro-components';
import { Button, message, Modal, Tag, theme, Space, Tooltip, Divider } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    AppstoreOutlined,
    FolderOpenOutlined,
    FileTextOutlined,
    SearchOutlined,
    ArrowUpOutlined,
    ArrowDownOutlined
} from '@ant-design/icons';
// 修复：添加 .jsx 后缀
import MenuDetail from './MenuDetail.jsx';
// 修复：添加 .js 后缀
import { MenuService } from '../../services/api/menuService.js';

export default function MenuList() {
    const { token } = theme.useToken();
    const [modalVisible, setModalVisible] = useState(false);
    const [currentRecord, setCurrentRecord] = useState(null);
    const [parentNode, setParentNode] = useState(null);

    const actionRef = useRef();
    const containerRef = useRef(null);

    // --- 动作 ---
    const handleAdd = (parent = null) => {
        setCurrentRecord(null);
        setParentNode(parent);
        setModalVisible(true);
    };

    const handleEdit = (record) => {
        setCurrentRecord(record);
        setParentNode(null);
        setModalVisible(true);
    };

    const handleDelete = (record) => {
        Modal.confirm({
            title: '确认删除',
            content: `确定要删除菜单 "${record.title}" 及其子菜单吗？`,
            okType: 'danger',
            onOk: async () => {
                const res = await MenuService.deleteMenu(record.key);
                if (res.code === 200) {
                    message.success('删除成功');
                    actionRef.current?.reload();
                }
            }
        });
    };

    const handleSubmit = async (values) => {
        const submitData = {
            id: currentRecord?.key,
            parentKey: parentNode?.key,
            ...values
        };
        const res = await MenuService.saveMenu(submitData);
        if (res.code === 200) {
            message.success('保存成功');
            setModalVisible(false);
            actionRef.current?.reload();
        }
    };

    const handleMove = (record, direction, e) => {
        e.stopPropagation();
        message.loading('正在更新排序...');
        setTimeout(() => {
            message.success(`"${record.title}" 已${direction === 'up' ? '上移' : '下移'}`);
            actionRef.current?.reload();
        }, 300);
    };

    const columns = [
        {
            title: '关键词',
            dataIndex: 'keyword',
            hideInTable: true,
            fieldProps: {
                placeholder: '输入菜单名称查询',
                prefix: <SearchOutlined style={{ color: token.colorTextDescription }} />
            }
        },
        {
            title: '菜单名称',
            dataIndex: 'title',
            width: 250,
            render: (text, record) => (
                <span style={{ fontWeight: record.type === 'MODULE' ? '600' : '400', color: record.type === 'MODULE' ? '#333' : 'inherit' }}>
                    {text}
                </span>
            )
        },
        {
            title: '图标',
            dataIndex: 'icon',
            width: 60,
            align: 'center',
            search: false,
            render: (text) => {
                if (!text) return <span style={{color:'#ccc'}}>-</span>;
                let iconClass = text;
                if (text.startsWith('ri-')) iconClass = `i-${text}`;
                return <i className={`${iconClass} text-lg text-gray-600 inline-block`} />;
            }
        },
        {
            title: '类型',
            dataIndex: 'type',
            width: 90,
            align: 'center',
            search: false,
            valueEnum: {
                MODULE: { text: '模块', status: 'Processing' },
                GROUP: { text: '分组', status: 'Warning' },
                MENU: { text: '菜单', status: 'Success' }
            },
            render: (_, record) => {
                let color = 'default';
                let icon = null;
                let text = '未知';

                if (record.type === 'MODULE') { color = 'blue'; icon = <AppstoreOutlined />; text = '模块'; }
                else if (record.type === 'GROUP') { color = 'orange'; icon = <FolderOpenOutlined />; text = '分组'; }
                else if (record.type === 'MENU') { color = 'cyan'; icon = <FileTextOutlined />; text = '菜单'; }

                return <Tag color={color} icon={icon} style={{marginRight:0}}>{text}</Tag>;
            }
        },
        {
            title: '路由 / 标识',
            dataIndex: 'key',
            width: 180,
            search: false,
            render: (text) => <span style={{ fontFamily: 'monospace', color: '#888', fontSize: '12px' }}>{text}</span>
        },
        {
            title: '排序',
            dataIndex: 'sort',
            width: 100,
            align: 'center',
            search: false,
            render: (_, record) => (
                <Space size={2}>
                    <Tooltip title="上移">
                        <Button
                            type="text"
                            size="small"
                            icon={<ArrowUpOutlined />}
                            onClick={(e) => handleMove(record, 'up', e)}
                            style={{ color: '#8c8c8c' }}
                            className="hover:text-blue-500"
                        />
                    </Tooltip>
                    <Tooltip title="下移">
                        <Button
                            type="text"
                            size="small"
                            icon={<ArrowDownOutlined />}
                            onClick={(e) => handleMove(record, 'down', e)}
                            style={{ color: '#8c8c8c' }}
                            className="hover:text-blue-500"
                        />
                    </Tooltip>
                </Space>
            )
        },
        // 新增：状态显示列 (兼容新旧数据)
        {
            title: '状态',
            dataIndex: 'status',
            width: 80,
            align: 'center',
            search: false,
            render: (text) => {
                // 兼容 '启用'/'有效' 为绿色，其他为灰色
                const isValid = text === '启用' || text === '有效' || text === true;
                return <Tag color={isValid ? 'success' : 'error'}>{isValid ? '有效' : '禁用'}</Tag>;
            }
        },
        {
            title: '操作',
            valueType: 'option',
            width: 220, // 稍微加宽以容纳图标+文字
            fixed: 'right',
            align: 'center',
            render: (_, record) => (
                <Space split={<Divider type="vertical" />}>
                    <a onClick={() => handleEdit(record)}>
                        <Space size={4}><EditOutlined /> 编辑</Space>
                    </a>

                    {(record.type === 'MODULE' || record.type === 'GROUP') && (
                        <a onClick={() => handleAdd(record)}>
                            <Space size={4}><PlusOutlined /> 下级</Space>
                        </a>
                    )}

                    <a style={{ color: token.colorError }} onClick={() => handleDelete(record)}>
                        <Space size={4}><DeleteOutlined /> 删除</Space>
                    </a>
                </Space>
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
                .ant-table-body {
                    flex: 1 1 auto !important; max-height: none !important;
                    height: 100% !important; overflow-y: auto !important;
                }
                .ant-table-tbody > tr:last-child > td { border-bottom: none; }
            `}</style>

            <ProTable
                headerTitle="菜单管理"
                actionRef={actionRef}
                rowKey="key"
                columns={columns}
                request={async (params) => {
                    const res = await MenuService.getMenus(params);
                    return {
                        data: res.data.list,
                        success: res.code === 200,
                        total: res.data.total,
                    };
                }}
                search={{
                    labelWidth: 'auto',
                    defaultCollapsed: false,
                    span: 6,
                }}
                pagination={false}
                dateFormatter="string"
                toolbar={{
                    actions: [
                        <Button key="primary" type="primary" icon={<PlusOutlined />} onClick={() => handleAdd()}>
                            新增模块
                        </Button>,
                    ],
                }}
                scroll={{ x: 'max-content', y: 100 }}
                cardBordered={false}
                expandable={{ defaultExpandAllRows: true }}
            />

            <MenuDetail
                visible={modalVisible}
                record={currentRecord}
                parentNode={parentNode}
                onClose={() => setModalVisible(false)}
                onSubmit={handleSubmit}
            />
        </div>
    );
}
