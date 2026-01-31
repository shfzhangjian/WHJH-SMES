/**
 * File: src/features/System/RoleDetail.jsx
 * Description: 角色与权限配置详情。
 * Note: 严格参考 UserDetail.jsx 架构 (SmartForm + BaseModal)。
 * Update: 修复路径引用错误，使用 Ant Design 原生组件。
 * Update: 使用 SysMenuService 返回的标准化 Tree Data，移除本地转换逻辑。
 */
import React, { useState, useEffect, useMemo } from 'react';
import { Tree, Input, Switch, Empty, Spin } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
// 修正引用路径，确保后缀正确
import SmartForm from '../../components/Common/SmartForm.jsx';
import BaseModal from '../../components/Common/BaseModal.jsx';
import { SysMenuService } from '../../services/api/sysMenu.js';
import './RoleDetail.css';

// --- 权限选择器组件 (使用 Antd Tree) ---
const PermissionSelector = ({ value = [], onChange }) => {
    const [treeData, setTreeData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [expandedKeys, setExpandedKeys] = useState([]);
    const [autoExpandParent, setAutoExpandParent] = useState(true);
    const [searchValue, setSearchValue] = useState('');
    const [showCheckedOnly, setShowCheckedOnly] = useState(false);

    // --- 递归获取所有父节点 Key (用于默认展开) ---
    const getAllExpandableKeys = (nodes) => {
        let keys = [];
        if (!nodes) return keys;
        nodes.forEach(node => {
            if (node.children && node.children.length > 0) {
                keys.push(node.key);
                keys = keys.concat(getAllExpandableKeys(node.children));
            }
        });
        return keys;
    };

    // 加载菜单数据 (直接使用 SysMenuService 返回的 TreeData)
    useEffect(() => {
        const fetchMenu = async () => {
            setLoading(true);
            try {
                const res = await SysMenuService.getMenuTree();
                // 适配 sysMenu.js 返回 { ...menuData, menu: treeData }
                const sourceMenu = res?.menu || [];

                if (sourceMenu.length > 0) {
                    setTreeData(sourceMenu);
                    // 默认展开所有父节点
                    setExpandedKeys(getAllExpandableKeys(sourceMenu));
                }
            } catch (error) {
                console.error("Failed to load menu data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMenu();
    }, []);

    const onCheck = (checkedKeysValue) => {
        const keys = Array.isArray(checkedKeysValue) ? checkedKeysValue : checkedKeysValue.checked;
        onChange(keys);
    };

    const onExpand = (newExpandedKeys) => {
        setExpandedKeys(newExpandedKeys);
        setAutoExpandParent(false);
    };

    const onSearch = (e) => {
        const { value: val } = e.target;
        setSearchValue(val);

        if (!val) {
            setExpandedKeys(getAllExpandableKeys(treeData));
            setAutoExpandParent(false);
            return;
        }

        const getParentKey = (key, tree) => {
            let parentKey;
            for (let i = 0; i < tree.length; i++) {
                const node = tree[i];
                if (node.children) {
                    if (node.children.some(item => item.key === key)) {
                        parentKey = node.key;
                    } else if (getParentKey(key, node.children)) {
                        parentKey = getParentKey(key, node.children);
                    }
                }
            }
            return parentKey;
        };

        const dataList = [];
        const generateList = (data) => {
            for (let i = 0; i < data.length; i++) {
                const node = data[i];
                dataList.push({ key: node.key, title: node.title });
                if (node.children) {
                    generateList(node.children);
                }
            }
        };
        generateList(treeData);

        const expanded = dataList
            .map(item => {
                if (item.title.toLowerCase().indexOf(val.toLowerCase()) > -1) {
                    return getParentKey(item.key, treeData);
                }
                return null;
            })
            .filter((item, i, self) => item && self.indexOf(item) === i);

        setExpandedKeys(expanded);
        setAutoExpandParent(true);
    };

    const filteredTreeData = useMemo(() => {
        const loopFilter = (data) => {
            return data.map(item => {
                const strTitle = item.title || '';
                const matchSearch = strTitle.toLowerCase().indexOf(searchValue.toLowerCase()) > -1;
                const matchChecked = value.includes(item.key);
                const children = item.children ? loopFilter(item.children) : [];

                const isSearchVisible = !searchValue || matchSearch || children.length > 0;
                const isCheckVisible = !showCheckedOnly || matchChecked || children.length > 0;

                // UnoCSS 图标适配
                let iconName = item.icon;
                if (iconName && iconName.startsWith('ri-')) {
                    iconName = `i-${iconName}`;
                }
                const iconNode = iconName ? <i className={`${iconName} perm-node-icon inline-block mr-1 align-text-bottom`} /> : null;

                if (isSearchVisible && isCheckVisible) {
                    return {
                        ...item,
                        icon: iconNode,
                        children: children
                    };
                }
                return null;
            }).filter(item => item);
        };
        return loopFilter(treeData);
    }, [treeData, searchValue, showCheckedOnly, value]);

    if (loading) {
        return <div style={{ padding: '40px', textAlign: 'center' }}><Spin tip="加载权限配置..." /></div>;
    }

    return (
        <div style={{ border: '1px solid #d9d9d9', borderRadius: '4px', padding: '12px', background: '#fafafa' }}>
            <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '13px' }}>
                        已选权限: <span style={{color: '#1890ff'}}>{value.length}</span> 项
                    </span>
                </div>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                    <Input
                        placeholder="搜索菜单..."
                        prefix={<SearchOutlined style={{ color: '#ccc' }} />}
                        onChange={onSearch}
                        style={{ width: 180 }}
                        size="small"
                        allowClear
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#666', userSelect: 'none' }}>
                        <Switch
                            size="small"
                            checked={showCheckedOnly}
                            onChange={setShowCheckedOnly}
                        />
                        <span>只看已选</span>
                    </div>
                </div>
            </div>

            <div className="role-perm-tree-wrapper" style={{ height: '350px', overflowY: 'auto', background: '#fff' }}>
                {filteredTreeData.length > 0 ? (
                    <Tree
                        checkable
                        onExpand={onExpand}
                        expandedKeys={expandedKeys}
                        autoExpandParent={autoExpandParent}
                        onCheck={onCheck}
                        checkedKeys={value}
                        treeData={filteredTreeData}
                        showIcon={true}
                        height={340}
                        itemHeight={28}
                    />
                ) : (
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="无匹配的菜单项" style={{ margin: '40px 0' }} />
                )}
            </div>
        </div>
    );
};

export default function RoleDetail({ visible, record, onClose, onSubmit }) {
    const isEdit = !!record;
    const title = isEdit ? '配置角色权限' : '新增角色';

    const initialValues = isEdit ? { ...record, permissions: record.permissions || [] } : {
        status: '启用',
        category: '系统管理',
        permissions: []
    };

    const fields = [
        { label: '角色名称', name: 'name', type: 'text', required: true },
        { label: '角色编码', name: 'code', type: 'text', required: true, disabled: isEdit },
        {
            label: '角色分类',
            name: 'category',
            type: 'select',
            required: true,
            options: [
                { label: '系统管理', value: '系统管理' },
                { label: '生产管理', value: '生产管理' },
                { label: '质量管理', value: '质量管理' },
                { label: '仓储物流', value: '仓储物流' },
                { label: '其他', value: '其他' }
            ]
        },
        {
            label: '状态',
            name: 'status',
            type: 'radio',
            required: true,
            options: [{ label: '启用', value: '启用' }, { label: '停用', value: '停用' }]
        },
        { label: '描述', name: 'desc', type: 'text', span: 24 },
        {
            label: '权限配置',
            name: 'permissions',
            type: 'custom',
            component: <PermissionSelector />,
            span: 24
        }
    ];

    return (
        <BaseModal
            isOpen={visible}
            onClose={onClose}
            title={title}
            width={800}
        >
            <SmartForm
                fields={fields}
                data={initialValues}
                onSubmit={onSubmit}
                onCancel={onClose}
                submitText="保存配置"
            />
        </BaseModal>
    );
}
