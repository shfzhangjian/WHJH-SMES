/**
 * @file: src/components/Common/MenuPicker.jsx
 * @description: 通用菜单选择器 (Ant Design Tree 版本)
 * - [Data] 源自 SysMenuService (Mock API)
 * - [UI] 使用 Antd Tree 组件
 * - [Fix] 修复子菜单不展开问题 (前端递归计算展开键)
 * - [Fix] 修复图标渲染问题 (UnoCSS 适配)
 */
import React, { useState, useEffect, useMemo } from 'react';
import { Tree, Input, Empty, Spin } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import BaseModal from './BaseModal';
import { SysMenuService } from '../../services/api/sysMenu';

const MenuPicker = ({
                        visible,
                        initialSelectedKeys = [],
                        onCancel,
                        onOk,
                        title = "选择菜单",
                        multiple = true
                    }) => {
    // 状态定义
    const [treeData, setTreeData] = useState([]);
    const [expandedKeys, setExpandedKeys] = useState([]);
    const [checkedKeys, setCheckedKeys] = useState([]);
    const [selectedKeys, setSelectedKeys] = useState([]);
    const [autoExpandParent, setAutoExpandParent] = useState(true);
    const [searchValue, setSearchValue] = useState('');
    const [loading, setLoading] = useState(false);

    // --- 辅助工具：递归获取所有可展开的节点 Key (非叶子节点) ---
    const getAllExpandableKeys = (nodes) => {
        let keys = [];
        if (!nodes) return keys;

        nodes.forEach(node => {
            if (node.children && node.children.length > 0) {
                keys.push(node.key); // 收集当前父节点 Key
                keys = keys.concat(getAllExpandableKeys(node.children)); // 递归收集子节点
            }
        });
        return keys;
    };

    // --- 1. 加载数据 ---
    useEffect(() => {
        if (visible) {
            let isMounted = true;

            const loadData = async () => {
                setLoading(true);
                try {
                    const res = await SysMenuService.getMenuTree();
                    if (!isMounted) return;

                    // 获取服务层处理好的 TreeData
                    const sourceTree = res?.menu || [];
                    setTreeData(sourceTree);

                    // 核心修复：递归计算所有父节点 Key，确保分组也能展开
                    const allParentKeys = getAllExpandableKeys(sourceTree);
                    setExpandedKeys(allParentKeys);

                } catch (err) {
                    console.error("MenuPicker Load Error:", err);
                } finally {
                    if (isMounted) setLoading(false);
                }
            };

            loadData();

            // 初始化状态
            if (multiple) {
                setCheckedKeys(initialSelectedKeys || []);
            } else {
                setSelectedKeys(initialSelectedKeys || []);
            }
            setSearchValue('');

            return () => { isMounted = false; };
        }
    }, [visible]); // 依赖简化，避免死循环

    // --- 2. 搜索辅助逻辑 ---
    // 扁平化列表用于搜索
    const flattenedList = useMemo(() => {
        const list = [];
        const flatten = (nodes) => {
            nodes.forEach(node => {
                list.push({ key: node.key, title: node.title });
                if (node.children) flatten(node.children);
            });
        };
        flatten(treeData);
        return list;
    }, [treeData]);

    const getParentKey = (key, tree) => {
        let parentKey;
        for (let i = 0; i < tree.length; i++) {
            const node = tree[i];
            if (node.children) {
                if (node.children.some((item) => item.key === key)) {
                    parentKey = node.key;
                } else if (getParentKey(key, node.children)) {
                    parentKey = getParentKey(key, node.children);
                }
            }
        }
        return parentKey;
    };

    // --- 3. 交互事件 ---
    const onExpand = (newExpandedKeys) => {
        setExpandedKeys(newExpandedKeys);
        setAutoExpandParent(false);
    };

    const onCheck = (checkedKeysValue) => {
        const keys = Array.isArray(checkedKeysValue) ? checkedKeysValue : checkedKeysValue.checked;
        setCheckedKeys(keys);
    };

    const onSelect = (selectedKeysValue) => {
        setSelectedKeys(selectedKeysValue);
    };

    const onSearch = (e) => {
        const { value } = e.target;

        if (!value) {
            // 清空搜索恢复默认全展开
            setExpandedKeys(getAllExpandableKeys(treeData));
            setSearchValue('');
            setAutoExpandParent(false);
            return;
        }

        const newExpandedKeys = flattenedList
            .map((item) => {
                if (item.title && item.title.toLowerCase().indexOf(value.toLowerCase()) > -1) {
                    return getParentKey(item.key, treeData);
                }
                return null;
            })
            .filter((item, i, self) => item && self.indexOf(item) === i);

        setExpandedKeys(newExpandedKeys);
        setSearchValue(value);
        setAutoExpandParent(true);
    };

    const handleConfirm = () => {
        const keys = multiple ? checkedKeys : selectedKeys;
        if (onOk) onOk(keys);
    };

    // --- 4. 渲染逻辑 (图标适配) ---
    const treeDataRender = useMemo(() => {
        const loop = (data) =>
            data.map((item) => {
                const strTitle = item.title || '';
                const index = strTitle.toLowerCase().indexOf(searchValue.toLowerCase());
                const beforeStr = strTitle.substr(0, index);
                const afterStr = strTitle.substr(index + searchValue.length);

                const title =
                    index > -1 ? (
                        <span>
                            {beforeStr}
                            <span style={{ color: '#f50' }}>{searchValue}</span>
                            {afterStr}
                        </span>
                    ) : (
                        <span>{strTitle}</span>
                    );

                // 图标适配：将 ri-xxx 转为 i-ri-xxx
                let iconName = item.icon;
                if (iconName && iconName.startsWith('ri-')) {
                    iconName = `i-${iconName}`;
                }

                // 关键：添加 inline-block 确保图标有宽度
                const iconNode = iconName ? (
                    <i className={`${iconName} inline-block mr-1 align-text-bottom text-gray-500 text-lg`} />
                ) : null;

                if (item.children) {
                    return {
                        title,
                        key: item.key,
                        icon: iconNode,
                        children: loop(item.children),
                        selectable: false // 父节点仅展开，不可单选（Checkable模式下可选）
                    };
                }
                return {
                    title,
                    key: item.key,
                    icon: iconNode,
                    isLeaf: true
                };
            });
        return loop(treeData);
    }, [treeData, searchValue]);

    return (
        <BaseModal
            isOpen={visible}
            title={title}
            width="600px"
            onClose={onCancel}
            footer={
                <div className="flex justify-end gap-3 pt-2">
                    <button
                        className="px-4 py-1.5 border border-gray-300 rounded text-gray-600 hover:border-blue-500 hover:text-blue-500 transition-colors"
                        onClick={onCancel}
                    >
                        取消
                    </button>
                    <button
                        className="px-4 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 shadow-sm transition-colors"
                        onClick={handleConfirm}
                    >
                        确认
                    </button>
                </div>
            }
        >
            <div className="flex flex-col h-[450px]">
                <div className="mb-4 px-1">
                    <Input
                        placeholder="搜索菜单"
                        prefix={<SearchOutlined style={{ color: '#ccc' }} />}
                        onChange={onSearch}
                        value={searchValue}
                        allowClear
                    />
                </div>

                <div className="flex-1 overflow-y-auto border border-gray-100 rounded p-2">
                    {loading ? (
                        <div className="flex justify-center items-center h-full">
                            <Spin tip="加载中..." />
                        </div>
                    ) : treeData.length > 0 ? (
                        <Tree
                            checkable={multiple}
                            onExpand={onExpand}
                            expandedKeys={expandedKeys}
                            autoExpandParent={autoExpandParent}
                            onCheck={onCheck}
                            checkedKeys={checkedKeys}
                            onSelect={onSelect}
                            selectedKeys={selectedKeys}
                            treeData={treeDataRender}
                            showIcon={true}
                            blockNode
                        />
                    ) : (
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无数据" />
                    )}
                </div>
            </div>
        </BaseModal>
    );
};

export default MenuPicker;

