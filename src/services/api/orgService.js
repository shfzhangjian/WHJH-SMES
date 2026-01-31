/**
 * File: src/services/api/orgService.js
 * Description: 组织架构相关服务逻辑
 */
import orgTreeData from '../../data/mock/orgTree.json';

/**
 * 内部辅助函数：递归转换组织数据
 * 1. 自动生成 fullPath
 * 2. 处理 children 为空的情况，确保 Antd 表格正确显示/隐藏展开图标
 */
const transformOrgData = (nodes, parentPath = '') => {
    if (!nodes || !Array.isArray(nodes)) return [];

    return nodes.map(node => {
        const currentPath = parentPath ? `${parentPath} / ${node.name}` : node.name;

        // 递归处理子节点
        const children = node.children ? transformOrgData(node.children, currentPath) : [];

        return {
            ...node,
            fullPath: currentPath,
            // 关键：如果 children 为空数组，强制设为 null
            // Ant Design Table 识别到 null 会自动隐藏展开图标
            children: children.length > 0 ? children : null
        };
    });
};

export const OrgService = {
    /**
     * 获取组织树数据
     */
    getOrgTree: async (params) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                // 在服务层直接完成数据转换
                const transformedData = transformOrgData(orgTreeData);

                // 模拟简单的关键词搜索（仅对根节点示例，实际应递归搜索）
                let result = transformedData;
                if (params?.keyword) {
                    const kw = params.keyword.toLowerCase();
                    result = transformedData.filter(item =>
                        item.name.toLowerCase().includes(kw) ||
                        item.code.toLowerCase().includes(kw)
                    );
                }

                resolve({
                    code: 200,
                    data: result,
                    success: true
                });
            }, 300);
        });
    },

    /**
     * 保存组织信息
     */
    saveOrg: async (data) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log('保存组织数据:', data);
                resolve({ code: 200, msg: '保存成功' });
            }, 500);
        });
    },

    /**
     * 删除组织
     */
    deleteOrg: async (id) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log('删除组织 ID:', id);
                resolve({ code: 200, msg: '删除成功' });
            }, 300);
        });
    },

    /**
     * 获取组织完整路径标签
     */
    getOrgPathLabel: async (id) => {
        if (!id) return '无 (根组织)';

        const findPath = (nodes, targetId, currentPath = []) => {
            for (const node of nodes) {
                if (node.id === targetId) {
                    return [...currentPath, node.name];
                }
                if (node.children) {
                    const res = findPath(node.children, targetId, [...currentPath, node.name]);
                    if (res) return res;
                }
            }
            return null;
        };

        const pathArr = findPath(orgTreeData, id);
        return pathArr ? pathArr.join(' / ') : id;
    }
};
