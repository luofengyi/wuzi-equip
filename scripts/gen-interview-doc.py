# -*- coding: utf-8 -*-
"""生成 wuzi-equip 面试与迁移总结 Word 文档"""

from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement


def set_cell_shading(cell, color_hex: str):
    shading = OxmlElement('w:shd')
    shading.set(qn('w:fill'), color_hex)
    shading.set(qn('w:val'), 'clear')
    cell._tc.get_or_add_tcPr().append(shading)


def add_heading(doc, text, level=1):
    h = doc.add_heading(text, level=level)
    for run in h.runs:
        run.font.name = '微软雅黑'
        run._element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
    return h


def add_para(doc, text, bold=False, indent=0):
    p = doc.add_paragraph()
    if indent:
        p.paragraph_format.left_indent = Cm(indent)
    run = p.add_run(text)
    run.font.name = '微软雅黑'
    run._element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
    run.font.size = Pt(11)
    if bold:
        run.bold = True
    return p


def add_bullet(doc, text, level=0):
    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.left_indent = Cm(0.5 + level * 0.5)
    run = p.add_run(text)
    run.font.name = '微软雅黑'
    run._element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
    run.font.size = Pt(11)


def add_table(doc, headers, rows):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = 'Table Grid'
    hdr_cells = table.rows[0].cells
    for i, h in enumerate(headers):
        hdr_cells[i].text = h
        set_cell_shading(hdr_cells[i], 'D9E2F3')
        for p in hdr_cells[i].paragraphs:
            for r in p.runs:
                r.bold = True
                r.font.name = '微软雅黑'
                r._element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
    for ri, row in enumerate(rows):
        for ci, val in enumerate(row):
            table.rows[ri + 1].cells[ci].text = str(val)
            for p in table.rows[ri + 1].cells[ci].paragraphs:
                for r in p.runs:
                    r.font.name = '微软雅黑'
                    r._element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
                    r.font.size = Pt(10)
    doc.add_paragraph()
    return table


