/**
 * File: src/App.jsx
 * Description: 应用根组件。
 * 修复：
 * 1. 优化路由渲染逻辑：当组件在 componentMap 中未找到时，不再静默跳过（导致404），
 * 而是渲染一个显眼的错误提示框，方便调试。
 * 2. 增加路由注册的控制台日志，方便核对。
 */
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// 引入 Provider (移除 .jsx 后缀)
import { AppProvider } from './context/AppContext';
import { SimulationProvider } from './context/SimulationContext';

// 引入布局和页面 (移除 .jsx 后缀)
import PageLayout from './components/Common/PageLayout';
import Login from './features/Auth/Login';

// 引入组件映射 (移除 .jsx 后缀)
import componentMap from './router/componentMap';

// 引入各模块路由 (移除 .js 后缀，让 Vite/Bundler 自动解析)
import * as dashboardModule from './features/Dashboard/dashboard.routes';
import * as productionModule from './features/Production/production.routes';
import * as qmsModule from './features/QMES/qms.routes';
import * as businessModule from './features/Business/biz.routes';
import * as planningModule from './features/Planning/planning.routes';
import * as taskModule from './features/TaskCenter/task.routes';
import * as systemModule from './features/System/system.routes';
import * as demoModule from './features/demo/demo.routes';

function App() {
    /**
     * 路由提取辅助函数
     * 自动从模块中提取路由数组，兼容不同的导出方式
     */
    const extractRoutes = (mod, moduleName) => {
        if (!mod) {
            console.warn(`[App] 模块 ${moduleName} 为空`);
            return [];
        }

        let routes = [];
        // 1. 优先检查 default export 是否为数组
        if (mod.default && Array.isArray(mod.default)) {
            routes = mod.default;
        }
        // 2. 检查是否有 'routes' 命名的导出且为数组 (常见习惯)
        else if (mod.routes && Array.isArray(mod.routes)) {
            routes = mod.routes;
        }
        // 3. 遍历模块的所有导出，返回发现的第一个数组
        else {
            const values = Object.values(mod);
            for (const val of values) {
                if (Array.isArray(val)) {
                    routes = val;
                    break;
                }
            }
        }

        if (routes.length > 0) {
            console.log(`[App] 从 ${moduleName} 提取到 ${routes.length} 个路由`);
        } else {
            console.warn(`[App] 未从 ${moduleName} 提取到任何路由`);
        }

        return routes;
    };

    // 合并所有路由
    const allRoutes = [
        ...extractRoutes(dashboardModule, 'dashboardModule'),
        ...extractRoutes(productionModule, 'productionModule'),
        ...extractRoutes(qmsModule, 'qmsModule'),
        ...extractRoutes(businessModule, 'businessModule'),
        ...extractRoutes(planningModule, 'planningModule'),
        ...extractRoutes(taskModule, 'taskModule'),
        ...extractRoutes(systemModule, 'systemModule'),
        ...extractRoutes(demoModule, 'demoModule')
    ];

    // 调试：在控制台打印所有已注册的路由，方便核对 path 是否与 menu.json 一致
    console.log('[App] 最终注册路由表:', allRoutes);

    return (
        <AppProvider>
            <SimulationProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/login" element={<Login />} />

                        <Route path="/" element={<PageLayout />}>
                            {/* 1. 根路径默认跳转 */}
                            <Route index element={<Navigate to="/dashboard/main" replace />} />

                            {/* 2. 兼容性调整：如果有人跳转到 /dashboard，也重定向到 /dashboard/main */}
                            <Route path="dashboard" element={<Navigate to="/dashboard/main" replace />} />

                            {/* 动态渲染业务路由 */}
                            {allRoutes.map((route) => {
                                const Component = componentMap[route.component];
                                const path = route.path.startsWith('/') ? route.path.substring(1) : route.path;
                                const element = Component ? <Component /> : <div className="p-8">组件未定义: {route.component}</div>;

                                return <Route key={route.path} path={path} element={element} />;
                            })}

                            <Route path="*" element={<div className="p-20 text-center text-gray-400">404 页面未找到</div>} />
                        </Route>
                    </Routes>
                </BrowserRouter>
            </SimulationProvider>
        </AppProvider>
    );
}

export default App;
