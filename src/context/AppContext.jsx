/**
 * @file: src/context/AppContext.jsx
 * @version: v8.3 Demo (Fix Navigation)
 * @description: 修复导航路径可能变为 [object Object] 的问题，增加参数校验
 */
import React, { createContext, useState, useEffect } from 'react';
import { fetchMenuData, loginAPI } from '../services/api.js';

export const AppContext = createContext();

// 演示专用模拟账号 (捷和科技 8大角色)
const MOCK_USERS = {
  'plan01': { name: '李计划', role: 'PLANNER', roleName: '计划员', dept: '生产计划部', avatar: '👨‍💼' },
  'melt01': { name: '张熔炼', role: 'OPERATOR', roleName: '熔炼工', dept: '溶解车间', avatar: '👷' },
  'cast01': { name: '王班长', role: 'LEADER', roleName: '压铸班长', dept: '压铸车间', avatar: '👷‍♂️' },
  'op_cnc': { name: '刘机加', role: 'OPERATOR', roleName: '机加操作工', dept: '机加车间', avatar: '🔧' },
  'qc01':   { name: '赵质检', role: 'QC', roleName: 'IPQC', dept: '质量部', avatar: '👩‍🔬' },
  'wh01':   { name: '孙仓管', role: 'WAREHOUSE', roleName: '仓管主管', dept: '仓储物流部', avatar: '📦' },
  'mgr01':  { name: '钱经理', role: 'MANAGER', roleName: '生产总监', dept: '总经办', avatar: '🤵' },
  'eng01':  { name: '吴专家', role: 'ENGINEER', roleName: '工艺工程师', dept: '工艺部', avatar: '👓' },
  'admin':  { name: '系统管理员', role: 'ADMIN', roleName: '管理员', dept: 'IT部', avatar: '🛡️' }
};

export const AppProvider = ({ children }) => {
  // --- 基础状态 ---
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // --- 导航状态 ---
  const [activePath, setActivePath] = useState('/dashboard/main');
  const [activePage, setActivePage] = useState('运营指挥舱');
  const [activeMenu, setActiveMenu] = useState('dashboard');

  // 面包屑栈
  const [breadcrumbStack, setBreadcrumbStack] = useState([]);

  // UI 状态
  const [isMegaMenuOpen, setMegaMenuOpen] = useState(false);
  const [isAIOpen, setAIOpen] = useState(false);

  // 数据缓存
  const [menuData, setMenuData] = useState([]);
  const [favorites, setFavorites] = useState(['工单管理', '全局监控']);

  // 系统品牌配置
  const systemTitle = "芜湖捷和智能制造执行系统";
  const systemSubtitle = "JIEHE TECH Manufacturing Execution System";

  // 初始化检查
  useEffect(() => {
    const initApp = async () => {
      try {
        const storedUser = localStorage.getItem('currentUser');
        const token = localStorage.getItem('token');

        if (storedUser && token) {
          const userObj = JSON.parse(storedUser);
          setCurrentUser(userObj);
          setIsAuthenticated(true);

          // 加载菜单
          try {
            const response = await import('../data/menu.json');
            setMenuData(response.menu || []);
          } catch (e) {
            console.error("Menu load failed", e);
            setMenuData([]);
          }
        }
      } catch (e) {
        console.error("Init failed:", e);
        localStorage.clear();
      } finally {
        setIsLoading(false);
      }
    };
    initApp();
  }, []);

  // 登录逻辑
  const login = async (u, p) => {
    setIsLoading(true);
    try {
      // 1. 检查演示账号
      if (MOCK_USERS[u]) {
        await new Promise(r => setTimeout(r, 600)); // 模拟延迟
        const mockUser = {
          id: u,
          username: u,
          ...MOCK_USERS[u],
          token: 'mock-token-' + Date.now()
        };

        // 加载菜单
        const menuRes = await import('../data/menu.json');

        // 设置状态
        setCurrentUser(mockUser);
        setMenuData(menuRes.menu || []);
        setIsAuthenticated(true);

        // 持久化
        localStorage.setItem('currentUser', JSON.stringify(mockUser));
        localStorage.setItem('token', mockUser.token);

        // 强制重置 URL，防止之前的错误 hash 残留
        const defaultPath = '/dashboard/main';
        setActivePath(defaultPath);
        window.location.hash = `#${defaultPath}`;

        return { success: true, user: mockUser };
      }

      // 2. 默认失败
      throw new Error('用户不存在');

    } catch (err) {
      console.error(err);
      return { success: false, message: '登录失败: 账号或密码错误' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.clear();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setMenuData([]);
    window.location.hash = '#/';
  };

  // 路由跳转辅助 - 增加类型安全检查
  const navigate = (path, pageName) => {
    // 防止 path 是对象导致 URL 变成 [object Object]
    if (typeof path !== 'string') {
      console.error("Invalid path passed to navigate:", path);
      // 尝试提取 path 属性，如果传入的是对象
      if (path && typeof path === 'object' && path.path) {
        path = path.path;
      } else {
        return; // 无法处理，直接返回
      }
    }

    setActivePath(path);
    if (pageName) setActivePage(pageName);
    window.location.hash = `#${path}`;
  };

  // 兼容性 Toggle 方法
  const toggleMegaMenu = (val) => setMegaMenuOpen(prev => typeof val === 'boolean' ? val : !prev);
  const toggleAIPanel = (val) => setAIOpen(prev => typeof val === 'boolean' ? val : !prev);

  const toggleFavorite = (item) => {
    const name = typeof item === 'string' ? item : item.label;
    setFavorites(prev => prev.includes(name) ? prev.filter(i => i!==name) : [...prev, name]);
  };

  const value = {
    systemTitle, systemSubtitle,
    currentUser, setCurrentUser,
    isAuthenticated, loading: isLoading,
    login, logout,

    activeMenu, setActiveMenu,
    activePage, activePath, navigate,
    breadcrumbStack, setBreadcrumbStack,

    menuData, setMenuData,
    favorites, toggleFavorite,

    isMegaMenuOpen, toggleMegaMenu,
    isAIOpen,
    toggleAIPanel,
    toggleAIOpen: toggleAIPanel,
    setAIOpen
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