def build_doc():
    doc = Document()
    doc.styles['Normal'].font.name = '微软雅黑'
    doc.styles['Normal']._element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
    doc.styles['Normal'].font.size = Pt(11)

    # 封面标题
    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    tr = title.add_run('物资-设备编码管理系统（wuzi-equip）\n迁移总结与面试技术文档')
    tr.bold = True
    tr.font.size = Pt(22)
    tr.font.name = '微软雅黑'
    tr._element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
    tr.font.color.rgb = RGBColor(0x34, 0x7B, 0xBA)

    sub = doc.add_paragraph()
    sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sr = sub.add_run('Vue 2 → Vue 3 + Vite + TypeScript 迁移实践')
    sr.font.size = Pt(14)
    sr.font.name = '微软雅黑'
    sr._element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')

    doc.add_paragraph()

    # ========== 第一部分 ==========
    add_heading(doc, '一、迁移与联调问题修复总结', 1)

    add_heading(doc, '1.1 技术栈迁移概览', 2)
    add_table(doc,
        ['维度', '迁移前', '迁移后'],
        [
            ['框架', 'Vue 2.5 + Vue CLI 4', 'Vue 3.5 + Vite 6'],
            ['UI 库', 'Element UI 2', 'Element Plus 2'],
            ['状态管理', 'Vuex', 'Pinia'],
            ['路由', 'vue-router 3', 'vue-router 4'],
            ['语言', 'JavaScript', 'TypeScript（入口/路由/API/工具）'],
            ['构建工具', 'Webpack', 'Vite'],
        ])
    add_para(doc, '选型理由：Vite 开发冷启动与 HMR 更快，与 Vue 3 生态一致；生产构建基于 Rollup，配置更简洁。')

    add_heading(doc, '1.2 白屏 / 页面无法加载', 2)

    add_para(doc, '问题 A：整站白屏（process is not defined）', bold=True)
    add_bullet(doc, '现象：访问 localhost 页面完全空白')
    add_bullet(doc, '原因：迁移后仍保留 request.js、config.js；Vite 默认先解析 .js，加载了 process.env.VUE_APP_BASE_API')
    add_bullet(doc, '修复：删除旧 .js 文件；统一使用 import.meta.env.VITE_*；vite.config 配置 extensions 让 .ts 优先')

    add_para(doc, '问题 B：路由循环依赖', bold=True)
    add_bullet(doc, '链路：router → Layout → Sidebar → router')
    add_bullet(doc, '修复：抽出 router/menu.ts 仅存菜单元数据，Sidebar 只引用 menu.ts')

    add_para(doc, '问题 C：/machine/analysStep 白屏', bold=True)
    add_bullet(doc, '报错：props.render is not a function')
    add_bullet(doc, '原因：el-carousel 在 Vue 3 + Element Plus 下不兼容')
    add_bullet(doc, '修复：改为步骤按钮 + v-if 切换子页面；修正 $refs 安全调用')

    add_heading(doc, '1.3 构建失败问题', 2)
    add_table(doc,
        ['错误信息', '原因', '修复方案'],
        [
            ['Could not resolve preAnalyse', 'Vite 需显式 .vue 后缀', '补全 import 路径'],
            ['default is not exported by xlsx', 'ESM 无 default 导出', 'import * as XLSX from "xlsx"'],
            ['addRules is not exported', '误导入不存在的 API', '删除错误 import'],
        ])

    add_heading(doc, '1.4 文档解析页拖拽区样式错乱', 2)
    add_bullet(doc, '原因：left-box 写了 height: 30px；Element Plus 无 .el-upload-dragger 默认样式；布局 height: 15% 不合理')
    add_bullet(doc, '修复：新增 upload-dragger.less；upload-toolbar 左右布局（360×120 拖拽区）；图标改为 UploadFilled')

    add_heading(doc, '1.5 其他注意事项', 2)
    add_bullet(doc, '开发端口被占用时会自动切换，以终端 Local 地址为准')
    add_bullet(doc, '修改代码后需重启 npm run dev 并 Ctrl+F5 强刷')
    add_bullet(doc, '::v-deep 弃用警告不影响运行，可逐步改为 :deep()')
    add_bullet(doc, '主包约 1.3MB，可按路由懒加载与 manualChunks 优化')

    doc.add_page_break()

    # ========== 第二部分 ==========
    add_heading(doc, '二、项目介绍（面试开场）', 1)
    add_para(doc,
        '物资-设备编码管理系统：面向核电场景，对工程文档中的物资编码、设备编码进行自动识别、'
        '校验、分类、查询与规则配置。前端负责文件上传、解析进度展示、结果查询与管理员规则维护。')

    add_heading(doc, '2.1 技术栈', 2)
    add_para(doc, 'Vue 3 + @vue/compat + TypeScript + Vite 6 + Element Plus + Pinia + Vue Router 4 + Axios + Less')
    add_para(doc, '辅助库：vue-upload-component、xlsx、js-cookie、file-saver')
    add_para(doc, '构建插件：unplugin-auto-import、unplugin-vue-components（Element Plus 按需）')

    add_heading(doc, '2.2 为何使用 @vue/compat？', 2)
    add_para(doc,
        '大量页面依赖 vue-upload-component@2.8.22（面向 Vue 2）。@vue/compat 在 MODE 2 下可渐进迁移，'
        '避免一次性重写全部上传逻辑，降低迁移风险与工期。')

    add_heading(doc, '2.3 项目目录结构', 2)
    structure = """src/
├── main.ts              # 入口、compat 配置、Pinia、Element Plus
├── router/
│   ├── index.ts         # 路由实例 + 懒加载
│   └── menu.ts          # 菜单配置（解循环依赖）
├── layout/              # 顶栏 + 侧栏 + keep-alive
├── stores/app.ts        # 侧边栏状态（Cookie 持久化）
├── api/wuzi.ts          # 物资接口
├── api/machine.ts       # 设备接口
├── utils/request.ts     # Axios 封装
├── views/wuzi/          # 物资业务页
├── views/machine/       # 设备业务页
├── views/admin/         # 管理员页面
└── assets/css/          # 全局样式、上传拖拽样式"""
    p = doc.add_paragraph()
    r = p.add_run(structure)
    r.font.name = 'Consolas'
    r.font.size = Pt(9)

    add_heading(doc, '2.4 核心业务模块', 2)

    add_para(doc, '物资编码模块（/wuzi/*）', bold=True)
    add_table(doc,
        ['页面', '功能说明'],
        [
            ['文档解析', '拖拽/选择文件批量上传，自定义 submitUpload，展示解析进度'],
            ['文件查询', '按编码查询，支持 Excel 导出（xlsx）'],
            ['查看总表', '汇总结果分页查询'],
            ['日志管理', '操作日志查看'],
            ['管理员-单独上传', '管理员专用上传通道'],
            ['管理员-逐步解析', '分步解析流程（物资侧）'],
            ['管理员-正则规则配置', '规则 CRUD、批量导入'],
        ])

    add_para(doc, '设备编码模块（/machine/*）', bold=True)
    add_table(doc,
        ['页面', '功能说明'],
        [
            ['文档解析', '同物资，接口前缀 /equip'],
            ['文档分类', '按规则对文档分类'],
            ['文档目录', '分类目录树管理'],
            ['文件查询/总表/日志', '同物资能力'],
            ['逐步解析', '预解析 → 解析 → 文件标记 三阶段'],
            ['正则规则解释', '规则表达式生成与解释'],
            ['分类规则配置', '设备分类规则维护'],
            ['阈值配置', '相似度阈值配置'],
        ])

    doc.add_page_break()

    add_heading(doc, '三、架构设计（高频面试题）', 1)

    add_heading(doc, '3.1 路由如何组织？', 2)
    add_bullet(doc, '两大模块 WuziRoutes、MachineRoutes，共用 Layout 布局')
    add_bullet(doc, '子路由懒加载：() => import("@/views/...")')
    add_bullet(doc, 'meta.keepAlive 控制页面缓存')
    add_bullet(doc, '菜单与路由分离：menu.ts 供 Sidebar，避免循环依赖')

    add_heading(doc, '3.2 状态管理', 2)
    add_bullet(doc, 'Pinia 替代 Vuex，管理侧边栏展开/折叠')
    add_bullet(doc, 'js-cookie 持久化 sidebarStatus')
    add_bullet(doc, '业务数据多在页面 Options API 的 data 中，未全局化')

    add_heading(doc, '3.3 请求层封装', 2)
    add_bullet(doc, 'baseURL：import.meta.env.VITE_APP_BASE_API')
    add_bullet(doc, '响应拦截直接返回 res.data（业务体）')
    add_bullet(doc, '开发代理：/api、/analysis、/upload、/query → localhost:8102')
    add_bullet(doc, '上传接口 Content-Type: multipart/form-data')

    add_heading(doc, '3.4 文件上传实现', 2)
    add_bullet(doc, '第三方 vue-upload-component：多文件、文件夹、拖拽、进度')
    add_bullet(doc, '自定义上传：:custom-action="submitUpload"，FormData + XMLHttpRequest')
    add_bullet(doc, '全局 upload-dragger.less 补齐 Element Plus 缺失的拖拽样式')

    add_heading(doc, '3.5 为何选 Vite 而非 Webpack？', 2)
    add_table(doc,
        ['对比项', 'Vite', 'Webpack (Vue CLI)'],
        [
            ['开发启动', '原生 ESM，秒级', '全量打包，较慢'],
            ['HMR', '极快', '相对慢'],
            ['配置复杂度', '简单', '较重'],
            ['Vue 3 支持', '官方默认', '需额外配置'],
        ])

    add_heading(doc, '3.6 Vue 2 → 3 语法改造清单', 2)
    add_table(doc,
        ['Vue 2 / Element UI', 'Vue 3 / Element Plus'],
        [
            ['slot-scope', '#default="scope"'],
            ['visible.sync', 'v-model'],
            ['el-submenu', 'el-sub-menu'],
            ['::v-deep', ':deep()'],
            ['process.env.VUE_APP_*', 'import.meta.env.VITE_*'],
            ['new Vue() / Vuex', 'createApp() / Pinia'],
            ['import XLSX from "xlsx"', 'import * as XLSX from "xlsx"'],
        ])

    add_heading(doc, '3.7 设备逐步解析流程', 2)
    add_para(doc, '流程：预解析(preAnalyse) → 解析(Analysing) → 文件标记(Marked)')
    add_bullet(doc, '每步：筛选文件 → 开始执行 → 轮询进度接口 → 表格展示')
    add_bullet(doc, '关键 API：reqAnalyseFiles、excutePreProcess、queryPreProcess、excuteAnaProcess、excuteHighlightProcess')
    add_bullet(doc, '管理员密码前端校验（生产环境应改为后端鉴权）')

    doc.add_page_break()

    add_heading(doc, '四、面试常见追问与参考答法', 1)

    qa_list = [
        ('Pinia 和 Vuex 有什么区别？',
         'Pinia 无 mutations、TypeScript 友好、模块无需嵌套命名空间、API 更简洁。本项目仅用 Pinia 管理侧边栏状态，足够轻量。'),
        ('Vue Router 4 相比 3 有哪些变化？',
         '使用 createRouter + createWebHistory；通配符路由改为 /:pathMatch(.*)*；移除部分废弃 API。'),
        ('如何保证大文件上传？',
         '配置 timeout: 600000、多线程 :thread="3"、支持取消；管理员接口 timeout: 0。生产可补充分片上传。'),
        ('Excel 导出如何实现？',
         '使用 xlsx 库：XLSX.utils.table_to_book 将 DOM 表格转工作簿，XLSX.writeFile 触发下载。'),
        ('@vue/compat 是什么？',
         'Vue 3 提供的兼容构建，可模拟 Vue 2 行为（MODE: 2），让旧组件先运行再逐步改造。'),
        ('遇到过什么技术难点？',
         '① 白屏：旧 request.js 被优先加载；② 循环依赖：抽 menu.ts；③ Carousel 崩溃：改步骤切换；④ 上传样式：补全局 Less。'),
        ('如果继续优化会怎么做？',
         '① 上传组件替换为 Element Plus Upload，去掉 compat；② 页面改 script setup + TS；③ 统一错误处理与 Mock；④ 后端鉴权；⑤ 拆包优化。'),
        ('与 ipom-web 项目的区别？',
         'ipom-web 是 React + Ant Design + Zustand 的智能巡盘系统；wuzi-equip 是 Vue 3 + Element Plus 的编码识别系统。共同点：Vite、Axios 封装、代理后端。'),
    ]

    for q, a in qa_list:
        add_para(doc, f'Q：{q}', bold=True)
        add_para(doc, f'A：{a}', indent=0.3)
        doc.add_paragraph()

    add_heading(doc, '五、本地运行与演示', 1)
    add_bullet(doc, 'cd wuzi-equip && npm install && npm run dev')
    add_bullet(doc, '默认地址：http://localhost:5173（端口占用会自动切换）')
    add_bullet(doc, '生产构建：npm run build，产物在 dist/')
    add_bullet(doc, '后端代理目标：http://localhost:8102/')
    add_bullet(doc, '环境变量：.env.development 中 VITE_APP_BASE_API、VITE_USE_MOCK')

    add_heading(doc, '六、2～3 分钟项目介绍模板（可直接背诵）', 1)
    intro = (
        '我参与的是物资-设备编码管理系统前端，主要服务核电工程文档场景。系统分为物资编码和设备编码两大模块，'
        '核心功能包括文档批量上传与自动解析、编码识别结果查询、Excel 导出，以及管理员的规则配置与逐步解析流程。'
        '\n\n技术栈上，我将项目从 Vue 2 + Vue CLI 迁移到了 Vue 3 + Vite + TypeScript，UI 从 Element UI 升级到 Element Plus，'
        '状态管理改为 Pinia。由于上传组件 vue-upload-component 仍依赖 Vue 2 写法，我使用 @vue/compat 做渐进式兼容。'
        '\n\n迁移过程中解决了几个典型问题：一是旧 JS 文件被 Vite 优先加载导致白屏；二是路由与侧边栏循环依赖；'
        '三是 Element Plus 与旧 Carousel 组件不兼容。请求层用 Axios 封装，开发环境通过 Vite 代理对接 Java 后端。'
        '\n\n如果继续优化，我会推进 Composition API 改造、上传组件替换、路由拆包和统一鉴权。'
    )
    add_para(doc, intro)

    return doc


if __name__ == '__main__':
    output = r'd:\实习\code\wuzi-equip\物资设备编码系统-迁移与面试总结.docx'
    doc = build_doc()
    doc.save(output)
    print(f'已生成: {output}')
