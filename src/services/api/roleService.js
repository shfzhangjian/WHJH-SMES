import roleDataRaw from '../../data/mock/roleData.json';

// 模拟后端数据库
let dataSource = [...roleDataRaw];

/**
 * 角色管理服务 (Mock)
 * 严格仿照 UserService 的静态方法结构
 */
export class RoleService {

    /**
     * 获取角色列表
     * @param {Object} params { current, pageSize, keyword, category, ... }
     */
    static async getRoles(params) {
        return new Promise((resolve) => {
            setTimeout(() => {
                let { current = 1, pageSize = 10, keyword, category } = params;
                let list = [...dataSource];

                // 筛选逻辑
                if (keyword) {
                    const lowerKey = keyword.toLowerCase();
                    list = list.filter(item =>
                        item.name.includes(keyword) ||
                        (item.code && item.code.toLowerCase().includes(lowerKey))
                    );
                }
                if (category) {
                    list = list.filter(item => item.category === category);
                }

                // 分页逻辑
                const total = list.length;
                const startIndex = (current - 1) * pageSize;
                const pageList = list.slice(startIndex, startIndex + pageSize);

                resolve({
                    code: 200,
                    msg: 'success',
                    data: {
                        list: pageList,
                        total: total
                    }
                });
            }, 300); // 模拟网络延迟
        });
    }

    /**
     * 保存/更新角色
     */
    static async saveRole(values) {
        return new Promise((resolve) => {
            setTimeout(() => {
                if (values.id) {
                    // 更新
                    dataSource = dataSource.map(item =>
                        item.id === values.id ? { ...item, ...values } : item
                    );
                } else {
                    // 新增
                    const newItem = {
                        ...values,
                        id: `R${Date.now()}`,
                        count: 0,
                        status: values.status || '启用'
                    };
                    dataSource.push(newItem);
                }
                resolve({ code: 200, msg: '操作成功' });
            }, 500);
        });
    }

    /**
     * 删除角色
     */
    static async deleteRole(id) {
        return new Promise((resolve) => {
            setTimeout(() => {
                dataSource = dataSource.filter(item => item.id !== id);
                resolve({ code: 200, msg: '删除成功' });
            }, 300);
        });
    }
}
