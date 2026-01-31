/**
 * File: src/features/Layout/Header.jsx
 * Description: 顶部导航栏。
 * 修复与调整：
 * 1. 逻辑优化：当处于“门户桌面”（工作台）时，不显示后续面包屑路径（避免冗余）。
 * 2. 保持工作台与面包屑去图标化，仅保留纯文字。
 * 3. 增强分隔逻辑：在“工作台”后及路径项间使用 UnoCSS 图标 (i-ri-arrow-right-s-line) 分割。
 * 4. 功能完整性：还原个人信息与系统设置 Modal，保留 logo.jpg 本地引用。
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
    Divider,
    Breadcrumb,
    Modal,
    Descriptions,
    Form,
    Input,
    Switch,
    message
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
    RobotOutlined,
    MailOutlined,
    PhoneOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';

// 引用 Context
import { useAppContext } from '../../context/AppContext.jsx';

// 【严格保留】本地 Logo 引用
import logoUrl from '../../assets/logo.jpg';

// 引用 AI 组件
import AIAgent from '../AIAgent/AIAgent.jsx';

export default function Header() {
    const { sidebarOpen, setSidebarOpen, user, menuData } = useAppContext();
    const navigate = useNavigate();
    const location = useLocation();
    const { token: { colorPrimary } } = theme.useToken();

    // --- 状态控制：对话框显示 ---
    const [aiVisible, setAiVisible] = useState(false);
    const [profileVisible, setProfileVisible] = useState(false);
    const [settingsVisible, setSettingsVisible] = useState(false);

    const systemConfig = {
        brandName: "捷和科技智能制造执行系统",
        version: "v8.1 Demo"
    };

    // --- 纯文字面包屑计算逻辑 ---
    const getBreadcrumbs = () => {
        // 【核心变更】如果当前已经在“门户桌面”（工作台），则不显示后续的路径，防止“工作台 > 门户桌面”这种重复显示
        if (location.pathname === '/dashboard/main' || location.pathname === '/' || location.pathname === '/dashboard') {
            return [];
        }

        const pathSnippets = location.pathname.split('/').filter((i) => i);
        const breadcrumbItems = [];
        if (!menuData || menuData.length === 0) return [];

        let currentPath = '';
        const findNodeByPath = (list, path) => {
            for (const item of list) {
                if (item.path === path) return item;
                if (item.children && item.children.length > 0) {
                    const found = findNodeByPath(item.children, path);
                    if (found) return found;
                }
                if (item.groups) {
                    for(const g of item.groups) {
                        if(g.items) {
                            const foundItem = g.items.find(i => i.path === path);
                            if(foundItem) return foundItem;
                        }
                    }
                }
            }
            return null;
        };

        pathSnippets.forEach((snippet) => {
            currentPath += `/${snippet}`;
            const node = findNodeByPath(menuData, currentPath);
            if (node) {
                breadcrumbItems.push({
                    title: (
                        <span className="text-gray-700 text-sm font-normal">
                            {node.title || node.label}
                        </span>
                    )
                });
            }
        });
        return breadcrumbItems;
    };

    // 用户菜单点击处理
    const handleUserMenuClick = ({ key }) => {
        if (key === 'profile') {
            setProfileVisible(true);
        } else if (key === 'settings') {
            setSettingsVisible(true);
        } else if (key === 'logout') {
            Modal.confirm({
                title: '确认退出',
                content: '确定要退出当前系统吗？',
                onOk: () => {
                    localStorage.removeItem('auth_token');
                    navigate('/login');
                }
            });
        }
    };

    const userMenuItems = [
        { key: 'profile', label: '个人信息', icon: <UserOutlined /> },
        { key: 'settings', label: '系统设置', icon: <SettingOutlined /> },
        { type: 'divider' },
        { key: 'logout', label: '退出登录', icon: <LogoutOutlined />, danger: true },
    ];

    const breadcrumbs = getBreadcrumbs();

    return (
        <>
            <div className="flex justify-between items-center h-full px-4 w-full bg-white shadow-sm relative z-20 border-b border-gray-100">
                {/* 1. 左侧品牌区 */}
                <div className="flex items-center" style={{ minWidth: 240 }}>
                    <div
                        className="flex items-center gap-3 cursor-pointer select-none"
                        onClick={() => navigate('/dashboard/main')}
                    >
                        <img
                            src={logoUrl}
                            alt="Logo"
                            className="h-8 w-8"
                            onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        <div className="flex items-baseline gap-2">
                            <span className="text-lg font-bold text-gray-800 leading-none tracking-wide" style={{ color: '#001529' }}>
                                {systemConfig.brandName}
                            </span>
                            <Tag color="geekblue" bordered={false} style={{ margin: 0, transform: 'scale(0.8)', transformOrigin: 'left center' }}>
                                {systemConfig.version}
                            </Tag>
                        </div>
                    </div>
                </div>

                {/* 2. 中间功能区：开关 -> 工作台 -> 分隔图标 -> 面包屑 */}
                <div className="flex-1 flex items-center px-4 overflow-hidden">
                    <Button
                        type="text"
                        icon={sidebarOpen ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        style={{ fontSize: '16px', marginRight: 8 }}
                    />

                    <Divider type="vertical" style={{ height: 20, margin: '0 12px' }} />

                    <div className="flex items-center overflow-hidden">
                        <Tooltip title="返回门户桌面">
                            <Button
                                type="text"
                                className="flex items-center gap-2 text-blue-600 hover:bg-blue-50 transition-all px-2"
                                onClick={() => navigate('/dashboard/main')}
                            >
                                <span className="text-sm font-semibold">工作台</span>
                            </Button>
                        </Tooltip>

                        {/* 只有在非首页路径下，才在工作台文字后显示分隔图标 */}
                        {breadcrumbs.length > 0 && (
                            <i className="i-ri-arrow-right-s-line text-gray-400 text-lg mx-1 flex items-center" />
                        )}

                        <div className="hidden sm:block">
                            <Breadcrumb
                                // 面包屑层级之间的分隔图标（UnoCSS）
                                separator={<i className="i-ri-arrow-right-s-line text-gray-400 text-lg mx-1 flex items-center" />}
                                items={breadcrumbs}
                                className="flex items-center"
                            />
                        </div>
                    </div>
                </div>

                {/* 3. 右侧工具栏 */}
                <div className="flex items-center">
                    <Space size="middle">
                        <Tooltip title="AI 智能助手">
                            <Button
                                type="text"
                                icon={<RobotOutlined style={{ fontSize: '20px', color: '#722ed1' }} />}
                                className="flex items-center justify-center hover:bg-purple-50"
                                onClick={() => setAiVisible(!aiVisible)}
                            />
                        </Tooltip>

                        <Badge count={12} size="small" offset={[-2, 2]}>
                            <Button type="text" icon={<BellOutlined style={{ fontSize: '18px' }} />} className="text-gray-500" />
                        </Badge>

                        <Divider type="vertical" style={{ height: 24, margin: '0 8px' }} />

                        <Dropdown
                            menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
                            placement="bottomRight"
                            arrow
                        >
                            <div className="flex items-center cursor-pointer hover:bg-gray-50 px-2 py-1 rounded transition-colors">
                                <Avatar
                                    src={user?.avatar}
                                    icon={<UserOutlined />}
                                    style={{ backgroundColor: colorPrimary }}
                                    size="small"
                                />
                                <span className="ml-2 text-sm text-gray-700 hidden md:block font-medium select-none">
                                    {user?.name || '管理员'}
                                </span>
                            </div>
                        </Dropdown>
                    </Space>
                </div>
            </div>

            {/* --- 个人信息对话框 --- */}
            <Modal
                title="个人信息"
                open={profileVisible}
                onCancel={() => setProfileVisible(false)}
                footer={[
                    <Button key="close" onClick={() => setProfileVisible(false)}>关闭</Button>,
                    <Button key="edit" type="primary">修改资料</Button>
                ]}
                width={500}
            >
                <div className="flex flex-col items-center py-4 mb-6 bg-gray-50 rounded-lg">
                    <Avatar size={80} src={user?.avatar} icon={<UserOutlined />} style={{ backgroundColor: colorPrimary }} />
                    <h3 className="mt-4 text-xl font-bold">{user?.name || '管理员'}</h3>
                    <p className="text-gray-500">所属部门：生产工程部 / 数字化科</p>
                </div>
                <Descriptions column={1} bordered size="small">
                    <Descriptions.Item label="账号名称">admin</Descriptions.Item>
                    <Descriptions.Item label="联系电话"><PhoneOutlined /> 138-xxxx-8888</Descriptions.Item>
                    <Descriptions.Item label="电子邮箱"><MailOutlined /> admin@jhmes.com</Descriptions.Item>
                    <Descriptions.Item label="角色权限">超级管理员、排产专家</Descriptions.Item>
                    <Descriptions.Item label="最后登录">2026-01-31 09:12</Descriptions.Item>
                </Descriptions>
            </Modal>

            {/* --- 系统设置对话框 --- */}
            <Modal
                title="系统偏好设置"
                open={settingsVisible}
                onCancel={() => setSettingsVisible(false)}
                onOk={() => {
                    message.success('设置已保存');
                    setSettingsVisible(false);
                }}
                width={450}
            >
                <Form layout="horizontal" labelCol={{ span: 8 }} wrapperCol={{ span: 14 }} className="mt-4">
                    <Form.Item label="暗黑模式" valuePropName="checked">
                        <Switch size="small" />
                    </Form.Item>
                    <Form.Item label="多页签模式" valuePropName="checked" initialValue={true}>
                        <Switch size="small" />
                    </Form.Item>
                    <Form.Item label="消息通知推送">
                        <Switch size="small" defaultChecked />
                    </Form.Item>
                </Form>
            </Modal>

            {/* AI Agent */}
            {aiVisible && (
                <div style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 1000 }}>
                    <AIAgent onClose={() => setAiVisible(false)} />
                </div>
            )}
        </>
    );
}
