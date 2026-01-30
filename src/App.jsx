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
                            <Route index element={<Navigate to="/dashboard/main" replace />} />

                            {/* 动态渲染业务路由 */}
                            {allRoutes.map((route) => {
                                const Component = componentMap[route.component];
                                // 处理路径前缀：移除开头的 / 以适配嵌套路由
                                const path = route.path.startsWith('/') ? route.path.substring(1) : route.path;

                                // 核心修复：如果找不到组件，渲染错误提示而不是返回 null
                                // 这样可以避免直接掉进 404，帮助定位是路径问题还是组件映射问题
                                const element = Component ? <Component /> : (
                                    <div className="p-8">
                                        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded relative shadow-sm" role="alert">
                                            <strong className="font-bold block mb-1">组件加载失败 (Component Not Found)</strong>
                                            <span className="block mb-2">
                        路由路径: <code className="bg-red-100 px-1 rounded">{route.path}</code>
                      </span>
                                            <span className="block">
                        目标组件: <strong>{route.component}</strong>
                        <span className="text-sm opacity-75 ml-2">(未在 src/router/componentMap.jsx 中定义)</span>
                      </span>
                                        </div>
                                    </div>
                                );

                                console.log(`[App] 渲染路由: path="${path}" component="${route.component}" found=${!!Component}`);

                                return (
                                    <Route
                                        key={route.path}
                                        path={path}
                                        element={element}
                                    />
                                );
                            })}

                            {/* 404 页面 */}
                            <Route path="*" element={
                                <div className="p-12 flex flex-col items-center justify-center text-gray-400">
                                    <h1 className="text-4xl font-bold mb-4">404</h1>
                                    <p>抱歉，页面未找到</p>
                                    <p className="text-xs mt-2 text-gray-300">当前路径: {window.location.pathname}</p>
                                </div>
                            } />
                        </Route>
                    </Routes>
                </BrowserRouter>
            </SimulationProvider>
        </AppProvider>
    );
}

export default App;
