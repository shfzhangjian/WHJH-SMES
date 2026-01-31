/**
 * File: src/components/Common/PageLayout.jsx
 * Description: 全局页面布局 (T型)
 * 调整：移除了内容区的面包屑，该功能已移至 Header。
 */
import React from 'react';
import { Layout, theme } from 'antd';
import { Outlet } from 'react-router-dom';
import Sidebar from '../../features/Layout/Sidebar.jsx';
import HeaderContent from '../../features/Layout/Header.jsx';
import { useAppContext } from '../../context/AppContext.jsx';

const { Header, Sider, Content } = Layout;

export default function PageLayout() {
    const { sidebarOpen } = useAppContext();
    const { token: { colorBgContainer } } = theme.useToken();

    return (
        <Layout style={{ minHeight: '100vh', flexDirection: 'column' }}>
            {/* 顶部 Header：现在承载了 Logo、工作台入口和面包屑 */}
            <Header style={{
                padding: 0,
                background: colorBgContainer,
                height: 64,
                display: 'flex',
                alignItems: 'center',
                zIndex: 20,
                position: 'sticky',
                top: 0,
                width: '100%'
            }}>
                <div className="w-full h-full"><HeaderContent /></div>
            </Header>

            <Layout style={{ flex: 1, overflow: 'hidden' }}>
                {/* 侧边栏 */}
                <Sider
                    trigger={null}
                    collapsible
                    collapsed={!sidebarOpen}
                    width={240}
                    theme="light"
                    style={{
                        boxShadow: '2px 0 8px 0 rgba(29,35,41,.05)',
                        zIndex: 10,
                        height: 'calc(100vh - 64px)',
                        overflowY: 'auto'
                    }}
                >
                    <Sidebar />
                </Sider>

                {/* 主内容区域 */}
                <Content
                    style={{
                        margin: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        height: 'calc(100vh - 64px)',
                        overflow: 'hidden',
                        background: '#f0f2f5'
                    }}
                >
                    {/* 核心修改：Outlet 容器
                      移除了 Breadcrumb 部分，使内容区更纯粹。
                    */}
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        padding: 0,
                        position: 'relative'
                    }}>
                        <Outlet />
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
}
