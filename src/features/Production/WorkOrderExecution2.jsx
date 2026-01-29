import React, { useState, useEffect, useMemo } from 'react';
import {
    Play, Pause, Square, ClipboardList, Box, Wrench, AlertTriangle,
    CheckCircle, History, ArrowRight, BarChart3, AlertOctagon,
    Package, Truck, Thermometer, Activity, XCircle, Search, Menu
} from 'lucide-react';

/**
 * 模拟数据：针对半导体精抛材料及空白掩膜版
 */
const MOCK_DATA = {
    currentUser: { name: "张工 (OP-001)", shift: "早班 A组", station: "CMP-05精加工台" },
    workOrders: [
        {
            id: "WO-20240520-001",
            productName: "CMP抛光软垫 (IC1000型)",
            productCode: "MTL-CMP-00X",
            batchNo: "BATCH-2405-A01",
            planQty: 200,
            completedQty: 45,
            status: "RUNNING", // PENDING, RUNNING, PAUSED, COMPLETED
            currentStepIndex: 2,
            priority: "HIGH",
            routing: [
                { id: 10, name: "原料配比与混合", status: "COMPLETED", operator: "李四" },
                { id: 20, name: "精密浇注模压", status: "COMPLETED", operator: "王五" },
                { id: 30, name: "CNC开槽与研磨", status: "IN_PROGRESS", type: "CRITICAL", qcRequired: true }, // 当前工序
                { id: 40, name: "超声波清洗", status: "PENDING", type: "NORMAL", qcRequired: false },
                { id: 50, name: "最终质检(FQC)", status: "PENDING", type: "QC", qcRequired: true },
                { id: 60, name: "洁净包装入库", status: "PENDING", type: "NORMAL", qcRequired: false },
            ],
            materials: [
                { name: "聚氨酯预聚体", required: "50kg", consumed: "12kg" },
                { name: "高硬度固化剂", required: "5kg", consumed: "1.2kg" }
            ]
        },
        {
            id: "WO-20240520-003",
            productName: "6025石英空白掩膜版",
            productCode: "MSK-QTZ-6025",
            batchNo: "BATCH-2405-B09",
            planQty: 50,
            completedQty: 0,
            status: "PENDING",
            currentStepIndex: 0,
            priority: "NORMAL",
            routing: [
                { id: 10, name: "基板粗抛", status: "PENDING", type: "NORMAL" },
                { id: 20, name: "双面精抛", status: "PENDING", type: "CRITICAL" },
                { id: 30, name: "清洗检测", status: "PENDING", type: "QC" }
            ],
            materials: [
                { name: "合成石英基板", required: "50pcs", consumed: "0" },
                { name: "CeO2研磨液", required: "20L", consumed: "0" }
            ]
        },
        {
            id: "WO-20240521-005",
            productName: "陶瓷吸附垫 (Vacuum Chuck)",
            productCode: "VAC-CER-200",
            batchNo: "BATCH-2405-C02",
            planQty: 10,
            completedQty: 8,
            status: "PAUSED",
            currentStepIndex: 3,
            priority: "LOW",
            routing: [
                { id: 10, name: "粉末成型", status: "COMPLETED" },
                { id: 20, name: "高温烧结", status: "COMPLETED" },
                { id: 30, name: "平面磨削", status: "COMPLETED" },
                { id: 40, name: "激光打孔", status: "PAUSED", pauseReason: "设备过热报警" },
                { id: 50, name: "出货检验", status: "PENDING" }
            ],
            materials: []
        }
    ]
};

