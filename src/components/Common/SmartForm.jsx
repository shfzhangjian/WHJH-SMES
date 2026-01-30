/**
 * File: src/components/Common/SmartForm.jsx
 * Description: 基于 Ant Design 重构的智能表单组件。
 * 升级：增加 'custom' 类型支持，允许嵌入 DeptPicker 等自定义业务组件。
 */
import React, { useEffect } from 'react';
import {
    Form,
    Input,
    Select,
    DatePicker,
    InputNumber,
    Switch,
    Button,
    Row,
    Col,
    Upload,
    Space,
    Radio,
    Checkbox,
    message
} from 'antd';
import {
    UploadOutlined,
    SaveOutlined,
    CloseOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

export default function SmartForm({
                                      fields = [],
                                      data = {},
                                      onSubmit,
                                      onCancel,
                                      actionMode = 'add',
                                      columns = 2,
                                      loading = false,
                                      submitText = '提交',
                                      cancelText = '取消',
                                      layout = 'vertical'
                                  }) {
    const [form] = Form.useForm();
    const isView = actionMode === 'view';

    useEffect(() => {
        if (form) {
            form.resetFields();
            if (data && Object.keys(data).length > 0) {
                const formattedData = { ...data };
                fields.forEach(field => {
                    if (['date', 'datetime'].includes(field.type) && formattedData[field.name]) {
                        formattedData[field.name] = dayjs(formattedData[field.name]);
                    }
                });
                form.setFieldsValue(formattedData);
            }
        }
    }, [data, fields, form]);

    const handleFinish = (values) => {
        const formattedValues = { ...values };
        fields.forEach(field => {
            if (['date', 'datetime'].includes(field.type) && values[field.name]) {
                const format = field.format || (field.type === 'datetime' ? 'YYYY-MM-DD HH:mm:ss' : 'YYYY-MM-DD');
                formattedValues[field.name] = values[field.name].format(format);
            }
        });
        if (onSubmit) {
            onSubmit({ ...data, ...formattedValues });
        }
    };

    const renderInput = (field) => {
        const commonProps = {
            placeholder: isView ? '' : (field.placeholder || `请输入${field.label}`),
            disabled: isView || field.disabled,
            style: { width: '100%' },
            ...field.props
        };

        switch (field.type) {
            case 'select':
                return (
                    <Select {...commonProps} allowClear>
                        {field.options && field.options.map((opt, idx) => (
                            <Option key={opt.value || idx} value={opt.value}>{opt.label}</Option>
                        ))}
                    </Select>
                );
            case 'date':
                return <DatePicker {...commonProps} format="YYYY-MM-DD" />;
            case 'number':
                return <InputNumber {...commonProps} />;
            case 'textarea':
                return <TextArea rows={4} {...commonProps} />;
            case 'switch':
                return <Switch disabled={isView || field.disabled} />;
            // 新增：支持自定义组件渲染
            case 'custom':
                // 如果提供了 component，克隆它并传入 commonProps (包含 disabled, placeholder 等)
                // 注意：Form.Item 会自动接管 value 和 onChange
                if (React.isValidElement(field.component)) {
                    return React.cloneElement(field.component, { ...commonProps });
                }
                return <Input {...commonProps} />;
            default:
                return <Input {...commonProps} />;
        }
    };

    const span = 24 / columns;

    return (
        <Form
            form={form}
            layout={layout}
            onFinish={handleFinish}
            initialValues={data}
        >
            <Row gutter={24}>
                {fields.map((field) => (
                    <Col span={field.span ? field.span : span} key={field.name}>
                        <Form.Item
                            name={field.name}
                            label={field.label}
                            rules={[{ required: field.required, message: `${field.label}是必填项` }]}
                            valuePropName={field.type === 'switch' ? 'checked' : 'value'}
                        >
                            {renderInput(field)}
                        </Form.Item>
                    </Col>
                ))}
            </Row>
            <Row>
                <Col span={24} style={{ textAlign: 'right', marginTop: 16 }}>
                    <Space>
                        {onCancel && <Button onClick={onCancel}>{cancelText}</Button>}
                        {!isView && <Button type="primary" htmlType="submit" loading={loading}>{submitText}</Button>}
                    </Space>
                </Col>
            </Row>
        </Form>
    );
}
