/**
 * @file: src/features/Production/WorkOrderExecution.jsx
 * @version: v3.1.0 (Using WorkOrderExecution.css)
 * @description: 数字化生产执行工作台
 * - [Style] 使用 WorkOrderExecution.css
 * - [Process] 包含拉动式生产、过程质检、完工质检、异常与NCR、入库全流程
 */
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

// 引入 QMES 真实业务组件
import AbnormalEventDetail from '../QMES/AbnormalEventDetail';
import IqcRecordDetail from '../QMES/IqcRecordDetail';
import NonConformingDetail from '../QMES/NonConformingDetail';

// 引入专用样式表 (重命名后)
import './WorkOrderExecution.css';

// =============================================================================
// 1. 本地组件：成品/半成品入库弹窗
// =============================================================================
const WarehouseEntryModal = ({ visible, record, onClose, onSubmit }) => {
    if (!visible) return null;
    return (
        <div className="mdo-window" style={{ borderTop: '4px solid #13c2c2', width: '600px', background: '#fff' }}>
            <div className="mdo-toolbar">
                <div className="mdo-toolbar-left" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <i className="ri-inbox-archive-fill" style={{ color: '#13c2c2', fontSize: '20px' }}></i>
                    <span className="mdo-title" style={{ fontSize: '16px', fontWeight: 'bold' }}>完工入库申请 (WMS)</span>
                </div>
                <div className="mdo-toolbar-right" style={{ display: 'flex', gap: '8px' }}>
                    <button className="mdo-btn primary" style={{ backgroundColor: '#13c2c2', color: '#fff', border: 'none', padding: '6px 16px', borderRadius: '4px', cursor: 'pointer' }} onClick={onSubmit}>
                        <i className="ri-check-double-line"></i> 确认入库
                    </button>
                    <button className="mdo-btn" style={{ padding: '6px 16px', borderRadius: '4px', cursor: 'pointer', border: '1px solid #d9d9d9', background: '#fff' }} onClick={onClose}>取消</button>
                </div>
            </div>
            <div className="mdo-body" style={{ padding: '24px' }}>
                <div className="form-grid-2">
                    <div className="form-item"><label>物料名称</label><input className="std-input" value={record.productName} disabled /></div>
                    <div className="form-item"><label>入库数量</label><input className="std-input" value={record.okQty} disabled style={{ fontWeight: 'bold', color: '#13c2c2' }} /></div>
                    <div className="form-item"><label className="required">目标仓库</label><select className="std-input"><option>FG-01 成品主仓</option><option>WIP-02 线边暂存区</option></select></div>
                    <div className="form-item"><label>库位推荐</label><input className="std-input" defaultValue="A-02-14" /></div>
                    <div className="form-item"><label>批次号</label><input className="std-input" value={record.woId} disabled /></div>
                    <div className="form-item"><label>操作员</label><input className="std-input" value="User-001" disabled /></div>
                </div>
                <div className="form-item" style={{ marginTop: '16px' }}>
                    <label>备注说明</label>
                    <textarea className="std-input" style={{ height: '80px', width: '100%', border: '1px solid #d9d9d9', borderRadius: '4px' }} placeholder="包装完好，标签已贴..." />
                </div>
            </div>
        </div>
    );
};

// =============================================================================
// 2. 主组件：工作台
// =============================================================================

