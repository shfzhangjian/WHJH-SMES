/**
 * File: src/router/componentMap.jsx
 * Description: 路由组件映射表。
 * 修复：补全所有 Detail 详情页组件和缺失的 List 组件，支持详情路由跳转。
 */

// Dashboard
import Dashboard from '../features/Dashboard/Dashboard.jsx';

// Production
import FactoryModelList from '../features/Production/FactoryModelList.jsx';
import FactoryModelDetail from '../features/Production/FactoryModelDetail.jsx'; // +Detail
import ProductList from '../features/Production/ProductList.jsx';
import ProductDetail from '../features/Production/ProductDetail.jsx'; // +Detail
import BOMList from '../features/Production/BOMList.jsx';
import ProcessRouteList from '../features/Production/ProcessRouteList.jsx';
import ProcessRouteDetail from '../features/Production/ProcessRouteDetail.jsx'; // +Detail
import ProductionOrderList from '../features/Production/ProductionOrderList.jsx';
import ProductionOrderDetail from '../features/Production/ProductionOrderDetail.jsx'; // +Detail
import WorkOrderExecution from '../features/Production/WorkOrderExecution.jsx';
import MESExecutionDashboard from '../features/Production/MESExecutionDashboard.jsx';
import MaterialList from '../features/Production/MaterialList.jsx';
import WorkCalendar from '../features/Production/WorkCalendar.jsx';

// Quality
import IqcRecordList from '../features/QMES/IqcRecordList.jsx';
import IqcRecordDetail from '../features/QMES/IqcRecordDetail.jsx'; // +Detail
import NonConformingList from '../features/QMES/NonConformingList.jsx';
import NonConformingDetail from '../features/QMES/NonConformingDetail.jsx'; // +Detail
import AbnormalEventList from '../features/QMES/AbnormalEventList.jsx';
import AbnormalEventDetail from '../features/QMES/AbnormalEventDetail.jsx'; // +Detail
import DefectDefinitionList from '../features/QMES/DefectDefinitionList.jsx'; // +List
import DefectDefinitionDetail from '../features/QMES/DefectDefinitionDetail.jsx'; // +Detail
import IqcStandardList from '../features/QMES/IqcStandardList.jsx'; // +List
import IqcStandardDetail from '../features/QMES/IqcStandardDetail.jsx'; // +Detail
import IqcRuleList from '../features/QMES/IqcRuleList.jsx'; // +List
import IqcRuleDetail from '../features/QMES/IqcRuleDetail.jsx'; // +Detail

// Planning
import PlanningCenter from '../features/Planning/PlanningCenter.jsx';

// Business (供应链)
import PartnerList from '../features/Business/PartnerList.jsx';
import PartnerDetail from '../features/Business/PartnerDetail.jsx'; // +Detail
import BrandList from '../features/Business/BrandList.jsx';

// System
import UserList from '../features/System/UserList.jsx';
import UserDetail from '../features/System/UserDetail.jsx'; // +Detail
import RoleList from '../features/System/RoleList.jsx';
import RoleDetail from '../features/System/RoleDetail.jsx'; // +Detail
import MenuList from '../features/System/MenuList.jsx';
import MenuDetail from '../features/System/MenuDetail.jsx'; // +Detail
import OrgList from '../features/System/OrgList.jsx';
import OrgDetail from '../features/System/OrgDetail.jsx'; // +Detail
import DutyList from '../features/System/DutyList.jsx'; // +List
import DutyDetail from '../features/System/DutyDetail.jsx'; // +Detail
import InfoSystemList from '../features/System/InfoSystemList.jsx'; // +List

// Task
import TaskCenter from '../features/TaskCenter/TaskCenter.jsx';

// Demo & AI
import AIAgent from '../features/AIAgent/AIAgent.jsx';
import ComponentDemo from '../features/demo/ComponentDemo.jsx';

// 导入计划模块组件
import CalendarList from '../features/Planning/CalendarList.jsx';
import ScheduleCenter from '../features/Planning/ScheduleCenter.jsx';

const componentMap = {
    // --- Dashboard ---
    'Dashboard': Dashboard,

    // 计划管理 (新增注册)
    'CalendarList': CalendarList,
    'ScheduleCenter': ScheduleCenter,

    // --- Production ---
    'FactoryModelList': FactoryModelList,
    'FactoryModelDetail': FactoryModelDetail,
    'ProductList': ProductList,
    'ProductDetail': ProductDetail,
    'BOMList': BOMList,
    'ProcessRouteList': ProcessRouteList,
    'ProcessRouteDetail': ProcessRouteDetail,
    'ProductionOrderList': ProductionOrderList,
    'ProductionOrderDetail': ProductionOrderDetail,
    'WorkOrderExecution': WorkOrderExecution,
    'MESExecutionDashboard': MESExecutionDashboard,
    'MaterialList': MaterialList,
    'WorkCalendar': WorkCalendar,

    // --- Quality ---
    'IqcRecordList': IqcRecordList,
    'IqcRecordDetail': IqcRecordDetail,
    'NonConformingList': NonConformingList,
    'NonConformingDetail': NonConformingDetail,
    'AbnormalEventList': AbnormalEventList,
    'AbnormalEventDetail': AbnormalEventDetail,
    'DefectDefinitionList': DefectDefinitionList,
    'DefectDefinitionDetail': DefectDefinitionDetail,
    'IqcStandardList': IqcStandardList,
    'IqcStandardDetail': IqcStandardDetail,
    'IqcRuleList': IqcRuleList,
    'IqcRuleDetail': IqcRuleDetail,

    // --- Planning ---
    'PlanningCenter': PlanningCenter,

    // --- Business ---
    'PartnerList': PartnerList,
    'PartnerDetail': PartnerDetail,
    'BrandList': BrandList,

    // --- System ---
    'UserList': UserList,
    'UserDetail': UserDetail,
    'RoleList': RoleList,
    'RoleDetail': RoleDetail,
    'MenuList': MenuList,
    'MenuDetail': MenuDetail,
    'OrgList': OrgList,
    'OrgDetail': OrgDetail,
    'DutyList': DutyList,
    'DutyDetail': DutyDetail,
    'InfoSystemList': InfoSystemList,

    // --- Task ---
    'TaskCenter': TaskCenter,

    // --- AI ---
    'AIAgent': AIAgent,

    // --- Demo ---
    'ComponentDemo': ComponentDemo,
    'WMSDemo': ComponentDemo,
    'AssetDemo': ComponentDemo,
};

export default componentMap;
