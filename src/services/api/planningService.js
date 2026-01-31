/**
 * File: src/services/api/planningService.js
 * Description: 生产计划与排程相关服务逻辑 (Mock版)
 */

let calendarData = [
    { id: '1', name: '全厂标准日历', type: '标准', workday: '1,2,3,4,5', shifts: '早班,晚班', status: '有效', remark: '适用于生产车间' },
    { id: '2', name: '两班倒日历', type: '轮班', workday: '1,2,3,4,5,6', shifts: '白班,夜班', status: '有效', remark: '高负荷时期使用' },
    { id: '3', name: '研发部日历', type: '标准', workday: '1,2,3,4,5', shifts: '常日班', status: '有效', remark: '双休制' }
];

let schedulingTasks = [
    { id: 'WO-2024001', material: '铝合金壳体', quantity: 500, dueDate: '2024-06-20', status: '待排产', priority: '高' },
    { id: 'WO-2024002', material: '精密齿轮', quantity: 200, dueDate: '2024-06-15', status: '已排产', priority: '中' },
    { id: 'WO-2024003', material: '转向节', quantity: 1000, dueDate: '2024-06-25', status: '待排产', priority: '低' }
];

export const PlanningService = {
    /**
     * 获取日历列表
     */
    getCalendars: async (params) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                let list = [...calendarData];
                if (params?.keyword) {
                    list = list.filter(item => item.name.includes(params.keyword));
                }
                resolve({ code: 200, data: { list, total: list.length } });
            }, 300);
        });
    },

    /**
     * 保存日历/班次
     */
    saveCalendar: async (data) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                if (data.id) {
                    calendarData = calendarData.map(item => item.id === data.id ? { ...item, ...data } : item);
                } else {
                    calendarData.push({ ...data, id: String(Date.now()) });
                }
                resolve({ code: 200, msg: '保存成功' });
            }, 500);
        });
    },

    /**
     * 删除日历
     */
    deleteCalendar: async (id) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                calendarData = calendarData.filter(item => item.id !== id);
                resolve({ code: 200, msg: '删除成功' });
            }, 300);
        });
    },

    /**
     * 获取待排产任务
     */
    getSchedulingTasks: async () => {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({ code: 200, data: { list: schedulingTasks, total: schedulingTasks.length } });
            }, 300);
        });
    }
};
