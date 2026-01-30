/**
 * File: src/components/Common/BaseModal.jsx
 * Description: 基于 Ant Design Modal 重构的通用弹窗组件。
 * 作用：作为所有业务弹窗（如新增、编辑、详情）的统一容器。
 * Changelog:
 * - 2026-01-29 [System]: 重构为 Ant Design Modal 版本。
 * - 移除原有的 CSS 模态框实现。
 * - 统一由 Antd Modal 接管显示/隐藏 (open属性) 和遮罩逻辑。
 * - 默认 footer={null}，因为 SmartForm 自带了提交按钮。
 */

import React from 'react';
import { Modal } from 'antd';
import PropTypes from 'prop-types';

/**
 * BaseModal
 * @param {boolean} isOpen - 是否显示 (对应 Antd open)
 * @param {string} title - 弹窗标题
 * @param {Function} onClose - 关闭回调
 * @param {number|string} width - 弹窗宽度，默认 600
 * @param {ReactNode} children - 弹窗内容
 * @param {boolean} footer - 是否显示底部按钮栏 (默认 null，交由内部表单控制)
 */
export default function BaseModal({
                                      isOpen,
                                      onClose,
                                      title,
                                      children,
                                      width = 600,
                                      footer = null,
                                      ...restProps // 允许透传其他 Antd Modal 属性 (如 maskClosable, centered 等)
                                  }) {
    return (
        <Modal
            title={title}
            open={isOpen} // Antd v5 使用 open，v4 使用 visible
            onCancel={onClose}
            footer={footer}
            width={width}
            destroyOnClose // 关闭后销毁子元素，确保 Form 重置
            maskClosable={false} // 强制点击右上角或取消按钮关闭，防止误触遮罩关闭
            centered // 垂直居中显示
            {...restProps}
        >
            {children}
        </Modal>
    );
}

BaseModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    title: PropTypes.string,
    children: PropTypes.node,
    width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};
