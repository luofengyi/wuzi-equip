/** 侧边栏菜单配置（勿在此文件 import Layout，避免与 Sidebar 循环依赖） */

export interface MenuRouteMeta {
  title?: string
  keepAlive?: boolean
  icon?: string
  hidden?: boolean
}

export interface MenuChild {
  path: string
  name: string
  meta: MenuRouteMeta
}

export interface MenuGroup {
  path: string
  meta: MenuRouteMeta
  children: MenuChild[]
}

export const wuziMenu: MenuGroup = {
  path: '/',
  meta: { title: '物资编码' },
  children: [
    { path: '/wuzi/analysFile', name: 'wuzi-analysFile', meta: { keepAlive: true, title: '文档解析' } },
    { path: '/wuzi/fileQuery', name: 'wuzi-fileQuery', meta: { keepAlive: true, title: '文件查询' } },
    { path: '/wuzi/totalQuery', name: 'wuzi-totalQuery', meta: { keepAlive: true, title: '查看总表' } },
    { path: '/wuzi/logManage', name: 'wuzi-logManage', meta: { keepAlive: false, title: '日志管理' } },
    { path: '/wuzi/adminUpload', name: 'wuzi-adminUpload', meta: { keepAlive: true, title: '单独上传(管理员)', icon: 'Tools' } },
    { path: '/wuzi/analysStep', name: 'wuzi-analysStep', meta: { keepAlive: true, title: '逐步解析(管理员)', icon: 'Tools' } },
    { path: '/wuzi/regConfig', name: 'wuzi-regConfig', meta: { keepAlive: true, title: '正则规则配置(管理员)', icon: 'Tools' } },
  ],
}

export const machineMenu: MenuGroup = {
  path: '/machine',
  meta: { title: '设备编码' },
  children: [
    { path: '/machine/analysFile', name: 'machine-analysFile', meta: { keepAlive: true, title: '文档解析' } },
    { path: '/machine/classifyFile', name: 'machine-classifyFile', meta: { keepAlive: true, title: '文档分类' } },
    { path: '/machine/directoryFile', name: 'machine-directoryFile', meta: { keepAlive: true, title: '文档目录' } },
    { path: '/machine/fileQuery', name: 'machine-fileQuery', meta: { keepAlive: true, title: '文件查询' } },
    { path: '/machine/totalQuery', name: 'machine-totalQuery', meta: { keepAlive: true, title: '查看总表' } },
    { path: '/machine/logManage', name: 'machine-logManage', meta: { keepAlive: false, title: '日志管理' } },
    { path: '/machine/adminUpload', name: 'machine-adminUpload', meta: { keepAlive: true, title: '单独上传(管理员)', icon: 'Tools' } },
    { path: '/machine/analysStep', name: 'machine-analysStep', meta: { keepAlive: true, title: '逐步解析(管理员)', icon: 'Tools' } },
    { path: '/machine/regConfig', name: 'machine-regConfig', meta: { keepAlive: true, title: '正则规则配置(管理员)', icon: 'Tools' } },
    { path: '/machine/analysRule', name: 'machine-analysRule', meta: { keepAlive: true, title: '正则规则解释(管理员)', icon: 'Tools' } },
    { path: '/machine/classifyConfig', name: 'machine-classifyConfig', meta: { keepAlive: true, title: '分类规则配置(管理员)', icon: 'Tools' } },
    { path: '/machine/thresholdConfig', name: 'machine-thresholdConfig', meta: { keepAlive: true, title: '阈值配置(管理员)', icon: 'Tools' } },
  ],
}
