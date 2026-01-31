/**
 * File: src/features/System/RoleList.jsx
 * Description: 角色管理列表页 (纯 CSS 自适应高度版 - 严格对标 UserList)
 * 修改点：
 * 1. 修复 RoleDetail 调用参数 (visible/record/onClose/onSubmit)。
 * 2. 保持 CSS Hack 高度自适应。
 * 3. 修复 import 路径后缀缺失问题 (.jsx / .js)。
 */
import React, { useState, useRef } from 'react';
// 尝试保留 ProComponents引用，如果环境仍不支持，可能需要检查 npm install
import { ProTable } from '@ant-design/pro-components';
import { Button, message, Modal, Tag, theme } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    SafetyCertificateOutlined
} from '@ant-design/icons';
// 补全文件后缀 .jsx
import RoleDetail from './RoleDetail.jsx';
// 补全文件后缀 .js
import { RoleService } from '../../services/api/roleService.js';
// 补全文件后缀 .jsx
import MenuPicker from '../../components/Common/MenuPicker.jsx';

export default function RoleList() {
    const { token } = theme.useToken();
    const [modalVisible, setModalVisible] = useState(false);
    const [currentRecord, setCurrentRecord] = useState(null);

    // 菜单权限分配相关
    const [menuPickerVisible, setMenuPickerVisible] = useState(false);
    const [currentRoleIdForMenu, setCurrentRoleIdForMenu] = useState(null);

    const actionRef = useRef();
    const containerRef = useRef(null);

    // --- 动作 ---
    const handleAdd = () => {
        setCurrentRecord(null);
        setModalVisible(true);
    };

    const handleEdit = (record) => {
        setCurrentRecord(record);
        setModalVisible(true);
    };

    const handleDelete = (record) => {
        if (record.code === 'SUPER_ADMIN') {
            message.warning('超级管理员不可删除');
            return;
        }
        Modal.confirm({
            title: '确认删除',
            content: `确定要删除角色 "${record.name}" 吗？`,
            okType: 'danger',
            onOk: async () => {
                const res = await RoleService.deleteRole(record.id);
                if (res.code === 200) {
                    message.success('删除成功');
                    actionRef.current?.reload();
                }
            }
        });
    };

    const handleSubmit = async (values) => {
        // 合并 ID，因为 SmartForm 返回的 values 不包含 record 中的 id
        const submitData = {
            id: currentRecord?.id,
            ...values
        };
        const res = await RoleService.saveRole(submitData);
        if (res.code === 200) {
            message.success('保存成功');
            setModalVisible(false);
            actionRef.current?.reload();
        }
    };

    // 权限分配逻辑
    const handleAssignMenu = (record) => {
        setCurrentRoleIdForMenu(record.id);
        setMenuPickerVisible(true);
    };

    const handleMenuPickerOk = async (selectedKeys) => {
        message.loading({ content: '保存权限中...', key: 'auth' });
        setTimeout(() => {
            message.success({ content: '权限分配成功', key: 'auth' });
            setMenuPickerVisible(false);
        }, 800);
    };

    const columns = [
        {
            title: '关键词',
            dataIndex: 'keyword',
            hideInTable: true,
            fieldProps: {
                placeholder: '角色名称/编码',
                prefix: <SafetyCertificateOutlined style={{ color: token.colorTextDescription }} />
            }
        },
        {
            title: '角色分类',
            dataIndex: 'category',
            hideInTable: true,
            valueType: 'select',
            valueEnum: {
                '系统管理': { text: '系统管理' },
                '生产管理': { text: '生产管理' },
                '质量管理': { text: '质量管理' },
                '仓储物流': { text: '仓储物流' },
            }
        },
        {
            title: '角色编码',
            dataIndex: 'code',
            width: 150,
            search: false,
            render: (dom) => <b>{dom}</b>,
        },
        {
            title: '角色名称',
            dataIndex: 'name',
            width: 150,
            search: false,
        },
        {
            title: '角色分类',
            dataIndex: 'category',
            width: 120,
            search: false,
            render: (text) => <Tag color="blue">{text}</Tag>
        },
        {
            title: '关联用户数',
            dataIndex: 'count',
            width: 100,
            align: 'center',
            search: false,
            render: (dom) => <Tag>{dom} 人</Tag>,
        },
        {
            title: '描述',
            dataIndex: 'desc',
            width: 250,
            search: false,
            ellipsis: true,
        },
        {
            title: '状态',
            dataIndex: 'status',
            width: 100,
            valueType: 'select',
            align: 'center',
            search: false,
            valueEnum: {
                '启用': { text: '启用', status: 'Success' },
                '禁用': { text: '禁用', status: 'Error' },
            },
        },
        {
            title: '操作',
            valueType: 'option',
            width: 220,
            fixed: 'right',
            render: (_, record) => [
                <a key="edit" onClick={() => handleEdit(record)}>
                    <EditOutlined /> 编辑
                </a>,
                <a key="auth" onClick={() => handleAssignMenu(record)}>
                    <SafetyCertificateOutlined /> 权限
                </a>,
                record.code !== 'SUPER_ADMIN' && (
                    <a key="delete" style={{ color: token.colorError }} onClick={() => handleDelete(record)}>
                        <DeleteOutlined /> 删除
                    </a>
                ),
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
            {/* 核心 CSS 适配补丁 */}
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
                .ant-pagination { flex: 0 0 auto !important; margin: 16px 0 !important; }
            `}</style>

            <ProTable
                headerTitle="人员权限配置"
                actionRef={actionRef}
                rowKey="id"
                columns={columns}
                request={async (params) => {
                    const res = await RoleService.getRoles(params);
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
                pagination={{
                    defaultPageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                }}
                dateFormatter="string"
                toolbar={{
                    actions: [
                        <Button key="primary" type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                            新增角色
                        </Button>,
                    ],
                }}
                scroll={{
                    x: 'max-content',
                    y: 100 // 配合 CSS Hack 使用
                }}
                cardBordered={false}
            />

            {/* 修正点：Props 命名严格对标 UserList.jsx */}
            <RoleDetail
                visible={modalVisible}       // 之前是 open
                record={currentRecord}       // 之前是 initialValues
                onClose={() => setModalVisible(false)} // 之前是 onOpenChange
                onSubmit={handleSubmit}      // 之前是 onFinish
            />

            {menuPickerVisible && (
                <MenuPicker
                    visible={menuPickerVisible}
                    onCancel={() => setMenuPickerVisible(false)}
                    onOk={handleMenuPickerOk}
                />
            )}
        </div>
    );
}
