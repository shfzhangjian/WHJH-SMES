// 现有组件导入
import Dashboard from '../features/Dashboard/Dashboard';
import OrgList from '../features/System/OrgList';
import UserList from '../features/System/UserList';
import RoleList from '../features/System/RoleList';
import MenuList from '../features/System/MenuList';
import MaterialList from '../features/Production/MaterialList';
import BOMList from '../features/Production/BOMList';
import FactoryModelList from '../features/Production/FactoryModelList';
import ProductionOrderList from '../features/Production/ProductionOrderList';
import PlanningCenter from '../features/Planning/PlanningCenter';
import WorkOrderExecution from '../features/Production/WorkOrderExecution';
import MESExecutionDashboard from '../features/Production/MESExecutionDashboard';
import IqcRecordList from '../features/QMES/IqcRecordList';
import NonConformingList from '../features/QMES/NonConformingList';
import Construction from '../features/System/Construction';
import ComponentDemo from '../features/demo/ComponentDemo';
import WorkCalendar from '../features/Production/WorkCalendar';
import AIAgent from '../features/AIAgent/AIAgent';
import TaskCenter from '../features/TaskCenter/TaskCenter'; // 假设有任务中心组件，或者用Demo代替

// 路由组件映射表
const componentMap = {
    // === Dashboard & Portal ===
    '/dashboard/main': Dashboard,
    '/task/todo': (props) => <ComponentDemo {...props} title="我的待办任务" />, // 个人门户-待办

    // === 基础与主数据 ===
    '/system/org': OrgList,
    '/system/user': UserList,
    '/system/role': RoleList,
    '/system/menu': MenuList,
    '/planning/calendar': WorkCalendar,
    '/production/material': MaterialList,
    '/production/bom': BOMList,
    '/production/factory-model': FactoryModelList,

    // === 生产管理中心 ===
    '/production/order': ProductionOrderList,
    '/planning/center': PlanningCenter, // APS排程

    // 生产执行 (复用 WorkOrderExecution 或使用 Construction 占位)
    '/production/execution/melt': (props) => <WorkOrderExecution {...props} title="熔炼作业执行终端" mode="melt" />,
    '/production/execution/cast': (props) => <WorkOrderExecution {...props} title="压铸作业执行终端" mode="cast" />,
    '/production/execution/cnc': (props) => <WorkOrderExecution {...props} title="机加作业执行终端" mode="cnc" />,

    '/production/dashboard': MESExecutionDashboard, // 全局监控
    '/production/trace/wo': (props) => <ComponentDemo {...props} title="工单全流程追踪" />,
    '/production/andon': (props) => <ComponentDemo {...props} title="Andon异常监控看板" />,

    // === 仓储物流 (Demo) ===
    '/demo/wms/stock': (props) => <ComponentDemo {...props} title="库存现存量查询" />,
    '/demo/wms/age': (props) => <ComponentDemo {...props} title="库龄预警分析" />,
    '/demo/wms/in': (props) => <ComponentDemo {...props} title="入库作业PDA" />,
    '/demo/wms/out': (props) => <ComponentDemo {...props} title="出库作业PDA" />,

    // === 质量管理 ===
    '/qms/iqc-record': IqcRecordList,
    '/qms/ipqc': (props) => <ComponentDemo {...props} title="过程检验(IPQC)" />,
    '/qms/trace': (props) => <ComponentDemo {...props} title="全链路质量追溯" />,
    '/qms/non-conforming': NonConformingList,

    // === 设备与模具 (Demo) ===
    '/demo/asset/mold': (props) => <ComponentDemo {...props} title="模具全生命周期管理" />,
    '/demo/asset/equipment': (props) => <ComponentDemo {...props} title="设备资产台账" />,

    // === 灯塔与AI ===
    '/demo/ai/twin': (props) => <ComponentDemo {...props} title="工厂3D数字孪生驾驶舱" />,
    '/ai/agent': AIAgent,
    '/demo/ai/decision': (props) => <ComponentDemo {...props} title="AI调度决策中心" />,
    '/demo/ai/kb': (props) => <ComponentDemo {...props} title="知识库管理" />,
};

export default componentMap;