// --- 子组件: 异常事件详情 (AbnormalEventDetail) ---
const AbnormalEventDetail = ({ isOpen, onClose, onSubmit, orderId, stepName }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="bg-red-600 px-6 py-4 flex justify-between items-center text-white">
                    <div className="flex items-center gap-2 font-bold text-lg">
                        <AlertTriangle className="h-6 w-6" />
                        <span>异常事件报告 (Andon)</span>
                    </div>
                    <button onClick={onClose} className="hover:bg-red-700 p-1 rounded"><XCircle /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div className="bg-red-50 p-3 rounded border border-red-100 text-sm text-red-800">
                        <strong>关联工单:</strong> {orderId} <br/>
                        <strong>发生工序:</strong> {stepName}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">异常类型</label>
                        <div className="grid grid-cols-3 gap-2">
                            {['设备故障', '物料异常', '工艺品质', '安全隐患', '缺料等待', '其他'].map(type => (
                                <button key={type} className="border rounded py-2 text-sm hover:bg-red-50 focus:ring-2 focus:ring-red-500 focus:border-red-500">
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">详细描述</label>
                        <textarea className="w-full border rounded-md p-2 h-24 focus:ring-red-500 focus:border-red-500" placeholder="请详细描述异常现象、发生时间及初步影响..."></textarea>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">取消</button>
                        <button onClick={() => { alert("异常已上报，并推送到班组长看板"); onSubmit(); }} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 shadow-md">
                            立即上报并呼叫
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 子组件: 质检记录详情 (IqcRecordDetail/ProcessQC) ---
const IqcRecordDetail = ({ isOpen, onClose, onSubmit, stepName, productName }) => {
    if (!isOpen) return null;

    const qcItems = [
        { item: "表面划痕检测", standard: "无明显划痕 (Visual)", type: "BOOL" },
        { item: "厚度公差", standard: "±0.05mm", type: "NUMBER", min: 1.95, max: 2.05 },
        { item: "硬度 (Shore D)", standard: "50-60", type: "NUMBER", min: 50, max: 60 },
    ];

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in slide-in-from-bottom-10 duration-200">
                <div className="bg-blue-600 px-6 py-4 flex justify-between items-center text-white">
                    <div className="flex items-center gap-2 font-bold text-lg">
                        <ClipboardList className="h-6 w-6" />
                        <span>工序过程质检 (IPQC)</span>
                    </div>
                    <button onClick={onClose} className="hover:bg-blue-700 p-1 rounded"><XCircle /></button>
                </div>
                <div className="p-6">
                    <div className="mb-4 text-sm text-gray-600 flex justify-between bg-gray-50 p-3 rounded">
                        <span>产品: <strong>{productName}</strong></span>
                        <span>工序: <strong>{stepName}</strong></span>
                    </div>

                    <table className="w-full text-sm text-left border rounded mb-4">
                        <thead className="bg-gray-100 text-gray-700 font-semibold">
                        <tr>
                            <th className="p-3 border-b">检验项目</th>
                            <th className="p-3 border-b">标准要求</th>
                            <th className="p-3 border-b">实测值</th>
                            <th className="p-3 border-b">判定</th>
                        </tr>
                        </thead>
                        <tbody>
                        {qcItems.map((q, idx) => (
                            <tr key={idx} className="border-b last:border-0 hover:bg-gray-50">
                                <td className="p-3">{q.item}</td>
                                <td className="p-3 text-gray-500">{q.standard}</td>
                                <td className="p-3">
                                    {q.type === 'NUMBER' ? (
                                        <input type="number" className="border rounded px-2 py-1 w-24" placeholder="输入数值" />
                                    ) : (
                                        <select className="border rounded px-2 py-1"><option>合格</option><option>不合格</option></select>
                                    )}
                                </td>
                                <td className="p-3"><span className="text-gray-400">待定</span></td>
                            </tr>
                        ))}
                        </tbody>
                    </table>

                    <div className="flex justify-between items-center pt-2">
                        <button className="text-red-500 text-sm font-medium hover:underline flex items-center gap-1">
                            <AlertOctagon size={16}/> 报不合格品 (NC Report)
                        </button>
                        <div className="flex gap-3">
                            <button onClick={onClose} className="px-4 py-2 border rounded-lg hover:bg-gray-50">暂存</button>
                            <button onClick={onSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md">
                                提交质检结果
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 主应用组件 ---
export default function App() {
    const [selectedOrderId, setSelectedOrderId] = useState("WO-20240520-001");
    const [orders, setOrders] = useState(MOCK_DATA.workOrders);

    // Modal States
    const [activeModal, setActiveModal] = useState(null); // 'ABNORMAL', 'QC', 'MATERIAL', 'OUTPUT', 'REPAIR'

    const currentOrder = useMemo(() =>
            orders.find(o => o.id === selectedOrderId) || orders[0]
        , [selectedOrderId, orders]);

    const currentStep = currentOrder.routing[currentOrder.currentStepIndex] || {};

    // Actions
    const handleStatusChange = (newStatus) => {
        const updatedOrders = orders.map(o => {
            if (o.id === selectedOrderId) {
                return { ...o, status: newStatus };
            }
            return o;
        });
        setOrders(updatedOrders);
    };

    const handleNextStep = () => {
        // 逻辑：如果当前是QC工序，必须先完成QC。这里简化直接跳转。
        const updatedOrders = orders.map(o => {
            if (o.id === selectedOrderId && o.currentStepIndex < o.routing.length - 1) {
                return {
                    ...o,
                    currentStepIndex: o.currentStepIndex + 1,
                    routing: o.routing.map((step, idx) =>
                        idx === o.currentStepIndex ? { ...step, status: 'COMPLETED' } :
                            idx === o.currentStepIndex + 1 ? { ...step, status: 'IN_PROGRESS' } : step
                    )
                };
            }
            return o;
        });
        setOrders(updatedOrders);
    };

    const getStatusColor = (status) => {
        switch(status) {
            case 'RUNNING': return 'bg-green-500 text-white animate-pulse';
            case 'PAUSED': return 'bg-amber-500 text-white';
            case 'COMPLETED': return 'bg-blue-500 text-white';
            default: return 'bg-gray-400 text-white';
        }
    };

    return (
        <div className="flex h-screen bg-gray-100 font-sans text-slate-800 overflow-hidden">

            {/* 1. 左侧侧边栏：工单队列 */}
            <aside className="w-80 bg-white shadow-xl flex flex-col border-r border-gray-200 z-10">
                <div className="p-5 border-b border-gray-200 bg-slate-800 text-white">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="bg-blue-500 p-1.5 rounded-lg"><Activity size={20} /></div>
                        <h1 className="font-bold text-lg tracking-wide">MES 作业看板</h1>
                    </div>
                    <div className="text-xs text-slate-400">
                        {MOCK_DATA.currentUser.shift} | {MOCK_DATA.currentUser.station}
                    </div>
                </div>

                <div className="p-4 border-b border-gray-100">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-gray-400 h-4 w-4" />
                        <input type="text" placeholder="扫描工单号 / 批次号" className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                    {orders.map(order => (
                        <div
                            key={order.id}
                            onClick={() => setSelectedOrderId(order.id)}
                            className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-md ${
                                selectedOrderId === order.id
                                    ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                                    : 'bg-white border-gray-200 hover:border-blue-300'
                            }`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className="font-mono text-xs font-bold text-slate-500">{order.id}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    order.status === 'RUNNING' ? 'bg-green-100 text-green-700' :
                                        order.status === 'PAUSED' ? 'bg-amber-100 text-amber-700' :
                                            'bg-gray-100 text-gray-600'
                                }`}>
                  {order.status === 'RUNNING' ? '生产中' : order.status === 'PAUSED' ? '暂停' : '待产'}
                </span>
                            </div>
                            <h3 className="font-bold text-sm text-slate-800 mb-1">{order.productName}</h3>
                            <div className="flex justify-between text-xs text-slate-500">
                                <span>进度: {Math.round((order.completedQty / order.planQty) * 100)}%</span>
                                <span>当前: {order.routing[order.currentStepIndex]?.name || '完成'}</span>
                            </div>
                            <div className="w-full bg-gray-200 h-1.5 rounded-full mt-2 overflow-hidden">
                                <div
                                    className="bg-blue-500 h-full rounded-full transition-all duration-500"
                                    style={{ width: `${(order.completedQty / order.planQty) * 100}%` }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </aside>

            {/* 2. 主内容区域 */}
            <main className="flex-1 flex flex-col overflow-hidden relative">

                {/* Header */}
                <header className="bg-white h-16 border-b border-gray-200 flex justify-between items-center px-6 shadow-sm z-10">
                    <div className="flex items-center gap-4">
                        <div className={`h-3 w-3 rounded-full ${orders.some(o => o.status === 'RUNNING') ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
                        <span className="font-bold text-gray-700 text-lg">
               {currentOrder.productName}
                            <span className="ml-2 text-sm font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded">
                 {currentOrder.productCode}
               </span>
             </span>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Thermometer size={18} />
                            <span>车间温度: 22.5°C</span>
                        </div>
                        <div className="text-right">
                            <div className="text-2xl font-mono font-bold text-slate-800 leading-none">09:42:15</div>
                            <div className="text-xs text-gray-400">2024-05-24 星期五</div>
                        </div>
                    </div>
                </header>

                {/* Dashboard Content */}
                <div className="flex-1 overflow-y-auto p-6 bg-slate-50">

                    {/* Top Cards: KPI & Progress */}
                    <div className="grid grid-cols-4 gap-6 mb-6">
                        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
                            <span className="text-sm text-gray-500 font-medium uppercase">生产进度 (Qty)</span>
                            <div className="flex items-end justify-between mt-2">
                                <span className="text-4xl font-bold text-blue-600">{currentOrder.completedQty}</span>
                                <span className="text-xl text-gray-400 font-medium mb-1">/ {currentOrder.planQty}</span>
                            </div>
                            <div className="w-full bg-gray-100 h-2 mt-3 rounded-full overflow-hidden">
                                <div className="bg-blue-600 h-full" style={{width: `${(currentOrder.completedQty/currentOrder.planQty)*100}%`}}></div>
                            </div>
                        </div>

                        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
                            <span className="text-sm text-gray-500 font-medium uppercase">当前工序状态</span>
                            <div className="mt-2 flex items-center gap-3">
                                <div className={`px-4 py-2 rounded-lg font-bold text-xl flex items-center gap-2 ${getStatusColor(currentOrder.status)}`}>
                                    {currentOrder.status === 'RUNNING' && <Activity className="animate-spin-slow" size={20} />}
                                    {currentOrder.status}
                                </div>
                            </div>
                            <div className="text-xs text-gray-500 mt-2">标准CT: 45min / 实际: 32min</div>
                        </div>

                        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
                            <span className="text-sm text-gray-500 font-medium uppercase">物料状态</span>
                            <div className="mt-2 space-y-2">
                                {currentOrder.materials.map((m, i) => (
                                    <div key={i} className="flex justify-between text-sm">
                                        <span className="truncate w-24" title={m.name}>{m.name}</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-gray-800 font-bold">{m.consumed}</span>
                                            <span className="text-gray-400 text-xs">/ {m.required}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button
                                onClick={() => setActiveModal('MATERIAL')}
                                className="mt-2 w-full py-1.5 text-xs font-bold text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition-colors"
                            >
                                补料 / 呼叫送料
                            </button>
                        </div>

                        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
                            <span className="text-sm text-gray-500 font-medium uppercase">良率监控 (YIELD)</span>
                            <div className="flex items-center justify-between mt-2">
                                <span className="text-4xl font-bold text-green-600">98.5%</span>
                                <BarChart3 className="text-green-200 h-10 w-10" />
                            </div>
                            <div className="text-xs text-gray-500 mt-2 flex gap-2">
                                <span className="text-red-500 font-medium">不良: 1 pcs</span>
                                <span className="text-gray-300">|</span>
                                <span>报废: 0</span>
                            </div>
                        </div>
                    </div>

                    {/* Process Route Stepper */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                        <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <History size={20} className="text-gray-500" />
                            工艺路线执行监控 (Process Routing)
                        </h3>
                        <div className="flex items-center justify-between relative px-4">
                            {/* Connector Line */}
                            <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -z-0 -translate-y-1/2"></div>

                            {currentOrder.routing.map((step, index) => {
                                const isCurrent = index === currentOrder.currentStepIndex;
                                const isCompleted = index < currentOrder.currentStepIndex;
                                const isQC = step.type === 'QC';

                                return (
                                    <div key={step.id} className="relative z-10 flex flex-col items-center group">
                                        <div
                                            className={`w-12 h-12 rounded-full flex items-center justify-center border-4 font-bold text-lg transition-all duration-300
                      ${isCompleted ? 'bg-green-500 border-green-500 text-white' :
                                                isCurrent ? (currentOrder.status === 'RUNNING' ? 'bg-white border-green-500 text-green-600 scale-110 shadow-lg' : 'bg-white border-blue-500 text-blue-600 scale-110 shadow-lg') :
                                                    'bg-white border-gray-300 text-gray-300'}`}
                                        >
                                            {isCompleted ? <CheckCircle size={24} /> : index + 1}
                                        </div>

                                        <div className={`mt-4 text-center w-32 transition-colors ${isCurrent ? 'font-bold text-slate-800' : 'text-gray-500'}`}>
                                            <div className="text-sm">{step.name}</div>
                                            {isQC && <span className="inline-block mt-1 px-2 py-0.5 bg-purple-100 text-purple-700 text-[10px] rounded font-bold">QMES质检</span>}
                                            {step.operator && <div className="text-[10px] text-gray-400 mt-1">Op: {step.operator}</div>}
                                        </div>

                                        {isCurrent && (
                                            <div className="absolute -top-10 bg-slate-800 text-white text-xs px-2 py-1 rounded shadow-lg animate-bounce">
                                                当前作业
                                                <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Core Operations Panel */}
                    <div className="grid grid-cols-3 gap-6 h-64">

                        {/* Left: Standard Operations */}
                        <div className="col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="font-bold text-gray-700 mb-4">作业控制 (Operation Control)</h3>
                            <div className="grid grid-cols-4 gap-4 h-full pb-8">

                                {currentOrder.status !== 'RUNNING' ? (
                                    <button
                                        onClick={() => handleStatusChange('RUNNING')}
                                        className="col-span-1 bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl shadow-lg flex flex-col items-center justify-center gap-2 transform active:scale-95 transition-all"
                                    >
                                        <Play size={40} fill="currentColor" />
                                        <span className="font-bold text-lg">开工 (Start)</span>
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleStatusChange('PAUSED')}
                                        className="col-span-1 bg-gradient-to-br from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl shadow-lg flex flex-col items-center justify-center gap-2 transform active:scale-95 transition-all"
                                    >
                                        <Pause size={40} fill="currentColor" />
                                        <span className="font-bold text-lg">暂停 (Pause)</span>
                                    </button>
                                )}

                                <button
                                    onClick={() => alert("打开报工界面：录入产出数量与工时")}
                                    disabled={currentOrder.status !== 'RUNNING'}
                                    className="col-span-1 bg-blue-50 border-2 border-blue-200 hover:bg-blue-100 text-blue-700 rounded-xl flex flex-col items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Package size={32} />
                                    <span className="font-bold">过程报工</span>
                                    <span className="text-xs opacity-70">Report Qty</span>
                                </button>

                                <button
                                    onClick={() => setActiveModal('QC')}
                                    disabled={currentOrder.status !== 'RUNNING' && !currentStep.qcRequired}
                                    className={`col-span-1 border-2 rounded-xl flex flex-col items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed relative
                    ${currentStep.qcRequired ? 'bg-purple-50 border-purple-300 text-purple-700 hover:bg-purple-100' : 'bg-gray-50 border-gray-200 text-gray-600'}`}
                                >
                                    {currentStep.qcRequired && <span className="absolute top-2 right-2 flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-purple-500"></span></span>}
                                    <ClipboardList size={32} />
                                    <span className="font-bold">QMES 质检</span>
                                    <span className="text-xs opacity-70">Record QC</span>
                                </button>

                                <button
                                    onClick={handleNextStep}
                                    disabled={currentOrder.status !== 'RUNNING'}
                                    className="col-span-1 bg-gray-800 hover:bg-black text-white rounded-xl flex flex-col items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <ArrowRight size={32} />
                                    <span className="font-bold">工序完工</span>
                                    <span className="text-xs opacity-70">Next Step</span>
                                </button>
                            </div>
                        </div>

                        {/* Right: Andon & Exception */}
                        <div className="col-span-1 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="font-bold text-gray-700 mb-4">辅助与异常 (Andon)</h3>
                            <div className="grid grid-cols-2 gap-4 h-full pb-8">
                                <button
                                    onClick={() => setActiveModal('ABNORMAL')}
                                    className="bg-red-50 border border-red-200 hover:bg-red-100 text-red-600 rounded-xl flex flex-col items-center justify-center gap-1 p-2"
                                >
                                    <AlertTriangle size={28} />
                                    <span className="font-bold">异常呼叫</span>
                                    <span className="text-xs text-center">品质/设备异常</span>
                                </button>

                                <button
                                    onClick={() => alert("呼叫维修人员中...通知已发送至设备部")}
                                    className="bg-orange-50 border border-orange-200 hover:bg-orange-100 text-orange-600 rounded-xl flex flex-col items-center justify-center gap-1 p-2"
                                >
                                    <Wrench size={28} />
                                    <span className="font-bold">设备报修</span>
                                    <span className="text-xs text-center">Machine Down</span>
                                </button>

                                <button
                                    onClick={() => setActiveModal('MATERIAL')}
                                    className="bg-cyan-50 border border-cyan-200 hover:bg-cyan-100 text-cyan-600 rounded-xl flex flex-col items-center justify-center gap-1 p-2"
                                >
                                    <Truck size={28} />
                                    <span className="font-bold">AGV 呼叫</span>
                                    <span className="text-xs text-center">请求送料</span>
                                </button>

                                <button className="bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-600 rounded-xl flex flex-col items-center justify-center gap-1 p-2">
                                    <Menu size={28} />
                                    <span className="font-bold">作业指导书</span>
                                    <span className="text-xs text-center">SOP/SIP</span>
                                </button>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Footer Status Bar */}
                <footer className="h-10 bg-slate-800 text-slate-300 text-xs flex items-center justify-between px-6 z-10">
                    <div className="flex gap-4">
                        <span>系统状态: 在线 (12ms)</span>
                        <span>MES版本: v3.2.1-semi</span>
                    </div>
                    <div>
                        © 2024 新型显示与半导体材料智能制造平台
                    </div>
                </footer>

                {/* --- Modals 挂载点 --- */}
                <AbnormalEventDetail
                    isOpen={activeModal === 'ABNORMAL'}
                    onClose={() => setActiveModal(null)}
                    onSubmit={() => setActiveModal(null)}
                    orderId={selectedOrderId}
                    stepName={currentStep.name}
                />

                <IqcRecordDetail
                    isOpen={activeModal === 'QC'}
                    onClose={() => setActiveModal(null)}
                    onSubmit={() => { alert("质检数据已提交至QMES系统"); setActiveModal(null); }}
                    stepName={currentStep.name}
                    productName={currentOrder.productName}
                />

                {/* 简单的物料呼叫模拟 Modal */}
                {activeModal === 'MATERIAL' && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-xl shadow-lg w-96 p-6">
                            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Box /> 呼叫物料配送</h3>
                            <p className="text-sm text-gray-600 mb-4">请选择需要配送到机台的物料：</p>
                            <div className="space-y-2 mb-4">
                                <label className="flex items-center gap-2 p-2 border rounded hover:bg-blue-50 cursor-pointer">
                                    <input type="checkbox" className="rounded text-blue-600" defaultChecked />
                                    <span className="text-sm">聚氨酯预聚体 (20kg桶装)</span>
                                </label>
                                <label className="flex items-center gap-2 p-2 border rounded hover:bg-blue-50 cursor-pointer">
                                    <input type="checkbox" className="rounded text-blue-600" />
                                    <span className="text-sm">去离子水 (DI Water)</span>
                                </label>
                            </div>
                            <div className="flex justify-end gap-2">
                                <button onClick={() => setActiveModal(null)} className="px-3 py-1.5 text-gray-600 text-sm">取消</button>
                                <button onClick={() => { alert("AGV调度指令已下发"); setActiveModal(null); }} className="px-3 py-1.5 bg-blue-600 text-white rounded text-sm">确认呼叫</button>
                            </div>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
}