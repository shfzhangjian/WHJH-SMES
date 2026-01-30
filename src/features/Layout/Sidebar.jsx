/**
 * File: src/features/Layout/Sidebar.jsx
 * Description: 侧边导航栏。
 * 修复重点：
 * 1. 【Bug修复】添加 width transition 解决收缩时的瞬间跳动。
 * 2. 【Bug修复】收缩时允许子菜单 (Popup) 正常弹出。
 * 3. 严格适配 menu.json 的分组结构和 ri-* 图标。
 */

import React, { useEffect, useState, useMemo } from 'react';
import { Menu, Spin } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    Home, Database, Network, Calendar, Box, Workflow, Settings,
    Rocket, FileText, CalendarCheck, Flame, Hammer, Wrench,
    Monitor, Route, AlertTriangle, Store, Layers, Clock,
    Download, Upload, ShieldCheck, FileSearch, Microscope,
    XCircle, Link, PenTool, Shapes, Server, Cpu, Building,
    MessageCircle, Brain, BookOpen, UserCog, Shield, MenuSquare,
    Grid, LayoutDashboard, Briefcase
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext.jsx';

// Remix Icon 映射表
const IconMap = {
    'ri-home-4-line': <Home size={16} />,
    'ri-computer-line': <LayoutDashboard size={16} />,
    'ri-task-line': <Briefcase size={16} />,
    'ri-database-2-line': <Database size={16} />,
    'ri-organization-chart': <Network size={16} />,
    'ri-calendar-event-line': <Calendar size={16} />,
    'ri-box-3-line': <Box size={16} />,
    'ri-node-tree': <Workflow size={16} />,
    'ri-settings-4-line': <Settings size={16} />,
    'ri-rocket-2-line': <Rocket size={16} />,
    'ri-file-list-3-line': <FileText size={16} />,
    'ri-calendar-todo-line': <CalendarCheck size={16} />,
    'ri-fire-line': <Flame size={16} />,
    'ri-hammer-line': <Hammer size={16} />,
    'ri-tools-line': <Wrench size={16} />,
    'ri-macbook-line': <Monitor size={16} />,
    'ri-route-line': <Route size={16} />,
    'ri-alarm-warning-line': <AlertTriangle size={16} />,
    'ri-store-3-line': <Store size={16} />,
    'ri-stack-line': <Layers size={16} />,
    'ri-time-line': <Clock size={16} />,
    'ri-download-2-line': <Download size={16} />,
    'ri-upload-2-line': <Upload size={16} />,
    'ri-shield-check-line': <ShieldCheck size={16} />,
    'ri-file-search-line': <FileSearch size={16} />,
    'ri-microscope-line': <Microscope size={16} />,
    'ri-close-circle-line': <XCircle size={16} />,
    'ri-link-m': <Link size={16} />,
    'ri-tools-fill': <PenTool size={16} />,
    'ri-shape-line': <Shapes size={16} />,
    'ri-server-line': <Server size={16} />,
    'ri-openai-line': <Cpu size={16} />,
    'ri-building-3-line': <Building size={16} />,
    'ri-chat-smile-3-line': <MessageCircle size={16} />,
    'ri-brain-line': <Brain size={16} />,
    'ri-book-read-line': <BookOpen size={16} />,
    'ri-settings-3-line': <Settings size={16} />,
    'ri-user-settings-line': <UserCog size={16} />,
    'ri-shield-user-line': <Shield size={16} />,
    'ri-menu-add-line': <MenuSquare size={16} />
};

