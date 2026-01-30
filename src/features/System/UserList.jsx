/**
 * File: src/features/System/UserList.jsx
 * Description: 用户管理列表页 (纯 CSS 自适应高度版)
 * 修改点：
 * 1. 移除 JS 高度计算 (calcHeight)。
 * 2. 使用 CSS Flex 强制撑满剩余空间。
 * 3. 使用 scroll.y=100 骗取 Antd 渲染固定表头 DOM，再用 CSS max-height: none 覆盖。
 */
import React, { useState, useRef } from 'react';
import { ProTable } from '@ant-design/pro-components';
import { Button, message, Modal, Tag, Space } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    UserOutlined
} from '@ant-design/icons';
import UserDetail from './UserDetail.jsx';
import DeptPicker from '../../components/Common/DeptPicker.jsx';
import { UserService } from '../../services/api/userService.js';

export default function UserList() {
    const [modalVisible, setModalVisible] = useState(false);
    const [currentRecord, setCurrentRecord] = useState(null);

    const actionRef = useRef();
    // containerRef 仅用于定位最外层，不再用于计算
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
        Modal.confirm({
            title: '确认删除',
            content: `确定要删除用户 "${record.name}" 吗？`,
            okType: 'danger',
            onOk: async () => {
                const res = await UserService.deleteUser(record.id);
                if (res.code === 200) {
                    message.success('删除成功');
                    actionRef.current?.reload();
                }
            }
        });
    };

    const handleSubmit = async (values) => {
        const res = await UserService.saveUser(values);
        if (res.code === 200) {
            message.success('保存成功');
            setModalVisible(false);
            actionRef.current?.reload();
        }
    };

    const columns = [
        {
            title: '关键词',
            dataIndex: 'keyword',
            hideInTable: true,
            fieldProps: {
                placeholder: '姓名/账号/手机号',
                prefix: <UserOutlined style={{ color: 'rgba(0,0,0,.25)' }} />
            }
        },
        {
            title: '工号/ID',
            dataIndex: 'id',
            width: 100,
            search: false,
            copyable: true
        },
        {
            title: '账号',
            dataIndex: 'username',
            width: 120,
            search: false,
        },
        {
            title: '姓名',
            dataIndex: 'name',
            width: 120,
            search: false,
        },
        {
            title: '部门',
            dataIndex: 'department',
            width: 150,
            renderFormItem: () => <DeptPicker placeholder="选择部门" />,
            render: (text) => <Tag color="blue">{text}</Tag>
        },
        {
            title: '角色',
            dataIndex: 'role',
            width: 120,
            search: false,
            valueEnum: {
                ADMIN: { text: '管理员', status: 'Error' },
                MANAGER: { text: '经理', status: 'Success' },
                ENGINEER: { text: '工程师', status: 'Processing' },
                QC: { text: '质检员', status: 'Warning' },
                OPERATOR: { text: '操作员', status: 'Default' },
            },
        },
        {
            title: '手机号',
            dataIndex: 'phone',
            width: 150,
            search: false,
        },
        {
            title: '状态',
            dataIndex: 'status',
            width: 100,
            valueType: 'select',
            valueEnum: {
                '启用': { text: '启用', status: 'Success' },
                '停用': { text: '停用', status: 'Error' },
            },
        },
        {
            title: '操作',
            valueType: 'option',
            width: 180,
            fixed: 'right',
            render: (_, record) => [
                <a key="edit" onClick={() => handleEdit(record)}>
                    <EditOutlined /> 编辑
                </a>,
                <a key="delete" style={{ color: '#ff4d4f' }} onClick={() => handleDelete(record)}>
                    <DeleteOutlined /> 删除
                </a>,
            ],
        },
    ];

    return (
        <div
            ref={containerRef}
            style={{
                height: '100%',        // 1. 占满父容器
                display: 'flex',       // 2. 开启 Flex
                flexDirection: 'column',
                overflow: 'hidden',    // 3. 严禁溢出
                background: '#f0f2f5',
                padding: '24px',
            }}
        >
            {/* =============== 核心 CSS 适配补丁 =============== */}
            <style>{`
                /* 1. 根容器 Flex 化 */
                .ant-pro-table {
                    height: 100% !important;
                    display: flex !important;
                    flex-direction: column !important;
                }
                
                /* 2. 搜索表单卡片：固定高度 (随内容) */
                .ant-pro-table-search {
                    flex: 0 0 auto !important;
                    margin-bottom: 24px !important;
                }

                /* 3. 列表卡片 (Table List)：强制撑满剩余空间 */
                /* 使用相邻选择器选中紧接在 Search 后的 Card */
                .ant-pro-table-search + .ant-pro-card {
                    flex: 1 1 auto !important;
                    height: 0 !important;      /* 关键：配合 Flex Grow 吃掉空间 */
                    min-height: 0 !important;
                    display: flex !important;
                    flex-direction: column !important;
                    margin-bottom: 0 !important;
                }

                /* 4. 卡片内容区 (Body) 撑满 */
                .ant-pro-table-search + .ant-pro-card > .ant-pro-card-body {
                    flex: 1 1 auto !important;
                    display: flex !important;
                    flex-direction: column !important;
                    height: 100% !important;
                    padding-bottom: 0 !important;
                }

                /* 5. 表格各层级容器穿透 */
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

                /* 6. 表头固定 */
                .ant-table-header {
                    flex: 0 0 auto !important;
                }

                /* 7. 【核心 trick】表格内容区 (Body) */
                /* 只有当我们给 table 传了 scroll.y 时，这个 DOM 才会存在 */
                .ant-table-body {
                    flex: 1 1 auto !important;
                    /* 暴力覆盖 Antd 计算的 style="max-height: 100px" */
                    max-height: none !important;
                    height: 100% !important;
                    /* 只有内容溢出才显示滚动条 */
                    overflow-y: auto !important; 
                }

                /* 8. 分页器固定底部 */
                .ant-pagination {
                    flex: 0 0 auto !important;
                    margin: 16px 0 !important;
                }
            `}</style>

            <ProTable
                headerTitle="用户管理"
                actionRef={actionRef}
                rowKey="id"
                columns={columns}
                request={async (params) => {
                    const res = await UserService.getUsers(params);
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
                            新增用户
                        </Button>,
                    ],
                }}

                // --- 关键配置 ---
                scroll={{
                    x: 'max-content',
                    // 必填：给一个假值 (如 100)，目的是激活 Antd 的固定表头结构
                    // 真实高度由 CSS (.ant-table-body { max-height: none }) 接管
                    y: 100
                }}

                cardBordered={false}
            />

            <UserDetail
                visible={modalVisible}
                record={currentRecord}
                onClose={() => setModalVisible(false)}
                onSubmit={handleSubmit}
            />
        </div>
    );
}
