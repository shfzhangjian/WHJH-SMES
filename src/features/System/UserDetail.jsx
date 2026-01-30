/**
 * File: src/features/System/UserDetail.jsx
 * Description: 用户信息编辑/新增弹窗。
 */
import React from 'react';
import SmartForm from '../../components/Common/SmartForm.jsx';
import BaseModal from '../../components/Common/BaseModal.jsx';
import DeptPicker from '../../components/Common/DeptPicker.jsx';

export default function UserDetail({ visible, record, onClose, onSubmit }) {
    const isEdit = !!record;
    const title = isEdit ? '编辑用户' : '新增用户';

    const initialValues = isEdit ? { ...record } : {
        status: '启用',
        role: 'OPERATOR'
    };

    const fields = [
        { label: '账号', name: 'username', type: 'text', required: true, disabled: isEdit },
        { label: '姓名', name: 'name', type: 'text', required: true },
        {
            label: '所属部门',
            name: 'department',
            type: 'custom',
            component: <DeptPicker />,
            required: true
        },
        {
            label: '角色',
            name: 'role',
            type: 'select',
            required: true,
            options: [
                { label: '系统管理员', value: 'ADMIN' },
                { label: '经理', value: 'MANAGER' },
                { label: '工程师', value: 'ENGINEER' },
                { label: '质检员', value: 'QC' },
                { label: '操作员', value: 'OPERATOR' }
            ]
        },
        { label: '手机号', name: 'phone', type: 'text' },
        {
            label: '状态',
            name: 'status',
            type: 'radio',
            options: [{ label: '启用', value: '启用' }, { label: '停用', value: '停用' }],
            required: true
        },
        !isEdit ? { label: '初始密码', name: 'password', type: 'password', required: true } : { hidden: true }
    ];

    return (
        <BaseModal
            isOpen={visible}
            onClose={onClose}
            title={title}
            width={600}
        >
            <SmartForm
                fields={fields}
                data={initialValues}
                onSubmit={onSubmit}
                onCancel={onClose}
                submitText="保存"
            />
        </BaseModal>
    );
}
