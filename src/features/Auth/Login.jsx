/**
 * @file: src/features/Auth/Login.jsx
 * @version: v8.2 Demo (Jiehe Tech)
 * @description: 捷和科技演示登录页 - 修复潜在的 Context 调用问题
 */

import React, { useState, useContext } from 'react';
import { AppContext } from '../../context/AppContext.jsx';
import { User, Lock, Loader2, ChevronDown } from 'lucide-react';
import logoImg from '../../assets/logo.jpg';
import '../../styles/login.css';

// 演示角色配置
const DEMO_ROLES = [
    { key: '', name: '--- 请选择演示账号 ---', role: '', desc: '' },
    { key: 'plan01', name: '李计划', role: '计划员', desc: '生产排程与全局监控' },
    { key: 'melt01', name: '张熔炼', role: '熔炼工', desc: '投料与铝汤配送' },
    { key: 'cast01', name: '王班长', role: '压铸班长', desc: '开工互锁与报工' },
    { key: 'op_cnc', name: '刘机加', role: '操作工', desc: '机加赋码与流转' },
    { key: 'qc01',   name: '赵质检', role: 'IPQC',   desc: '过程质量检验' },
    { key: 'wh01',   name: '孙仓管', role: '仓管主管', desc: '出入库与预警' },
    { key: 'mgr01',  name: '钱经理', role: '生产总监', desc: '经营决策与AI调度' },
    { key: 'eng01',  name: '吴专家', role: '工程师', desc: '工艺与知识库' },
    { key: 'admin',  name: '管理员', role: '系统管理', desc: '系统配置与维护' },
];

const Login = () => {
    // 确保从 Context 中获取 loading 状态，避免重复点击
    const { login, loading } = useContext(AppContext);
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [errorMsg, setErrorMsg] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        if (!formData.username || !formData.password) {
            setErrorMsg('请输入账号和密码');
            return;
        }

        try {
            const res = await login(formData.username, formData.password);
            if (!res.success) {
                setErrorMsg(res.message);
            }
        } catch (error) {
            console.error("Login execution error:", error);
            setErrorMsg("系统错误，请重试");
        }
    };

    const handleSelectChange = (e) => {
        const selectedKey = e.target.value;
        if (selectedKey) {
            setFormData({ username: selectedKey, password: '123' });
        } else {
            setFormData({ username: '', password: '' });
        }
    };

    return (
        <div className="login-container" style={{
            backgroundImage: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh'
        }}>
            <div className="login-content" style={{
                background: '#fff', padding: '40px', borderRadius: '12px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.1)', width: '420px', maxWidth: '90%'
            }}>
                {/* Header */}
                <div className="login-header" style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                        <img src={logoImg} alt="Logo" style={{ width: '48px', height: '48px', borderRadius: '4px', marginRight: '12px' }} />
                        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#333', margin: 0 }}>捷和科技 MES系统</h1>
                    </div>
                    <p style={{ color: '#666', fontSize: '12px', margin: 0 }}>JIEHE TECH Manufacturing Execution System</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    {errorMsg && (
                        <div style={{
                            background: '#fff2f0', border: '1px solid #ffccc7', color: '#ff4d4f',
                            padding: '8px 12px', borderRadius: '4px', marginBottom: '16px', fontSize: '13px'
                        }}>
                            {errorMsg}
                        </div>
                    )}

                    {/* 快速选择下拉框 */}
                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <div style={{ position: 'relative' }}>
                            <select
                                className="form-select"
                                onChange={handleSelectChange}
                                value={formData.username}
                                style={{
                                    width: '100%', padding: '10px 10px 10px 12px', borderRadius: '4px',
                                    border: '1px dashed #1890ff', outline: 'none', fontSize: '14px',
                                    backgroundColor: '#f0f7ff', color: '#1890ff', cursor: 'pointer',
                                    appearance: 'none'
                                }}
                            >
                                {DEMO_ROLES.map(role => (
                                    <option key={role.key} value={role.key}>
                                        {role.name} {role.role ? `(${role.role})` : ''} {role.desc ? `- ${role.desc}` : ''}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={16} color="#1890ff" style={{ position: 'absolute', right: '12px', top: '12px', pointerEvents: 'none' }} />
                        </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: '16px' }}>
                        <div style={{ position: 'relative' }}>
                            <User size={18} color="#999" style={{ position: 'absolute', left: '12px', top: '10px' }} />
                            <input
                                type="text"
                                className="form-input"
                                placeholder="用户名 / 工号"
                                value={formData.username}
                                onChange={e => setFormData({...formData, username: e.target.value})}
                                style={{
                                    width: '100%', padding: '10px 10px 10px 36px', borderRadius: '4px',
                                    border: '1px solid #d9d9d9', outline: 'none', fontSize: '14px'
                                }}
                            />
                        </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: '24px' }}>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} color="#999" style={{ position: 'absolute', left: '12px', top: '10px' }} />
                            <input
                                type="password"
                                className="form-input"
                                placeholder="密码 (默认 123)"
                                value={formData.password}
                                onChange={e => setFormData({...formData, password: e.target.value})}
                                style={{
                                    width: '100%', padding: '10px 10px 10px 36px', borderRadius: '4px',
                                    border: '1px solid #d9d9d9', outline: 'none', fontSize: '14px'
                                }}
                            />
                        </div>
                    </div>

                    <button type="submit" disabled={loading} style={{
                        width: '100%', padding: '10px', background: '#1890ff', color: '#fff',
                        border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer',
                        fontSize: '16px', fontWeight: '500', display: 'flex', justifyContent: 'center', alignItems: 'center'
                    }}>
                        {loading ? <Loader2 className="animate-spin" size={20} /> : '登 录 系 统'}
                    </button>
                </form>

                {/* Footer */}
                <div style={{ marginTop: '30px', textAlign: 'center', fontSize: '12px', color: '#bbb' }}>
                    © 2026 捷和科技 (JieHe Tech)
                </div>
            </div>
        </div>
    );
};

export default Login;
