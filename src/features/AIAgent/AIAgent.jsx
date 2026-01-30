/**
 * File: src/features/AIAgent/AIAgent.jsx
 * Description: AI 智能助手组件。
 * 功能：提供一个悬浮的对话框，支持展开全屏。
 * Changelog:
 * - 2026-01-29 [System]: 确保文件存在以修复 Header 引用错误。
 */

import React, { useState } from 'react';
import { Card, Input, Button, List, Avatar, Space } from 'antd';
import {
    SendOutlined,
    CloseOutlined,
    FullscreenOutlined,
    FullscreenExitOutlined,
    RobotOutlined,
    UserOutlined
} from '@ant-design/icons';
import './AIAgent.css'; // 引用对应的样式文件

export default function AIAgent({ onClose }) {
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, type: 'bot', text: '你好！我是捷和科技的 AI 助手。请问有什么可以帮您？' }
    ]);
    const [inputValue, setInputValue] = useState('');

    const handleSend = () => {
        if (!inputValue.trim()) return;

        // 添加用户消息
        const userMsg = { id: Date.now(), type: 'user', text: inputValue };
        setMessages(prev => [...prev, userMsg]);
        setInputValue('');

        // 模拟 AI 回复
        setTimeout(() => {
            const botMsg = {
                id: Date.now() + 1,
                type: 'bot',
                text: '收到您的指令。正在查询相关数据...'
            };
            setMessages(prev => [...prev, botMsg]);
        }, 1000);
    };

    const toggleFullscreen = () => {
        setIsFullscreen(!isFullscreen);
    };

    // 动态样式：全屏 vs 悬浮窗
    const containerStyle = isFullscreen ? {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        borderRadius: 0,
        zIndex: 2000
    } : {
        width: 350,
        height: 500,
        borderRadius: 12,
        boxShadow: '0 6px 16px -8px rgba(0,0,0,0.08), 0 9px 28px 0 rgba(0,0,0,0.05), 0 12px 48px 16px rgba(0,0,0,0.03)'
    };

    return (
        <Card
            title={
                <Space>
                    <RobotOutlined style={{ color: '#722ed1' }} />
                    <span>AI Copilot</span>
                </Space>
            }
            extra={
                <Space>
                    <Button
                        type="text"
                        icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                        onClick={toggleFullscreen}
                    />
                    <Button type="text" icon={<CloseOutlined />} onClick={onClose} />
                </Space>
            }
            style={{
                display: 'flex',
                flexDirection: 'column',
                ...containerStyle
            }}
            bodyStyle={{
                flex: 1,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                padding: 0
            }}
            className="ai-agent-card"
        >
            {/* 消息列表 */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 16, background: '#f5f5f5' }}>
                <List
                    itemLayout="horizontal"
                    dataSource={messages}
                    renderItem={item => (
                        <div style={{
                            display: 'flex',
                            justifyContent: item.type === 'user' ? 'flex-end' : 'flex-start',
                            marginBottom: 16
                        }}>
                            <div style={{
                                display: 'flex',
                                flexDirection: item.type === 'user' ? 'row-reverse' : 'row',
                                alignItems: 'flex-start',
                                maxWidth: '80%'
                            }}>
                                <Avatar
                                    icon={item.type === 'user' ? <UserOutlined /> : <RobotOutlined />}
                                    style={{
                                        backgroundColor: item.type === 'user' ? '#1890ff' : '#722ed1',
                                        margin: item.type === 'user' ? '0 0 0 8px' : '0 8px 0 0'
                                    }}
                                />
                                <div style={{
                                    padding: '8px 12px',
                                    borderRadius: 8,
                                    background: item.type === 'user' ? '#1890ff' : '#fff',
                                    color: item.type === 'user' ? '#fff' : '#333',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                                }}>
                                    {item.text}
                                </div>
                            </div>
                        </div>
                    )}
                />
            </div>

            {/* 输入框 */}
            <div style={{ padding: 12, borderTop: '1px solid #f0f0f0', background: '#fff' }}>
                <Space.Compact style={{ width: '100%' }}>
                    <Input
                        placeholder="输入指令..."
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        onPressEnter={handleSend}
                    />
                    <Button type="primary" icon={<SendOutlined />} onClick={handleSend} />
                </Space.Compact>
            </div>
        </Card>
    );
}
