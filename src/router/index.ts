import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import Layout from '@/layout/index.vue'
import { wuziMenu, machineMenu } from './menu'

function buildGroup(
  menu: typeof wuziMenu,
  redirect: string,
  componentMap: Record<string, () => Promise<unknown>>
): RouteRecordRaw {
  return {
    path: menu.path,
    redirect,
    component: Layout,
    meta: menu.meta,
    children: menu.children.map((child) => ({
      path: child.path,
      name: child.name,
      component: componentMap[child.name],
      meta: child.meta,
    })),
  }
}

export const WuziRoutes = buildGroup(wuziMenu, '/wuzi/analysFile', {
  'wuzi-analysFile': () => import('@/views/wuzi/analysFile.vue'),
  'wuzi-fileQuery': () => import('@/views/wuzi/fileQuery.vue'),
  'wuzi-totalQuery': () => import('@/views/wuzi/totalQuery.vue'),
  'wuzi-logManage': () => import('@/views/wuzi/logManage.vue'),
  'wuzi-adminUpload': () => import('@/views/admin/wuzi/adminUpload.vue'),
  'wuzi-analysStep': () => import('@/views/admin/wuzi/analysStep.vue'),
  'wuzi-regConfig': () => import('@/views/admin/wuzi/regConfig.vue'),
})

export const MachineRoutes = buildGroup(machineMenu, '/machine/analysFile', {
  'machine-analysFile': () => import('@/views/machine/analysFile.vue'),
  'machine-classifyFile': () => import('@/views/machine/classifyFile.vue'),
  'machine-directoryFile': () => import('@/views/machine/directoryFile.vue'),
  'machine-fileQuery': () => import('@/views/machine/fileQuery.vue'),
  'machine-totalQuery': () => import('@/views/machine/totalQuery.vue'),
  'machine-logManage': () => import('@/views/machine/logManage.vue'),
  'machine-adminUpload': () => import('@/views/admin/machine/adminUpload.vue'),
  'machine-analysStep': () => import('@/views/admin/machine/analysStep.vue'),
  'machine-regConfig': () => import('@/views/admin/machine/regConfig.vue'),
  'machine-analysRule': () => import('@/views/admin/machine/analysRule.vue'),
  'machine-classifyConfig': () => import('@/views/admin/machine/classifyConfig.vue'),
  'machine-thresholdConfig': () => import('@/views/admin/machine/thresholdConfig.vue'),
})

const routes: RouteRecordRaw[] = [
  { path: '/404', component: () => import('@/views/error/404.vue'), meta: { hidden: true } },
  WuziRoutes,
  MachineRoutes,
  { path: '/:pathMatch(.*)*', redirect: '/404' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
