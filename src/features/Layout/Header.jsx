/**
 * File: src/features/Layout/Header.jsx
 * Description: 基于 Ant Design 的顶部导航栏 (Banner)。
 * 修复重点：
 * 1. 修复所有模块引用路径错误。
 * 2. 确保 AIAgent 组件被正确引用。
 * 3. 严格还原 Header 功能：Logo、MegaMenu、AI 助手、用户菜单。
 */

import React, { useState } from 'react';
import {
    Button,
    Avatar,
    Badge,
    Dropdown,
    Space,
    theme,
    Tooltip,
    Tag,
    Divider
} from 'antd';
import {
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    BellOutlined,
    UserOutlined,
    LogoutOutlined,
    SettingOutlined,
    QuestionCircleOutlined,
    AppstoreOutlined,
    RobotOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

// 引用 Context
import { useAppContext } from '../../context/AppContext.jsx';

// 引用 Logo (确保 assets 目录下有 logo.svg)
import logoUrl from '../../assets/logo.jpg';

// 引用 AI 组件 (注意路径：Layout 和 AIAgent 是兄弟目录)
import AIAgent from '../AIAgent/AIAgent.jsx';

export default function Header() {
    const { sidebarOpen, setSidebarOpen, user } = useAppContext();
    const navigate = useNavigate();
    const {
        token: { colorBgContainer },
    } = theme.useToken();

    // 控制 AI 窗口显示状态
    const [aiVisible, setAiVisible] = useState(false);

    const systemConfig = {
        brandName: "捷和科技 MES系统",
        version: "v8.1 Demo"
    };

    const userMenuItems = [
        {
            key: 'profile',
            label: '个人中心',
            icon: <UserOutlined />,
            onClick: () => navigate('/system/user/profile'),
        },
        {
            key: 'settings',
            label: '系统设置',
            icon: <SettingOutlined />,
        },
        {
            type: 'divider',
        },
        {
            key: 'logout',
            label: '退出登录',
            icon: <LogoutOutlined />,
            danger: true,
            onClick: () => {
                localStorage.removeItem('auth_token');
                navigate('/login');
            }
        },
    ];

    return (
        <>
            <div className="flex justify-between items-center h-full px-4 w-full bg-white shadow-sm relative z-20">
                {/* 1. 左侧品牌区 */}
                <div className="flex items-center" style={{ minWidth: 240 }}>
                    <div
                        className="flex items-center gap-3 cursor-pointer select-none"
                        onClick={() => navigate('/dashboard')}
                    >
                        <img
                            src={logoUrl}
                            alt="Logo"
                            className="h-8 w-8"
                            onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-gray-800 leading-none tracking-wide" style={{ color: '#001529' }}>
                {systemConfig.brandName}
              </span>
                            <Tag color="geekblue" bordered={false} style={{ margin: 0, transform: 'scale(0.85)', transformOrigin: 'left bottom' }}>
                                {systemConfig.version}
                            </Tag>
                        </div>
                    </div>
                </div>

                {/* 2. 中间功能区 */}
                <div className="flex-1 flex items-center px-6">
                    <Button
                        type="text"
                        icon={sidebarOpen ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        style={{ fontSize: '18px', marginRight: 16 }}
                    />

                    <Tooltip title="应用工作台">
                        <Button
                            type="text"
                            icon={<AppstoreOutlined style={{ fontSize: '18px' }} />}
                            className="flex items-center gap-2 text-gray-600 hover:text-blue-600 px-3"
                        >
                            <span className="hidden md:inline text-sm font-medium">工作台</span>
                        </Button>
                    </Tooltip>
                </div>

                {/* 3. 右侧工具栏 */}
                <div className="flex items-center">
                    <Space size="small">
                        {/* AI 助手入口 */}
                        <Tooltip title="AI 智能助手">
                            <Button
                                type="text"
                                icon={<RobotOutlined style={{ fontSize: '20px', color: '#722ed1' }} />}
                                className="flex items-center justify-center hover:bg-purple-50"
                                onClick={() => setAiVisible(!aiVisible)}
                            />
                        </Tooltip>

                        <Tooltip title="帮助文档">
                            <Button type="text" icon={<QuestionCircleOutlined style={{ fontSize: '18px' }} />} className="text-gray-500" />
                        </Tooltip>

                        <Tooltip title="消息通知">
                            <Badge count={12} overflowCount={99} size="small" offset={[-2, 2]}>
                                <Button type="text" icon={<BellOutlined style={{ fontSize: '18px' }} />} className="text-gray-500" />
                            </Badge>
                        </Tooltip>

                        <Divider type="vertical" style={{ height: 24, margin: '0 8px' }} />

                        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
                            <div className="flex items-center cursor-pointer hover:bg-gray-50 px-2 py-1 rounded transition-colors">
                                <Avatar
                                    src={user?.avatar}
                                    icon={<UserOutlined />}
                                    style={{ backgroundColor: '#1890ff', verticalAlign: 'middle' }}
                                    size="small"
                                />
                                <span className="ml-2 text-sm text-gray-700 hidden sm:block font-medium select-none">
                  {user?.name || '管理员'}
                </span>
                            </div>
                        </Dropdown>
                    </Space>
                </div>
            </div>

            {/* 渲染 AI Agent 组件 (如果组件未找到，这里会报错，所以确保 AIAgent 文件存在) */}
            {aiVisible && (
                <div style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 1000 }}>
                    <AIAgent onClose={() => setAiVisible(false)} />
                </div>
            )}
        </>
    );
}
