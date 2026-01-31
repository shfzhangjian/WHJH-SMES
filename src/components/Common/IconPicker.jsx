/**
 * @file: src/components/Common/IconPicker.jsx
 * @description: 通用图标选择器
 * - [UI] 支持弹窗选择 UnoCSS/RemixIcon
 * - [Fix] 添加 Safelist 注释解决 UnoCSS 动态类名无法扫描导致图标不显示的问题
 */
import React, { useState } from 'react';
import { Modal, Input, Button, Empty } from 'antd';
import { SearchOutlined, AppstoreOutlined } from '@ant-design/icons';

// 常用 RemixIcon 列表 (UnoCSS 格式需要 i- 前缀)
const COMMON_ICONS = [
    'ri-home-4-line', 'ri-dashboard-line', 'ri-settings-3-line', 'ri-user-line',
    'ri-group-line', 'ri-lock-line', 'ri-shield-user-line', 'ri-menu-line',
    'ri-add-circle-line', 'ri-edit-line', 'ri-delete-bin-line', 'ri-search-line',
    'ri-file-list-3-line', 'ri-folder-3-line', 'ri-apps-line', 'ri-pie-chart-line',
    'ri-printer-line', 'ri-calendar-line', 'ri-time-line', 'ri-map-pin-line',
    'ri-shopping-cart-line', 'ri-store-3-line', 'ri-truck-line', 'ri-archive-line',
    'ri-tools-line', 'ri-hammer-line', 'ri-fire-line', 'ri-box-3-line',
    'ri-database-2-line', 'ri-server-line', 'ri-cloud-line', 'ri-wifi-line',
    'ri-notification-3-line', 'ri-mail-line', 'ri-message-3-line', 'ri-chat-smile-3-line',
    'ri-money-dollar-circle-line', 'ri-vip-diamond-line', 'ri-gift-line', 'ri-coupon-line',
    'ri-rocket-2-line', 'ri-flight-takeoff-line', 'ri-global-line', 'ri-translate-2-line',
    'ri-organization-chart', 'ri-node-tree', 'ri-macbook-line', 'ri-route-line',
    'ri-alarm-warning-line', 'ri-stack-line', 'ri-download-2-line', 'ri-upload-2-line',
    'ri-shield-check-line', 'ri-file-search-line', 'ri-microscope-line', 'ri-close-circle-line',
    'ri-link-m', 'ri-tools-fill', 'ri-shape-line', 'ri-openai-line', 'ri-building-3-line',
    'ri-brain-line', 'ri-book-read-line', 'ri-user-settings-line', 'ri-menu-add-line'
];

const IconPicker = ({ value, onChange }) => {
    const [visible, setVisible] = useState(false);
    const [keyword, setKeyword] = useState('');

    const handleSelect = (icon) => {
        onChange(icon);
        setVisible(false);
    };

    const filteredIcons = COMMON_ICONS.filter(icon =>
        icon.toLowerCase().includes(keyword.toLowerCase())
    );

    // 渲染图标项
    const renderIconItem = (icon) => {
        const iconClass = icon.startsWith('ri-') ? `i-${icon}` : icon;

        return (
            <div
                key={icon}
                className={`
                    flex flex-col items-center justify-center p-2 rounded cursor-pointer transition-colors
                    hover:bg-blue-50 border border-transparent hover:border-blue-200
                    ${value === icon ? 'bg-blue-100 border-blue-300 text-blue-600' : 'text-gray-600'}
                `}
                onClick={() => handleSelect(icon)}
                title={icon}
            >
                <i className={`${iconClass} text-2xl mb-1 inline-block`} />
            </div>
        );
    };

    const currentIconClass = value && value.startsWith('ri-') ? `i-${value}` : value;

    return (
        <>
            <div className="flex gap-2">
                <Input
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="图标类名"
                    prefix={
                        value ?
                            <i className={`${currentIconClass} text-lg text-blue-500 inline-block`} /> :
                            <AppstoreOutlined style={{color: '#ccc'}} />
                    }
                    allowClear
                />
                <Button onClick={() => setVisible(true)} icon={<SearchOutlined />}>
                    选择
                </Button>
            </div>

            <Modal
                title="选择图标"
                open={visible}
                onCancel={() => setVisible(false)}
                footer={null}
                width={620}
                bodyStyle={{ padding: '16px' }}
                destroyOnClose
            >
                <div className="mb-4">
                    <Input
                        placeholder="搜索图标..."
                        prefix={<SearchOutlined style={{ color: '#ccc' }} />}
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        allowClear
                    />
                </div>

                <div className="h-[360px] overflow-y-auto border border-gray-100 rounded p-2">
                    {filteredIcons.length > 0 ? (
                        <div className="grid grid-cols-8 gap-2">
                            {filteredIcons.map(renderIconItem)}
                        </div>
                    ) : (
                        <Empty description="未找到匹配图标" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    )}
                </div>
            </Modal>
        </>
    );
};

export default IconPicker;

/**
 * UNO-CSS SAFELIST (DO NOT REMOVE)
 * 这段注释是为了让 UnoCSS 扫描器能够检测到这些动态拼接的图标类名并生成 CSS
 * * i-ri-home-4-line i-ri-dashboard-line i-ri-settings-3-line i-ri-user-line
 * i-ri-group-line i-ri-lock-line i-ri-shield-user-line i-ri-menu-line
 * i-ri-add-circle-line i-ri-edit-line i-ri-delete-bin-line i-ri-search-line
 * i-ri-file-list-3-line i-ri-folder-3-line i-ri-apps-line i-ri-pie-chart-line
 * i-ri-printer-line i-ri-calendar-line i-ri-time-line i-ri-map-pin-line
 * i-ri-shopping-cart-line i-ri-store-3-line i-ri-truck-line i-ri-archive-line
 * i-ri-tools-line i-ri-hammer-line i-ri-fire-line i-ri-box-3-line
 * i-ri-database-2-line i-ri-server-line i-ri-cloud-line i-ri-wifi-line
 * i-ri-notification-3-line i-ri-mail-line i-ri-message-3-line i-ri-chat-smile-3-line
 * i-ri-money-dollar-circle-line i-ri-vip-diamond-line i-ri-gift-line i-ri-coupon-line
 * i-ri-rocket-2-line i-ri-flight-takeoff-line i-ri-global-line i-ri-translate-2-line
 * i-ri-organization-chart i-ri-node-tree i-ri-macbook-line i-ri-route-line
 * i-ri-alarm-warning-line i-ri-stack-line i-ri-download-2-line i-ri-upload-2-line
 * i-ri-shield-check-line i-ri-file-search-line i-ri-microscope-line i-ri-close-circle-line
 * i-ri-link-m i-ri-tools-fill i-ri-shape-line i-ri-openai-line i-ri-building-3-line
 * i-ri-brain-line i-ri-book-read-line i-ri-user-settings-line i-ri-menu-add-line
 */
