/**
 * File: src/features/System/MenuDetail.jsx
 * Description: 菜单信息编辑/新增弹窗。
 * Note: 严格对标 OrgDetail.jsx 架构风格。
 */
import React, { useMemo, useState, useEffect } from 'react';
import SmartForm from '../../components/Common/SmartForm.jsx';
import BaseModal from '../../components/Common/BaseModal.jsx';
import IconPicker from '../../components/Common/IconPicker.jsx';
import { MenuService } from '../../services/api/menuService.js';

export default function MenuDetail({ visible, record, parentNode, onClose, onSubmit }) {
    const isEdit = !!record;
    const [parentPath, setParentPath] = useState('加载中...');

    // 动态计算弹窗标题
    const title = useMemo(() => {
        if (isEdit) return '编辑菜单';
        if (parentNode) return `新增 [${parentNode.title}] 的下级`;
        return '新增根模块';
    }, [isEdit, parentNode]);

    // 异步计算父级菜单路径 (逻辑对标 OrgDetail)
    useEffect(() => {
        const fetchPath = async () => {
            if (parentNode) {
                // 场景1: 新增下级 -> 上级即为 parentNode
                const path = await MenuService.getPathLabel(parentNode.key);
                setParentPath(path);
            } else if (isEdit && record) {
                // 场景2: 编辑模式 -> 获取自身完整路径，并移除最后一段（自己）作为父路径
                const fullPath = await MenuService.getPathLabel(record.key);
                if (fullPath && fullPath.includes(' / ')) {
                    const parts = fullPath.split(' / ');
                    parts.pop(); // 移除自己
                    setParentPath(parts.join(' / '));
                } else {
                    setParentPath('无 (根节点)');
                }
            } else {
                // 场景3: 新增根节点
                setParentPath('无 (根节点)');
            }
        };

        if (visible) {
            setParentPath('加载中...');
            fetchPath();
        }
    }, [visible, parentNode, isEdit, record]);

    // 智能推断默认类型
    const defaultType = useMemo(() => {
        if (isEdit) return record.type;
        if (!parentNode) return 'MODULE';

        const pType = parentNode.type;
        if (pType === 'MODULE') return 'GROUP';
        if (pType === 'GROUP') return 'MENU';
        return 'MENU';
    }, [isEdit, parentNode, record]);

    // 初始值处理 (对标 OrgDetail，直接使用字符串状态)
    const initialValues = {
        ...(record || {}),
        type: defaultType,
        parentName: parentPath,
        path: isEdit ? (record.path || record.key) : '',
        sort: record?.sort || 0,
        status: record?.status || '有效',
    };

    const fields = [
        // --- 第一行：归属信息 ---
        {
            label: '上级菜单',
            name: 'parentName',
            type: 'text',
            disabled: true,
            span: 12,
            props: {
                value: parentPath,
                className: 'bg-gray-50 text-gray-500 font-medium cursor-not-allowed',
                placeholder: '自动生成'
            }
        },
        {
            label: '菜单类型',
            name: 'type',
            type: 'radio',
            required: true,
            span: 12,
            options: [
                { label: '模块', value: 'MODULE' },
                { label: '分组', value: 'GROUP' },
                { label: '菜单', value: 'MENU' }
            ],
            disabled: isEdit || !!parentNode
        },

        // --- 第二行：基本信息 ---
        {
            label: '菜单名称',
            name: 'title',
            type: 'text',
            required: true,
            span: 12,
            props: { placeholder: '请输入菜单名称' }
        },
        {
            label: '菜单图标',
            name: 'icon',
            type: 'custom',
            component: <IconPicker />,
            span: 12
        },

        // --- 第三行：技术配置 ---
        {
            label: '路由地址',
            name: 'path',
            type: 'text',
            required: true,
            span: 12,
            props: { placeholder: '如: /system/user' },
            tooltip: '访问的路由地址或唯一标识ID'
        },
        {
            label: '权限标识',
            name: 'permission',
            type: 'text',
            span: 12,
            props: { placeholder: '如: system:user:list' },
            tooltip: '控制器中定义的权限字符'
        },

        // --- 第四行：状态与排序 ---
        {
            label: '菜单状态',
            name: 'status',
            type: 'select',
            span: 12,
            options: [
                { label: '有效', value: '有效' },
                { label: '禁用', value: '禁用' }
            ],
            required: true
        },
        {
            label: '显示排序',
            name: 'sort',
            type: 'number',
            span: 12,
            props: { min: 0, style: { width: '100%' } }
        },

        // --- 第五行：说明 ---
        {
            label: '功能描述',
            name: 'desc',
            type: 'textarea',
            span: 24,
            props: { rows: 3, placeholder: '请输入菜单功能的简要描述...' }
        }
    ];

    return (
        <BaseModal
            isOpen={visible}
            onClose={onClose}
            title={title}
            width={700}
        >
            <SmartForm
                // key 变化强制重置表单
                key={`${visible ? 'open' : 'closed'}-${parentNode?.key || 'root'}-${parentPath}`}
                fields={fields}
                data={{
                    ...initialValues,
                    parentName: parentPath
                }}
                onSubmit={onSubmit}
                onCancel={onClose}
                submitText="保存"
                columns={2} // 双列布局
            />
        </BaseModal>
    );
}
