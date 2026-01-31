// uno.config.ts
import { defineConfig, presetIcons, presetUno } from 'unocss'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// --- 自动化逻辑：从 menu.json 读取图标 ---
let safeIcons: string[] = []

try {
    // 1. 定位 menu.json 文件路径
    // process.cwd() 通常是项目根目录
    const menuPath = resolve(process.cwd(), 'src/data/menu.json')

    // 2. 读取并解析文件
    const content = readFileSync(menuPath, 'utf-8')
    const menuData = JSON.parse(content)

    // 3. 递归提取所有 icon 字段
    const scanIcons = (list: any[]) => {
        if (!Array.isArray(list)) return

        list.forEach(item => {
            // 提取当前项的 icon
            if (item.icon) {
                // 如果是 ri- 开头，自动加上 i- 前缀适配 UnoCSS
                const iconClass = item.icon.startsWith('ri-') ? `i-${item.icon}` : item.icon
                safeIcons.push(iconClass)
            }

            // 递归遍历可能的子结构 (适配你的 menu.json 结构: groups, items)
            if (item.groups) scanIcons(item.groups)
            if (item.items) scanIcons(item.items)
            if (item.children) scanIcons(item.children)
        })
    }

    if (menuData.menu) {
        scanIcons(menuData.menu)
    }

    // 4. 去重
    // @ts-ignore
    safeIcons = [...new Set(safeIcons)]
    console.log(`[UnoCSS] 自动加载了 ${safeIcons.length} 个菜单图标到白名单`)

} catch (e) {
    console.warn('[UnoCSS] 警告: 无法自动读取 menu.json，图标可能无法显示。请检查 src/data/menu.json 是否存在。', e)
}

export default defineConfig({
    presets: [
        presetUno(),
        presetIcons({
            // 可以在这里统一调整图标大小
            scale: 1.2,
            // 如果在内网环境无法下载图标，可以配置 cdn
            // cdn: 'https://esm.sh/'
        }),
    ],
    // 最终的白名单 = 自动扫描的图标 + 代码里写死的默认图标
    safelist: [
        ...safeIcons,
        // MenuPicker.jsx 逻辑中用到的默认 fallback 图标
        'i-ri-apps-line',
        'i-ri-folder-3-line',
        'i-ri-file-list-line'
    ]
})
