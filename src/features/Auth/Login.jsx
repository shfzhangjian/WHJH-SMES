/**
 * File: src/features/Auth/Login.jsx
 * Description: 基于 Ant Design + UnoCSS 重构的登录页面。
 * 升级点：
 * 1. 使用 Antd Form 实现用户名密码校验。
 * 2. 接入 AppContext.login 方法，调用 Service 层进行登录。
 * 3. 采用现代化左右分栏布局：左侧品牌图，右侧登录框。
 * Changelog:
 * - 2026-01-29 [System]: 重构为 Ant Design 版本。
 */

import React, { useState } from 'react';
import { Form, Input, Button, Checkbox, message, theme } from 'antd';
import { UserOutlined, LockOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext.jsx';

// 引入 logo 图片 (使用原项目资源)
import logoUrl from '../../assets/logo.jpg';

export default function Login() {
    const navigate = useNavigate();
    const { login } = useAppContext();
    const [loading, setLoading] = useState(false);

    const { token: { colorPrimary } } = theme.useToken();

    const onFinish = async (values) => {
        setLoading(true);
        // 调用 Context 中的 login 方法 (它内部会调用 AuthService)
        const success = await login(values.username, values.password);
        if (success) {
            navigate('/dashboard/main');
        } else {
            // login 方法内部已经处理了 message.error，这里只需要停止 loading
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen w-full flex bg-gray-50">
            {/* 左侧：品牌展示区 (在移动端隐藏) */}
            <div
                className="hidden lg:flex lg:w-1/2 relative bg-cover bg-center items-center justify-center"
                style={{
                    // 使用深蓝色渐变背景，模拟工业科技感
                    background: `linear-gradient(135deg, #001529 0%, #003a8c 100%)`
                }}
            >
                <div className="z-10 text-white text-center p-12">
                    <div className="mb-8 flex justify-center">
                        <img src={logoUrl} alt="Logo" className="h-20 w-auto"/>
                    </div>
                    <h1 className="text-4xl font-bold mb-6 tracking-wide">捷和科技智能制造执行系统</h1>
                    <p className="text-lg opacity-80 max-w-md mx-auto leading-relaxed">
                        连接人、机、料、法、环，构建捷和科技透明化数字工厂。
                    </p>
                    {/* 装饰性元素 */}
                    <div className="mt-12 flex justify-center gap-4 opacity-60">
                        <div className="px-4 py-2 border border-white/30 rounded-full text-sm">实时监控</div>
                        <div className="px-4 py-2 border border-white/30 rounded-full text-sm">质量追溯</div>
                        <div className="px-4 py-2 border border-white/30 rounded-full text-sm">智能排产</div>
                    </div>
                </div>
                {/* 背景纹理 (可选) */}
                <div className="absolute inset-0 bg-black/10"></div>
            </div>

            {/* 右侧：登录表单区 */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
                <div className="w-full max-w-md bg-white p-8 sm:p-12 rounded-2xl shadow-xl border border-gray-100">
                    <div className="mb-10 text-center lg:text-left">
                        <h2 className="text-3xl font-bold text-gray-800 mb-2">欢迎登录</h2>
                        <p className="text-gray-500">请输入您的账号和密码访问系统</p>
                    </div>

                    <Form
                        name="login_form"
                        initialValues={{ remember: true, username: 'admin' }} // 方便演示预填
                        onFinish={onFinish}
                        layout="vertical"
                        size="large"
                    >
                        <Form.Item
                            name="username"
                            rules={[{ required: true, message: '请输入用户名!' }]}
                        >
                            <Input
                                prefix={<UserOutlined className="text-gray-400" />}
                                placeholder="用户名 (admin)"
                            />
                        </Form.Item>

                        <Form.Item
                            name="password"
                            rules={[{ required: true, message: '请输入密码!' }]}
                        >
                            <Input.Password
                                prefix={<LockOutlined className="text-gray-400" />}
                                placeholder="密码 (123)"
                            />
                        </Form.Item>

                        <div className="flex justify-between items-center mb-6">
                            <Form.Item name="remember" valuePropName="checked" noStyle>
                                <Checkbox>记住我</Checkbox>
                            </Form.Item>
                            <a className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                                忘记密码?
                            </a>
                        </div>

                        <Form.Item>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                className="w-full h-12 text-base font-medium rounded-lg"
                                style={{ background: colorPrimary }}
                            >
                                登 录
                            </Button>
                        </Form.Item>
                    </Form>

                    <div className="mt-8 text-center text-sm text-gray-400">
                        <SafetyCertificateOutlined className="mr-1" /> 安徽学府科技 · 技术支持
                    </div>
                </div>
            </div>
        </div>
    );
}
