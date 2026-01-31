/**
 * File: src/features/Planning/CalendarDetail.jsx
 * Description: 日历/班次编辑弹窗
 */
import React from 'react';
import SmartForm from '../../components/Common/SmartForm.jsx';
import BaseModal from '../../components/Common/BaseModal.jsx';

export default function CalendarDetail({ visible, record, onClose, onSubmit }) {
    const isEdit = !!record;

    const fields = [
        { label: '日历名称', name: 'name', type: 'text', required: true, span: 12 },
        {
            label: '日历类型',
            name: 'type',
            type: 'select',
            required: true,
            span: 12,
            options: [
                { label: '标准', value: '标准' },
                { label: '轮班', value: '轮班' },
                { label: '单休', value: '单休' }
            ]
        },
        {
            label: '工作日周期',
            name: 'workday',
            type: 'checkbox',
            required: true,
            span: 24,
            options: [
                { label: '周一', value: '1' },
                { label: '周二', value: '2' },
                { label: '周三', value: '3' },
                { label: '周四', value: '4' },
                { label: '周五', value: '5' },
                { label: '周六', value: '6' },
                { label: '周日', value: '7' }
            ],
            // 提交和初始化时需要处理字符串/数组转换，这里简单处理
            getValue: (v) => v ? v.split(',') : [],
            setValue: (v) => v ? v.join(',') : ''
        },
        { label: '班次配置', name: 'shifts', type: 'text', required: true, span: 12, props: { placeholder: '如: 早班,晚班' } },
        {
            label: '日历状态',
            name: 'status',
            type: 'select',
            required: true,
            span: 12,
            options: [{ label: '有效', value: '有效' }, { label: '禁用', value: '禁用' }]
        },
        { label: '备注说明', name: 'remark', type: 'textarea', span: 24 }
    ];

    return (
        <BaseModal
            isOpen={visible}
            onClose={onClose}
            title={isEdit ? '编辑日历' : '新增日历'}
            width={700}
        >
            <SmartForm
                key={visible ? 'open' : 'closed'}
                fields={fields}
                data={record || { status: '有效', workday: '1,2,3,4,5' }}
                onSubmit={onSubmit}
                onCancel={onClose}
                submitText="保存配置"
                columns={2}
            />
        </BaseModal>
    );
}
