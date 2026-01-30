/**
 * File: src/components/Common/DeptPicker.jsx
 * Description: 部门树型选择器。
 */
import React, { useState, useEffect } from 'react';
import { TreeSelect } from 'antd';
import { SystemService } from '../../services/api/system';

export default function DeptPicker({ value, onChange, placeholder, disabled, ...props }) {
    const [treeData, setTreeData] = useState([]);
    const [loading, setLoading] = useState(false);

    // 转换数据结构：OrgTree -> TreeSelect Data
    const transformData = (nodes) => {
        return nodes.map(node => ({
            title: node.name,
            value: node.name, // 这里简化存名称，实际项目通常存 ID
            key: node.id,
            children: node.children && node.children.length > 0 ? transformData(node.children) : [],
        }));
    };

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const res = await SystemService.getOrgTree();
                if (res.code === 200) {
                    setTreeData(transformData(res.data));
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    return (
        <TreeSelect
            style={{ width: '100%' }}
            value={value}
            dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
            treeData={treeData}
            placeholder={placeholder || "请选择部门"}
            treeDefaultExpandAll={false}
            onChange={onChange}
            disabled={disabled}
            allowClear
            loading={loading}
            treeLine
            showSearch
            treeNodeFilterProp="title"
            {...props}
        />
    );
}
