/**
 * File: src/components/Common/QueryTable.jsx
 * Description: 基于 Ant Design 重构的通用查询表格组件。
 * 集成 SearchForm (搜索区域) + Toolbar (工具栏) + Table (数据表格) + Pagination (分页)。
 * 通过配置化方式快速生成标准化的列表页面。
 * Changelog:
 * - 2026-01-29 [System]: 重构为 Ant Design 版本 (v5)。
 * 1. 使用 antd Table 替换原生 HTML table。
 * 2. 使用 antd Form 替换原生搜索栏。
 * 3. 增加 Card 容器提升视觉层级。
 * 4. 自动适配 columns 中的 render 方法。
 * - 2026-01-29 [System]: 引入 UnoCSS 并实现分页栏固定底部。
 * 1. 将 Pagination 组件独立出来，置于表格下方。
 * 2. 使用 sticky bottom-0 实现分页栏吸底效果。
 * 3. 使用 UnoCSS 类名优化布局。
 */

import React, { useEffect } from 'react';
import {
    Table,
    Form,
    Input,
    Select,
    Button,
    Space,
    Card,
    DatePicker,
    Pagination,
    theme
} from 'antd';
import {
    SearchOutlined,
    ReloadOutlined,
    SyncOutlined
} from '@ant-design/icons';
import PropTypes from 'prop-types';

const { RangePicker } = DatePicker;
const { Option } = Select;

/**
 * QueryTable 通用查询表格
 * @param {Object} props
 * @param {Array} props.columns - 表格列定义 (兼容 Antd columns 定义，也兼容旧版 {label, key})
 * @param {Array} props.dataSource - 表格数据源
 * @param {Object} props.pagination - 分页配置 { current, pageSize, total }
 * @param {Array} props.queryFields - 搜索表单字段配置
 * @param {boolean} props.loading - 表格加载状态
 * @param {string} props.title - 表格标题
 * @param {Function} props.onSearch - 搜索回调 (values) => void
 * @param {Function} props.onRefresh - 刷新回调 () => void
 * @param {Function} props.onPageChange - 分页变化回调 (page, pageSize) => void
 * @param {Function} props.renderToolBar - 渲染工具栏按钮区域 () => ReactNode
 * @param {string} props.rowKey - 数据主键，默认为 'id'
 */
export default function QueryTable({
                                       columns = [],
                                       dataSource = [],
                                       pagination = { current: 1, pageSize: 10, total: 0 },
                                       queryFields = [],
                                       loading = false,
                                       title,
                                       onSearch,
                                       onRefresh,
                                       onPageChange,
                                       renderToolBar,
                                       rowKey = 'id'
                                   }) {
    const [form] = Form.useForm();
    const { token } = theme.useToken();

    // 搜索处理
    const handleSearch = (values) => {
        // 过滤掉 undefined/null 的查询值
        const params = {};
        Object.keys(values).forEach(key => {
            if (values[key] !== undefined && values[key] !== null && values[key] !== '') {
                params[key] = values[key];
            }
        });

        if (onSearch) {
            // 搜索时重置回第一页
            onSearch({ ...params, current: 1 });
        }
    };

    // 重置处理
    const handleReset = () => {
        form.resetFields();
        if (onSearch) {
            onSearch({ current: 1 });
        }
    };

    // 分页变化处理
    const handlePaginationChange = (page, pageSize) => {
        if (onPageChange) {
            onPageChange(page, pageSize);
        }
    };

    // 渲染搜索表单项
    const renderSearchItem = (field) => {
        const commonProps = {
            placeholder: field.placeholder,
            style: { width: field.width || 180 },
            allowClear: true,
            ...field.props
        };

        switch (field.type) {
            case 'select':
                return (
                    <Select {...commonProps} placeholder={field.placeholder || '请选择'}>
                        {field.options?.map((opt, idx) => (
                            <Option key={opt.value || idx} value={opt.value}>{opt.label}</Option>
                        ))}
                    </Select>
                );
            case 'date':
                return <DatePicker {...commonProps} className="w-full" />;
            case 'dateRange':
                return <RangePicker {...commonProps} className="w-60" />;
            default:
                return <Input {...commonProps} placeholder={field.placeholder || '请输入'} />;
        }
    };

    // 适配列定义
    const antdColumns = columns.map(col => ({
        ...col,
        title: col.title || col.label,
        dataIndex: col.dataIndex || col.key,
        key: col.key || col.dataIndex,
        align: col.align || 'left',
        render: col.render
    }));

    return (
        <div className="query-table-container flex flex-col gap-4">
            {/* 1. 搜索区域 */}
            {queryFields && queryFields.length > 0 && (
                <Card
                    bordered={false}
                    className="rounded-lg mb-0"
                    bodyStyle={{ padding: '24px 24px 0 24px' }}
                >
                    <Form
                        form={form}
                        layout="inline"
                        onFinish={handleSearch}
                        className="flex flex-wrap gap-y-4"
                    >
                        {queryFields.map((field) => (
                            <Form.Item
                                key={field.name}
                                name={field.name}
                                label={field.label}
                            >
                                {renderSearchItem(field)}
                            </Form.Item>
                        ))}
                        <Form.Item>
                            <Space>
                                <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                                    查询
                                </Button>
                                <Button onClick={handleReset} icon={<ReloadOutlined />}>
                                    重置
                                </Button>
                            </Space>
                        </Form.Item>
                    </Form>
                </Card>
            )}

            {/* 2. 表格区域 */}
            <Card
                bordered={false}
                bodyStyle={{ padding: 0 }}
                className="rounded-lg flex-1 overflow-hidden"
            >
                {/* 工具栏和标题 */}
                <div className="px-6 py-4 flex justify-between items-center border-b border-gray-100">
                    <div className="text-base font-medium">
                        {title}
                    </div>
                    <Space>
                        {renderToolBar && renderToolBar()}
                        {onRefresh && (
                            <Button
                                icon={<SyncOutlined />}
                                onClick={onRefresh}
                                type="text"
                                title="刷新"
                            />
                        )}
                    </Space>
                </div>

                {/* Antd Table - 关闭内置分页 */}
                <Table
                    rowKey={rowKey}
                    loading={loading}
                    columns={antdColumns}
                    dataSource={dataSource}
                    pagination={false}
                    size="middle"
                />

                {/* 独立分页栏 - 固定在底部 */}
                {pagination && (
                    <div className="sticky bottom-0 z-10 bg-white px-6 py-4 border-t border-gray-100 flex justify-end shadow-[0_-2px_8px_rgba(0,0,0,0.02)]">
                        <Pagination
                            {...pagination}
                            showSizeChanger
                            showQuickJumper
                            showTotal={(total) => `共 ${total} 条`}
                            onChange={handlePaginationChange}
                        />
                    </div>
                )}
            </Card>
        </div>
    );
}

QueryTable.propTypes = {
    columns: PropTypes.array.isRequired,
    dataSource: PropTypes.array,
    queryFields: PropTypes.array,
    loading: PropTypes.bool,
    title: PropTypes.string,
    onSearch: PropTypes.func,
    renderToolBar: PropTypes.func,
};