const WorkOrderExecution = () => {
    const navigate = useNavigate();

    // --- State Machine ---
    const [workStatus, setWorkStatus] = useState('IDLE'); // IDLE, RUNNING, PAUSED, ERROR, MATERIAL, QC
    const [currentWO, setCurrentWO] = useState(null);
    const [activeNode, setActiveNode] = useState(null);
    const [activities, setActivities] = useState([]);

    // 表单数据
    const [actualData, setActualData] = useState({ okQty: '', ngQty: 0, laborTime: 0, startTime: '--:--' });

    // 模态框控制
    const [modalConfig, setModalConfig] = useState({ type: null, data: null, subType: null });

    // 计时器引用
    const timerRef = useRef(null);

    // --- 初始化数据 ---
    useEffect(() => {
        // 模拟 API 数据加载
        const mockWO = {
            id: 'WO-20260116-009',
            productName: '新能源车规级控制器 (VCU)',
            planQty: 500,
            unit: 'PCS',
            // 工艺路线：模拟第一道工序准备开始
            route: [
                { id: 10, seq: 10, name: 'SMT 贴片', status: 'ready', wc: 'SMT-L01', qcConfig: 'IPQC' }, // IPQC: 过程首检
                { id: 20, seq: 20, name: 'DIP 插件', status: 'pending', wc: 'DIP-L03', qcConfig: 'NONE' },
                { id: 30, seq: 30, name: 'ICT 测试', status: 'pending', wc: 'TEST-01', qcConfig: 'IPQC' },
                { id: 40, seq: 40, name: 'FCT 功能测', status: 'pending', wc: 'TEST-02', qcConfig: 'IPQC' },
                { id: 50, seq: 50, name: '三防涂覆', status: 'pending', wc: 'COAT-01', qcConfig: 'NONE' },
                { id: 60, seq: 60, name: '总装包装', status: 'pending', wc: 'PACK-01', qcConfig: 'OQC' }  // OQC: 完工检
            ],
            materials: [
                { id: 1, code: 'PCB-001', name: 'PCB 主板', req: 500, used: 0, unit: 'PCS', batch: '250101-A' },
                { id: 2, code: 'IC-MCU-09', name: 'MCU 主控芯片', req: 500, used: 0, unit: 'PCS', batch: '241220-B' }
            ]
        };
        setCurrentWO(mockWO);
        setActiveNode(mockWO.route[0]);
        addActivity('<b>[系统]</b> 工单数据已下发，请确认物料后开工。', '#1890ff');

        return () => clearInterval(timerRef.current);
    }, []);

    // 计时逻辑
    useEffect(() => {
        if (workStatus === 'RUNNING') {
            timerRef.current = setInterval(() => {
                setActualData(prev => ({ ...prev, laborTime: prev.laborTime + 1 }));
            }, 60000);
        } else {
            clearInterval(timerRef.current);
        }
    }, [workStatus]);

    // --- 辅助函数 ---
    const addActivity = (text, icon = '#1890ff') => {
        setActivities(prev => [{ time: new Date().toLocaleTimeString(), text, icon }, ...prev]);
    };

    const closeModal = () => setModalConfig({ type: null, data: null, subType: null });

    // --- 业务逻辑 ---

    // 1. 开工
    const handleStart = () => {
        if (workStatus === 'PAUSED') {
            setWorkStatus('RUNNING');
            addActivity(`<b>[恢复]</b> 工序 [${activeNode.name}] 恢复生产。`, '#52c41a');
        } else {
            setWorkStatus('RUNNING');
            setActualData(prev => ({ ...prev, startTime: new Date().toLocaleTimeString().slice(0, 5) }));
            addActivity(`<b>[开工]</b> 工序 [${activeNode.name}] 正式开工。`, '#52c41a');
        }
    };

    // 2. 暂停/缺料
    const handlePause = (type = 'PAUSED') => {
        if (type === 'MATERIAL') {
            setWorkStatus('MATERIAL');
            addActivity(`<b>[安灯]</b> 呼叫物料配送 (AGV)。`, '#faad14');
        } else {
            const reason = prompt("请输入暂停原因:", "换料/休息");
            if (reason) {
                setWorkStatus('PAUSED');
                addActivity(`<b>[暂停]</b> ${reason}`, '#faad14');
            }
        }
    };

    // 3. 报异常
    const handleAbnormal = () => {
        setWorkStatus('ERROR');
        addActivity(`<b>[异常]</b> 现场触发异常申报。`, '#ff4d4f');
        setModalConfig({
            type: 'ABNORMAL',
            data: {
                id: 'NEW', // 触发新建逻辑
                type: '设备故障',
                step: activeNode.name, // 自动提取当前工序
                finder: '当前操作员',
                desc: '',
                date: new Date().toISOString().split('T')[0]
            }
        });
    };

    // 4. 过程质检 (不结束工序)
    const handleProcessQC = () => {
        addActivity(`<b>[质检]</b> 发起过程首检/巡检...`, '#722ed1');
        setModalConfig({
            type: 'IQC',
            subType: 'PROCESS', // 标记为过程检
            data: {
                id: 'NEW',
                reportNo: `IPQC-${Date.now().toString().slice(-6)}`,
                material: currentWO.productName, // 提取产品名
                batch: currentWO.id,            // 提取工单号
                qty: 5,                         // 默认抽样
                inspector: '张作业',
                status: 'DRAFT'
            }
        });
    };

    // 5. 完工申报 (可能触发 Gate QC)
    const handleFinishAttempt = () => {
        if (!actualData.okQty || Number(actualData.okQty) <= 0) {
            alert("请输入有效的合格品数量！");
            return;
        }

        // 检查是否需要完工质检
        if (activeNode.qcConfig !== 'NONE') {
            setWorkStatus('QC');
            addActivity(`<b>[质检]</b> 提交产量 ${actualData.okQty}，触发 ${activeNode.qcConfig} 门禁检验。`, '#722ed1');
            setModalConfig({
                type: 'IQC',
                subType: 'GATE', // 标记为完工检
                data: {
                    id: 'NEW',
                    reportNo: `OQC-${Date.now().toString().slice(-6)}`,
                    material: currentWO.productName,
                    batch: currentWO.id,
                    qty: actualData.okQty, // 带入报工数量
                    inspector: '张作业',
                    status: 'DRAFT'
                }
            });
        } else {
            // 无质检要求，直接下一步
            proceedToNextStep();
        }
    };

    // 6. 质检回调处理
    const handleQcSubmit = (qcData) => {
        const isPass = qcData.result === 'PASS';
        const isGate = modalConfig.subType === 'GATE';
        closeModal();

        if (isPass) {
            addActivity(`<b>[质检]</b> 检验合格 (单号: ${qcData.reportNo})。`, '#52c41a');
            if (isGate) {
                proceedToNextStep();
            } else {
                // 过程检通过，继续生产
                addActivity(`<b>[生产]</b> 过程检通过，生产继续。`, '#1890ff');
            }
        } else {
            // 不合格 -> 触发 NCR
            addActivity(`<b>[质检]</b> <span style="color:red">检验不合格</span>，自动发起 NCR。`, '#ff4d4f');
            setWorkStatus('ERROR'); // 锁定状态
            setModalConfig({
                type: 'NCR',
                data: {
                    id: 'NEW',
                    status: 'DRAFT',
                    step: activeNode.name, // 提取工序
                    name: currentWO.productName,
                    qty: qcData.ngQty || (isGate ? actualData.okQty : 1),
                    batchNo: currentWO.id,
                    desc: '检验判定不合格，请求评审。',
                    date: new Date().toISOString().split('T')[0]
                }
            });
        }
    };

    // 7. NCR 回调
    const handleNcrSubmit = (ncrData, msg) => {
        closeModal();
        addActivity(`<b>[NCR]</b> 已提交不合格处置单: ${msg}`, '#722ed1');
        // NCR 提交后通常需等待评审，此处简化为回到 ERROR 或 IDLE
    };

    // 8. 流转到下一道工序
    const proceedToNextStep = () => {
        const isLastStep = activeNode.id === currentWO.route[currentWO.route.length - 1].id;

        if (isLastStep) {
            // 最后一步 -> 入库
            setModalConfig({
                type: 'WAREHOUSE',
                data: {
                    productName: currentWO.productName,
                    okQty: actualData.okQty,
                    woId: currentWO.id
                }
            });
        } else {
            completeStepLogic();
        }
    };

    const completeStepLogic = () => {
        setWorkStatus('IDLE');
        addActivity(`<b>[完工]</b> 工序 [${activeNode.name}] 报工完成。`, '#52c41a');

        // 更新路由状态
        const newRoute = currentWO.route.map(r => r.id === activeNode.id ? { ...r, status: 'finished' } : r);
        const currentIndex = currentWO.route.findIndex(r => r.id === activeNode.id);

        if (currentIndex < currentWO.route.length - 1) {
            const nextNode = newRoute[currentIndex + 1];
            nextNode.status = 'ready'; // 拉动下一工序
            setCurrentWO({ ...currentWO, route: newRoute });
            setActiveNode(nextNode);
            addActivity(`<b>[流转]</b> 物料已拉动至下一工序: ${nextNode.name}`, '#1890ff');
        } else {
            setCurrentWO({ ...currentWO, route: newRoute, status: 'COMPLETED' });
            addActivity(`<b>[结案]</b> 工单所有工序执行完毕！`, '#52c41a');
        }

        // 重置数据
        setActualData({ okQty: '', ngQty: 0, laborTime: 0, startTime: '--:--' });
    };

    // 9. 入库回调
    const handleWarehouseSubmit = () => {
        closeModal();
        addActivity(`<b>[入库]</b> 成品已入库。`, '#13c2c2');
        completeStepLogic();
    };

    if (!currentWO) return <div style={{padding: 20}}>Loading...</div>;

    // 状态样式映射
    const getStatusClass = (s) => {
        const map = {
            'IDLE': 'status-idle', 'RUNNING': 'status-running', 'PAUSED': 'status-paused',
            'ERROR': 'status-error', 'MATERIAL': 'status-material', 'QC': 'status-qc'
        };
        return map[s] || '';
    };

    return (
        <div className="mes-workbench">

            {/* 1. Header */}
            <header className="mes-header">
                <div className="kb-stat"><label>Work Order NO.</label><span>{currentWO.id}</span></div>
                <div className="kb-stat"><label>Product Name</label><span>{currentWO.productName}</span></div>
                <div className="kb-stat"><label>Plan / Actual</label><span>{currentWO.planQty} / <span style={{color: '#52c41a'}}>{actualData.okQty || 0}</span></span></div>
                <div className="kb-status-box">
                    <div style={{fontSize:'10px', opacity:0.8, textTransform:'uppercase'}}>Current Status</div>
                    <div className={`status-tag ${getStatusClass(workStatus)} ${workStatus === 'RUNNING' ? 'pulse' : ''}`}>
                        {workStatus}
                    </div>
                </div>
            </header>

            <div className="mes-body">
                {/* 2. Sidebar (Route) */}
                <aside className="mes-sidebar">
                    <div className="sidebar-title">
                        <span>工艺路线 (Route)</span>
                        <i className="ri-node-tree" style={{color:'#1890ff'}}></i>
                    </div>
                    <div className="route-list">
                        {currentWO.route.map(node => (
                            <div key={node.id} className={`route-node ${node.status} ${activeNode?.id === node.id ? 'active' : ''}`}>
                                <div className="node-icon">
                                    {node.status === 'finished' ? <i className="ri-check-line"></i> : node.seq}
                                </div>
                                <div className="node-content">
                                    <div style={{fontWeight:'bold', color: node.status==='pending'?'#999':'#333'}}>{node.name}</div>
                                    <div style={{fontSize:'12px', color:'#999', marginTop:'4px'}}>{node.wc}</div>
                                    {node.qcConfig !== 'NONE' && <span className="qc-badge">{node.qcConfig}</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                </aside>

                {/* 3. Main Content */}
                <main className="mes-main">
                    {/* Control Bar */}
                    <div className="ctrl-bar">
                        <div style={{display:'flex', alignItems:'center'}}>
                            <span className="step-title">{activeNode.name}</span>
                            {workStatus === 'RUNNING' && <span style={{fontSize:'12px', color:'#52c41a', display:'flex', alignItems:'center', gap:'4px'}}><i className="ri-loader-4-line"></i> 生产进行中</span>}
                        </div>

                        <div className="btn-group">
                            {/* 异常按钮组 */}
                            <button className={`action-btn ${workStatus==='MATERIAL'?'btn-warning':''}`} style={{border:'1px solid #d9d9d9'}} onClick={() => handlePause('MATERIAL')}>
                                <i className="ri-truck-line"></i> {workStatus==='MATERIAL'?'物料配送中':'呼叫物料'}
                            </button>
                            <button className="action-btn btn-danger" onClick={handleAbnormal} disabled={workStatus === 'ERROR'}>
                                <i className="ri-alarm-warning-line"></i> 报异常
                            </button>

                            <div className="btn-divider"></div>

                            {/* 操作按钮组 */}
                            {workStatus === 'IDLE' && (
                                <button className="action-btn btn-primary" onClick={handleStart}>
                                    <i className="ri-play-fill"></i> 开始生产
                                </button>
                            )}

                            {workStatus === 'RUNNING' && (
                                <>
                                    <button className="action-btn btn-purple" onClick={handleProcessQC}>
                                        <i className="ri-microscope-line"></i> 过程质检
                                    </button>
                                    <button className="action-btn btn-warning" onClick={() => handlePause()}>
                                        <i className="ri-pause-circle-line"></i> 暂停
                                    </button>
                                    <button className="action-btn btn-success" onClick={handleFinishAttempt}>
                                        <i className="ri-checkbox-circle-line"></i> 完工申报
                                    </button>
                                </>
                            )}

                            {workStatus === 'PAUSED' && (
                                <button className="action-btn btn-primary" onClick={handleStart}>
                                    <i className="ri-play-fill"></i> 恢复生产
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Data Entry Card */}
                    <div className={`work-card ${workStatus === 'IDLE' ? 'disabled' : ''}`}>
                        <div className="card-title">报工录入 (Production Reporting)</div>
                        <div className="form-grid-3" style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'20px'}}>
                            <div>
                                <label className="required" style={{display:'block', marginBottom:'8px', fontWeight:'bold'}}>合格产量 (OK)</label>
                                <input className="big-input ok-qty" type="number" placeholder="0"
                                       value={actualData.okQty} onChange={e => setActualData({...actualData, okQty: e.target.value})}
                                />
                            </div>
                            <div>
                                <label style={{display:'block', marginBottom:'8px', fontWeight:'bold'}}>不合格 (NG)</label>
                                <input className="big-input ng-qty" type="number" placeholder="0"
                                       value={actualData.ngQty} onChange={e => setActualData({...actualData, ngQty: Number(e.target.value)})}
                                />
                            </div>
                            <div>
                                <label style={{display:'block', marginBottom:'8px', fontWeight:'bold'}}>本次工时 (Min)</label>
                                <input className="big-input" value={actualData.laborTime} disabled style={{background:'#f5f5f5'}} />
                            </div>
                        </div>

                        {/* BOM Consumption */}
                        <div style={{marginTop:'32px'}}>
                            <div style={{display:'flex', justifyContent:'space-between', marginBottom:'12px'}}>
                                <span style={{fontWeight:'bold', color:'#555'}}>关键物料批次追溯 (Key Material Traceability)</span>
                                <button className="status-tag status-running" style={{cursor:'pointer', border:'none'}} onClick={()=>alert('扫码成功')}>
                                    <i className="ri-qr-scan-2-line"></i> 扫码投料
                                </button>
                            </div>
                            <table style={{width:'100%', borderCollapse:'collapse', fontSize:'13px'}}>
                                <thead>
                                <tr style={{background:'#fafafa', textAlign:'left', color:'#666'}}>
                                    <th style={{padding:'10px', borderBottom:'1px solid #eee'}}>物料名称</th>
                                    <th style={{padding:'10px', borderBottom:'1px solid #eee'}}>标准用量</th>
                                    <th style={{padding:'10px', borderBottom:'1px solid #eee'}}>已投数量</th>
                                    <th style={{padding:'10px', borderBottom:'1px solid #eee'}}>当前批次 (Batch)</th>
                                </tr>
                                </thead>
                                <tbody>
                                {currentWO.materials.map(m => (
                                    <tr key={m.id}>
                                        <td style={{padding:'10px', borderBottom:'1px solid #eee'}}>{m.name}<br/><span style={{fontSize:'11px', color:'#999'}}>{m.code}</span></td>
                                        <td style={{padding:'10px', borderBottom:'1px solid #eee'}}>{m.req} {m.unit}</td>
                                        <td style={{padding:'10px', borderBottom:'1px solid #eee'}}>{m.used}</td>
                                        <td style={{padding:'10px', borderBottom:'1px solid #eee'}}>
                                            <input className="std-input" defaultValue={m.batch} style={{width:'100%', padding:'6px', border:'1px solid #d9d9d9', borderRadius:'4px'}} />
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Quick Shortcuts */}
                    <div className="shortcut-grid">
                        <div className="shortcut-card" onClick={handleAbnormal} style={{borderLeft:'4px solid #ff4d4f'}}>
                            <div className="shortcut-icon" style={{background:'#fff1f0', color:'#ff4d4f'}}><i className="ri-alarm-warning-fill"></i></div>
                            <div>
                                <div style={{fontWeight:'bold', fontSize:'16px'}}>异常事件申报</div>
                                <div style={{fontSize:'12px', color:'#999'}}>设备、品质、安全异常</div>
                            </div>
                        </div>
                        <div className="shortcut-card" onClick={() => setModalConfig({type:'NCR', data:{id:'NEW', status:'DRAFT', desc:''}})} style={{borderLeft:'4px solid #722ed1'}}>
                            <div className="shortcut-icon" style={{background:'#f9f0ff', color:'#722ed1'}}><i className="ri-file-warning-fill"></i></div>
                            <div>
                                <div style={{fontWeight:'bold', fontSize:'16px'}}>发起不合格品 (NCR)</div>
                                <div style={{fontSize:'12px', color:'#999'}}>批量不良、报废处置</div>
                            </div>
                        </div>
                    </div>
                </main>

                {/* 4. Logs */}
                <aside className="mes-logs">
                    <div className="sidebar-title">
                        <span>现场日志 (Live Logs)</span>
                        <i className="ri-history-line"></i>
                    </div>
                    <div className="log-list">
                        {activities.map((act, i) => (
                            <div key={i} className="log-item">
                                <span className="log-time">{act.time}</span>
                                <div style={{display:'flex', gap:'6px'}}>
                                    <span style={{color:act.icon, fontWeight:'bold'}}>●</span>
                                    <span dangerouslySetInnerHTML={{__html: act.text}}></span>
                                </div>
                            </div>
                        ))}
                    </div>
                </aside>
            </div>

            {/* --- Modals --- */}

            {/* 1. 异常申报 */}
            {modalConfig.type === 'ABNORMAL' && (
                <div className="modal-wrapper">
                    <AbnormalEventDetail
                        isModal={true}
                        visible={true}
                        isEditing={true}
                        record={modalConfig.data} // 自动提取的数据
                        onClose={closeModal}
                        onSubmit={(data) => {
                            addActivity(`<b>[异常]</b> 已提交异常单: ${data.type}`, '#ff4d4f');
                            closeModal();
                        }}
                    />
                </div>
            )}

            {/* 2. 质检记录 (复用组件，区分标题) */}
            {modalConfig.type === 'IQC' && (
                <div className="modal-wrapper">
                    <div className="iqr-window">
                        {/* 临时标题覆盖，用于区分过程检与完工检 */}
                        <div style={{background: modalConfig.subType === 'GATE' ? '#1890ff' : '#722ed1', color: '#fff', padding: '8px 16px', fontWeight: 'bold', fontSize:'14px'}}>
                            {modalConfig.subType === 'GATE' ? '工序完工门禁 (Gate QC)' : '过程巡检 (In-Process QC)'}
                        </div>
                        <IqcRecordDetail
                            visible={true}
                            isEditing={true}
                            record={modalConfig.data} // 自动提取的数据
                            onClose={closeModal}
                            onSubmit={handleQcSubmit}
                        />
                    </div>
                </div>
            )}

            {/* 3. 不合格品 NCR */}
            {modalConfig.type === 'NCR' && (
                <div className="modal-wrapper">
                    <div className="ncr-window" style={{maxHeight:'85vh'}}>
                        <NonConformingDetail
                            visible={true}
                            isEditing={true}
                            record={modalConfig.data} // 自动提取的数据
                            onClose={closeModal}
                            onSubmit={(data, msg) => handleNcrSubmit(data, msg)}
                        />
                    </div>
                </div>
            )}

            {/* 4. 入库 */}
            {modalConfig.type === 'WAREHOUSE' && (
                <div className="modal-wrapper">
                    <WarehouseEntryModal
                        visible={true}
                        record={modalConfig.data}
                        onClose={closeModal}
                        onSubmit={handleWarehouseSubmit}
                    />
                </div>
            )}

        </div>
    );
};

export default WorkOrderExecution;