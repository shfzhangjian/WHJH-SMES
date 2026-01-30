/**
 * File: src/components/Common/PageLayout.jsx
 * Description: 全局页面布局 (T型) - 修复 Outlet 容器 Flex 上下文
 */
import React from 'react';
import { Layout, theme, Breadcrumb } from 'antd';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../../features/Layout/Sidebar.jsx';
import HeaderContent from '../../features/Layout/Header.jsx';
import { useAppContext } from '../../context/AppContext.jsx';

const { Header, Sider, Content } = Layout;

export default function PageLayout() {
    const { sidebarOpen, menuData } = useAppContext();
    const location = useLocation();
    const { token: { colorBgContainer } } = theme.useToken();

    const getBreadcrumbs = () => {
        const pathSnippets = location.pathname.split('/').filter((i) => i);
        const breadcrumbItems = [{ title: '首页', href: '/dashboard' }];

        if (!menuData || menuData.length === 0) {
            return breadcrumbItems.map((item, index) => ({ key: index, title: item.title }));
        }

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
            if (node) breadcrumbItems.push({ title: node.title || node.label });
        });

        return breadcrumbItems.map((item, index) => ({ key: index, title: item.title }));
    };

    return (
        <Layout style={{ minHeight: '100vh', flexDirection: 'column' }}>
            <Header style={{ padding: 0, background: colorBgContainer, height: 64, display: 'flex', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', zIndex: 20, position: 'sticky', top: 0, width: '100%' }}>
                <div className="w-full h-full"><HeaderContent /></div>
            </Header>

            <Layout style={{ flex: 1, overflow: 'hidden' }}>
                <Sider trigger={null} collapsible collapsed={!sidebarOpen} width={240} theme="light" style={{ boxShadow: '2px 0 8px 0 rgba(29,35,41,.05)', zIndex: 10, height: 'calc(100vh - 64px)', overflowY: 'auto' }}>
                    <Sidebar />
                </Sider>

                <Content
                    style={{
                        margin: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        height: 'calc(100vh - 64px)', // 强制限制 Content 高度
                        overflow: 'hidden',           // 严禁 Content 出现滚动条
                        background: '#f0f2f5'
                    }}
                >
                    {/* 面包屑：固定高度，不伸缩 */}
                    <div className="px-4 pt-4 pb-0 flex-shrink-0">
                        <Breadcrumb items={getBreadcrumbs()} />
                    </div>

                    {/* 核心修改：Outlet 容器
                      1. flex: 1 -> 占据剩余垂直空间
                      2. display: 'flex', flexDirection: 'column' -> 建立 Flex 上下文
                         这使得子组件 (OrgList) 的 height: 100% 有了明确的参考基准
                    */}
                    <div style={{
                        flex: 1,
                        display: 'flex',          // 新增
                        flexDirection: 'column',  // 新增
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
