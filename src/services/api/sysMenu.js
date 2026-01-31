import menuData from '../../data/menu.json';

// 转换 menu.json 的 (Module -> Groups -> Items) 结构为 Antd Tree Data 格式
const transformToTreeData = (rawMenus) => {
    if (!Array.isArray(rawMenus)) return [];

    return rawMenus.map(mod => {
        // Level 1: 模块 (Module)
        const modKey = mod.id;
        const children = [];

        if (mod.groups && Array.isArray(mod.groups)) {
            mod.groups.forEach((group, gIdx) => {
                // Level 2: 分组 (Groups)
                // 确保 key 唯一
                const groupKey = `${modKey}_g${gIdx}`;
                const groupChildren = [];

                if (group.items && Array.isArray(group.items)) {
                    group.items.forEach((item, iIdx) => {
                        // Level 3: 菜单项 (Items)
                        // 优先使用 path 作为 key，没有则生成唯一 key
                        const itemKey = item.path || `${groupKey}_m${iIdx}`;
                        groupChildren.push({
                            key: itemKey,
                            title: item.label, // 注意：menu.json 中 items 用的是 label
                            icon: item.icon,   // 保留原始图标类名
                            type: 'MENU',
                            isLeaf: true
                        });
                    });
                }

                children.push({
                    key: groupKey,
                    title: group.title,
                    icon: 'ri-folder-3-line', // 分组默认图标
                    type: 'GROUP',
                    children: groupChildren
                });
            });
        }

        return {
            key: modKey,
            title: mod.title,
            icon: mod.icon,
            type: 'MODULE',
            children: children
        };
    });
};

/**
 * 系统菜单服务
 * 用于获取系统菜单树、权限点等配置信息
 */
export const SysMenuService = {
    /**
     * 获取完整菜单树
     * @returns {Promise}
     */
    getMenuTree: () => {
        return new Promise((resolve) => {
            // 模拟 300ms 网络延迟
            setTimeout(() => {
                // 在服务层进行数据转换，统一返回 Antd Tree 结构
                const treeData = transformToTreeData(menuData.menu);

                resolve({
                    ...menuData,
                    menu: treeData // 这里返回的是标准 Tree 结构
                });
            }, 300);
        });
    }
};
