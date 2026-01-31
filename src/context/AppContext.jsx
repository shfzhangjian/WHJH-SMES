/**
 * File: src/context/AppContext.jsx
 * Description: 全局应用上下文。
 * 修复重点：
 * 1. 增加健壮的数据解析逻辑：无论 Mock 返回的是数组还是 { menu: [...] } 对象，都统一清洗为数组。
 * 2. 保证向下游提供的 menuData 永远是 Array 类型，彻底根除 .map/.find is not a function 错误。
 * 3. 登录校验：如果当前没有登录（无 Token）且不在登录页面，强制跳转到登录界面。
 */

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { message } from 'antd';
import { AuthService } from '../services/api/auth';
import { SystemService } from '../services/api/system';

// 1. 创建 Context
export const AppContext = createContext({});

// 2. 创建 Provider
export const AppProvider = ({ children }) => {
  // --- UI 状态 ---
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);

  // --- 业务状态 ---
  const [user, setUser] = useState(null);
  const [menuData, setMenuData] = useState([]); // 初始化为空数组，确保不白屏
  const [token, setToken] = useState(localStorage.getItem('auth_token') || '');

  // --- 核心业务逻辑 ---

  /**
   * 加载系统菜单 (数据清洗核心)
   */
  const loadMenus = useCallback(async () => {
    try {
      const res = await SystemService.getUserMenus();
      if (res.code === 200) {
        const rawData = res.data;
        let cleanMenus = [];

        // 兼容处理不同的 Mock 数据结构
        if (Array.isArray(rawData)) {
          // 情况 A: 直接返回数组
          cleanMenus = rawData;
        } else if (rawData && typeof rawData === 'object') {
          // 情况 B: 返回对象，尝试提取 menu 或 list 字段
          if (Array.isArray(rawData.menu)) {
            cleanMenus = rawData.menu;
          } else if (Array.isArray(rawData.list)) {
            cleanMenus = rawData.list;
          } else {
            // 情况 C: 可能是对象结构但没找到数组，尝试将对象本身转为数组（如果有 children）
            console.warn('[AppContext] 无法识别的菜单数据结构:', rawData);
          }
        }

        console.log('[AppContext] 菜单数据已清洗:', cleanMenus.length, '条记录');
        setMenuData(cleanMenus);
      }
    } catch (err) {
      console.error('菜单加载失败', err);
      // 出错时保持空数组，不要设为 null
      setMenuData([]);
    }
  }, []);

  /**
   * 初始化检查
   */
  useEffect(() => {
    const initApp = async () => {
      // 检查当前路径
      const isLoginPage = window.location.pathname === '/login';

      if (token) {
        try {
          // 并行加载用户信息和菜单
          const userRes = await AuthService.getCurrentUser();
          if (userRes.code === 200) {
            setUser(userRes.data);
            await loadMenus();
          } else {
            // Token 验证失败，清除并跳转
            logout();
          }
        } catch (error) {
          console.error('初始化失败，Token可能失效', error);
          logout();
        }
      } else {
        // --- 核心修改：无登录状态强制跳转 ---
        if (!isLoginPage) {
          console.log('[AppContext] 未检测到登录状态，重定向至登录页');
          window.location.href = '/login';
        }
      }
    };
    initApp();
  }, [token, loadMenus]);

  /**
   * 登录方法
   */
  const login = async (username, password) => {
    setLoading(true);
    try {
      const res = await AuthService.login(username, password);
      const { token: newToken, user: newUser } = res.data;

      setToken(newToken);
      setUser(newUser);
      localStorage.setItem('auth_token', newToken);

      // 登录成功后立即加载菜单
      await loadMenus();

      message.success(`欢迎回来，${newUser.name}`);
      return true;
    } catch (error) {
      message.error(error.message || '登录失败');
      return false;
    } finally {
      setLoading(false);
    }
  };

  /**
   * 登出方法
   */
  const logout = () => {
    AuthService.logout();
    setToken('');
    setUser(null);
    setMenuData([]);
    localStorage.removeItem('auth_token');
    // 强制跳转
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
  };

  return (
      <AppContext.Provider
          value={{
            sidebarOpen,
            user,
            menuData, // 保证是 Array
            token,
            loading,
            setSidebarOpen,
            login,
            logout,
            loadMenus
          }}
      >
        {children}
      </AppContext.Provider>
  );
};

// 3. 导出 Hook
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

export default AppContext;
