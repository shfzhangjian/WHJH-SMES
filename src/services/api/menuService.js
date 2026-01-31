import { SysMenuService } from './sysMenu';

// 内存中的菜单数据缓存
let cachedMenuTree = null;

// 辅助：递归更新树节点
const updateTreeNode = (nodes, updatedNode) => {
    return nodes.map(node => {
        if (node.key === updatedNode.id || node.key === updatedNode.key) {
            return { ...node, ...updatedNode, title: updatedNode.title || updatedNode.label || node.title };
        }
        if (node.children) {
            return { ...node, children: updateTreeNode(node.children, updatedNode) };
        }
        return node;
    });
};

// 辅助：递归删除树节点
const deleteTreeNode = (nodes, key) => {
    return nodes.filter(node => node.key !== key).map(node => {
        if (node.children) {
            return { ...node, children: deleteTreeNode(node.children, key) };
        }
        return node;
    });
};

// 辅助：递归查找节点路径
const findNodePath = (nodes, targetKey, currentPath = []) => {
    for (const node of nodes) {
        if (node.key === targetKey) {
            return [...currentPath, node.title];
        }
        if (node.children) {
            const result = findNodePath(node.children, targetKey, [...currentPath, node.title]);
            if (result) return result;
        }
    }
    return null;
};

export const MenuService = {
    /**
     * 获取菜单列表
     */
    getMenus: async (params) => {
        if (!cachedMenuTree) {
            const res = await SysMenuService.getMenuTree();
            // 确保 res.menu 存在，SysMenuService 返回的是 { menu: [...] }
            cachedMenuTree = res.menu || [];
        }

        return new Promise((resolve) => {
            setTimeout(() => {
                let list = [...cachedMenuTree];
                const { keyword } = params || {};

                if (keyword) {
                    const lowerKey = keyword.toLowerCase();
                    const filterRecursive = (nodes) => {
                        return nodes.filter(node => {
                            const match = node.title.toLowerCase().includes(lowerKey);
                            if (match) return true;
                            if (node.children) {
                                const childMatch = filterRecursive(node.children);
                                if (childMatch.length > 0) {
                                    node.children = childMatch;
                                    return true;
                                }
                            }
                            return false;
                        });
                    };
                    list = filterRecursive(JSON.parse(JSON.stringify(list)));
                }

                resolve({
                    code: 200,
                    data: {
                        list: list,
                        total: list.length
                    }
                });
            }, 300);
        });
    },

    /**
     * 获取指定节点的完整路径名称
     * @param {string} key 节点 Key
     * @returns {string} 例如 "系统管理 / 权限管理"
     */
    getPathLabel: async (key) => {
        if (!key) return '无 (根节点)';

        // 确保数据已加载
        if (!cachedMenuTree) {
            const res = await SysMenuService.getMenuTree();
            cachedMenuTree = res.menu || [];
        }

        const pathArr = findNodePath(cachedMenuTree, key);
        return pathArr ? pathArr.join(' / ') : key;
    },

    /**
     * 保存/更新菜单
     */
    saveMenu: async (values) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                if (!cachedMenuTree) {
                    resolve({ code: 500, msg: 'Data not loaded' });
                    return;
                }

                const newNode = {
                    ...values,
                    key: values.id || values.key || `new_${Date.now()}`,
                    title: values.title || values.label || values.name,
                    isLeaf: values.type === 'MENU',
                    children: []
                };

                if (values.id) {
                    cachedMenuTree = updateTreeNode(cachedMenuTree, newNode);
                } else {
                    if (values.parentKey) {
                        const insertToParent = (nodes) => {
                            return nodes.map(node => {
                                if (node.key === values.parentKey) {
                                    return {
                                        ...node,
                                        children: [...(node.children || []), newNode]
                                    };
                                }
                                if (node.children) {
                                    return { ...node, children: insertToParent(node.children) };
                                }
                                return node;
                            });
                        };
                        cachedMenuTree = insertToParent(cachedMenuTree);
                    } else {
                        cachedMenuTree.push(newNode);
                    }
                }
                resolve({ code: 200, msg: '保存成功' });
            }, 500);
        });
    },

    /**
     * 删除菜单
     */
    deleteMenu: async (id) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                if (cachedMenuTree) {
                    cachedMenuTree = deleteTreeNode(cachedMenuTree, id);
                }
                resolve({ code: 200, msg: '删除成功' });
            }, 300);
        });
    }
};