export default function Sidebar() {
    const location = useLocation();
    const navigate = useNavigate();
    const { sidebarOpen, menuData, loading } = useAppContext();

    const [selectedKeys, setSelectedKeys] = useState([]);
    const [openKeys, setOpenKeys] = useState([]);

    // 转换菜单数据
    const menuItems = useMemo(() => {
        let safeMenuData = [];
        if (Array.isArray(menuData)) {
            safeMenuData = menuData;
        } else if (menuData && typeof menuData === 'object') {
            if (Array.isArray(menuData.menu)) safeMenuData = menuData.menu;
            else if (Array.isArray(menuData.list)) safeMenuData = menuData.list;
        }

        return safeMenuData.map(moduleItem => {
            const moduleKey = moduleItem.id || moduleItem.path;

            const subMenu = {
                key: moduleKey,
                icon: IconMap[moduleItem.icon] || <Grid size={16} />,
                label: moduleItem.title,
                children: []
            };

            if (moduleItem.groups && Array.isArray(moduleItem.groups)) {
                moduleItem.groups.forEach((group) => {
                    // 使用 type: 'group' 来创建分组，不可折叠，仅作为标题
                    const groupNode = {
                        type: 'group',
                        label: group.title,
                        children: []
                    };

                    if (group.items && Array.isArray(group.items)) {
                        groupNode.children = group.items.map(item => ({
                            key: item.path,
                            label: item.label,
                            icon: IconMap[item.icon]
                        }));
                    }

                    if (groupNode.children.length > 0) {
                        subMenu.children.push(groupNode);
                    }
                });
            }
            else if (moduleItem.children && Array.isArray(moduleItem.children)) {
                subMenu.children = moduleItem.children.map(child => ({
                    key: child.path || child.id,
                    label: child.title || child.label,
                    icon: IconMap[child.icon]
                }));
            }

            return subMenu;
        });
    }, [menuData]);

    // 路由高亮
    useEffect(() => {
        const pathname = location.pathname;
        setSelectedKeys([pathname]);

        // 仅在展开时自动打开菜单，收缩时让 Antd 自动处理
        if (sidebarOpen) {
            let currentData = Array.isArray(menuData) ? menuData : (menuData?.menu || []);

            const findParentKey = (list) => {
                for (const item of list) {
                    if (item.groups) {
                        for (const group of item.groups) {
                            if (group.items && group.items.some(i => i.path === pathname)) {
                                return item.id || item.path;
                            }
                        }
                    }
                    if (item.children && item.children.some(c => c.path === pathname)) {
                        return item.id || item.path;
                    }
                }
                return null;
            };

            const parentKey = findParentKey(currentData);
            if (parentKey && !openKeys.includes(parentKey)) {
                setOpenKeys(prev => [...prev, parentKey]);
            }
        } else {
            // 收缩时清空 openKeys，防止弹出位置计算错误
            setOpenKeys([]);
        }
    }, [location.pathname, menuData, sidebarOpen]);

    const handleMenuClick = ({ key }) => {
        navigate(key);
    };

    const handleOpenChange = (keys) => {
        setOpenKeys(keys);
    };

    return (
        <div
            className="h-full flex flex-col bg-white border-r border-gray-100"
            style={{
                // 使用 CSS transition 实现平滑收缩
                width: sidebarOpen ? 240 : 80,
                transition: 'width 0.2s cubic-bezier(0.2, 0, 0, 1) 0s',
                overflowX: 'hidden' // 隐藏收缩时的文字溢出
            }}
        >
            <div className="flex-1 overflow-y-auto custom-scrollbar py-2">
                {loading && (!menuItems || menuItems.length === 0) ? (
                    <div className="flex justify-center mt-10">
                        <Spin size="small" />
                    </div>
                ) : (
                    <Menu
                        mode="inline"
                        selectedKeys={selectedKeys}
                        openKeys={openKeys}
                        onOpenChange={handleOpenChange}
                        onClick={handleMenuClick}
                        items={menuItems}
                        inlineCollapsed={!sidebarOpen}
                        style={{ borderRight: 0 }}
                    />
                )}
            </div>

            {/* 底部版权 - 增加过渡效果 */}
            <div
                className="p-4 text-xs text-gray-400 text-center border-t border-gray-100 bg-gray-50/30 whitespace-nowrap overflow-hidden"
                style={{
                    opacity: sidebarOpen ? 1 : 0,
                    transition: 'opacity 0.2s ease-in-out'
                }}
            >
                <div>© 2026 捷和科技</div>
            </div>
        </div>
    );
}
