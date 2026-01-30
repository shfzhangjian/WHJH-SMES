/**
 * File: src/features/System/OrgDetail.jsx
 * Description: 组织架构详情/编辑弹窗 (带详细调试日志版)
 */
import React, { useMemo } from 'react';
import SmartForm from '../../components/Common/SmartForm';
import BaseModal from '../../components/Common/BaseModal';

export default function OrgDetail({ visible, record, parentNode, onClose, onSubmit }) {
    // 判断当前模式
    const isEdit = !!record;

    const title = useMemo(() => {
        if (isEdit) return '编辑组织';
        if (parentNode) return `新增 [${parentNode.name}] 的下级`;
        return '新增一级组织';
    }, [isEdit, parentNode]);

    /**
     * --- 核心逻辑：计算“上级组织”的显示内容 (带日志) ---
     */
    const parentPathDisplay = useMemo(() => {
        console.group('=== OrgDetail: 上级组织计算调试 ===');
        console.log('1. 当前模式:', isEdit ? '编辑模式' : '新增模式');
        console.log('2. 传入 record:', record);
        console.log('3. 传入 parentNode:', parentNode);

        let result = '无 (作为一级组织)';

        // 场景 1：新增下级
        if (parentNode) {
            console.log('-> 命中场景: 新增下级');
            // 优先取 fullPath，没有则取 name
            result = parentNode.fullPath || parentNode.name;
            console.log('-> 父节点全路径 (parentNode.fullPath):', parentNode.fullPath);
        }
        // 场景 2：编辑模式
        else if (isEdit && record) {
            console.log('-> 命中场景: 编辑模式');

            // 尝试从 record 中获取全路径
            const fullPath = record.fullPath;
            console.log('-> 当前记录全路径 (record.fullPath):', fullPath);
            console.log('-> 当前记录名称 (record.name):', record.name);

            if (fullPath) {
                // 如果全路径 == 自身名称，说明是根节点
                if (fullPath === record.name) {
                    console.log('-> 判断结果: 当前为根节点');
                    result = '无 (作为一级组织)';
                } else {
                    // 核心逻辑：尝试剥离后缀
                    // 构造后缀，例如 " / 财务部"
                    const suffix = ` / ${record.name}`;
                    console.log(`-> 尝试剥离后缀: "${suffix}"`);

                    if (fullPath.endsWith(suffix)) {
                        // 截取
                        result = fullPath.substring(0, fullPath.length - suffix.length);
                        console.log('-> 截取成功，父级路径:', result);
                    } else {
                        // 容错：如果不匹配标准格式，尝试按 "/" 分割并去掉最后一个
                        console.warn('-> 后缀不匹配，尝试通用分割逻辑...');
                        const parts = fullPath.split(' / ');
                        if (parts.length > 1) {
                            parts.pop(); // 移除最后一个（自己）
                            result = parts.join(' / ');
                            console.log('-> 分割重组结果:', result);
                        } else {
                            // 实在解析不出来，只能回退显示原始值或空
                            result = fullPath; // 或者 '解析失败';
                        }
                    }
                }
            } else {
                console.warn('-> record.fullPath 为空，尝试使用 record.parentName');
                if (record.parentName) result = record.parentName;
            }
        } else {
            console.log('-> 命中场景: 新增根节点');
        }

        console.log('=== 最终计算出的上级路径 ===:', result);
        console.groupEnd();

        return result;
    }, [parentNode, record, isEdit]);

    // 构造表单初始值
    const initialValues = {
        ...(record || {}),
        status: isEdit && record.status ? record.status : '启用',
        parentName: parentPathDisplay
    };

    const fields = [
        {
            label: '上级组织',
            name: 'parentName',
            type: 'text',
            disabled: true,
            span: 24,
            props: {
                className: 'bg-gray-50 text-gray-500 font-medium cursor-not-allowed',
                placeholder: '自动生成'
            }
        },
        { label: '组织名称', name: 'name', type: 'text', required: true },
        { label: '组织编码', name: 'code', type: 'text', required: true },
        {
            label: '类型',
            name: 'type',
            type: 'select',
            options: [
                { label: '公司', value: '公司' },
                { label: '中心', value: '中心' },
                { label: '部门', value: '部门' },
                { label: '车间', value: '车间' },
                { label: '工段', value: '工段' },
                { label: '班组', value: '班组' },
                { label: '仓库', value: '仓库' }
            ],
            required: true
        },
        { label: '负责人', name: 'leader', type: 'text' },
        { label: '联系电话', name: 'phone', type: 'text' },
        {
            label: '状态',
            name: 'status',
            type: 'select',
            options: [{ label: '启用', value: '启用' }, { label: '停用', value: '停用' }],
            required: true
        },
        { label: '备注', name: 'remark', type: 'textarea', span: 24 }
    ];

    return (
        <BaseModal
            isOpen={visible}
            onClose={onClose}
            title={title}
            width={600}
        >
            <SmartForm
                // 强制刷新 Key
                key={isEdit ? `edit-${record.id}` : (parentNode ? `add-child-${parentNode.id}` : 'add-root')}
                fields={fields}
                data={initialValues}
                onSubmit={onSubmit}
                onCancel={onClose}
                submitText="保存"
            />
        </BaseModal>
    );
}
