/**
 * File: src/main.jsx
 * Description: 项目入口文件。负责 React 根节点挂载、全局样式引入以及 Ant Design 全局配置（ConfigProvider）。
 * Changelog:
 * - 2026-01-29 [System]: 初始化 Ant Design 配置，引入 zhCN 中文包和 Reset 样式。
 * - 2026-01-29 [System]: 引入 UnoCSS 样式 'virtual:uno.css'。
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import App from './App.jsx'
// 引入 Antd 的重置样式
import 'antd/dist/reset.css'
// 引入 UnoCSS 虚拟样式库
import 'virtual:uno.css'
import './styles/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        {/* ConfigProvider 用于全局配置 Antd，设置中文语言包和默认主题属性 */}
        <ConfigProvider locale={zhCN}>
            <App />
        </ConfigProvider>
    </React.StrictMode>,
)
