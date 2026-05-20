<template>
  <el-container class="all-container">
    <el-header class="manage-header">
      <div class="drawer" @click="handleToggleSidebar">
        <el-icon v-if="sidebar.opened"><Grid /></el-icon>
        <el-icon v-else><Menu /></el-icon>
      </div>
      <div class="header-title">物资-设备编码</div>
    </el-header>
    <el-container class="manage-container">
      <el-aside :width="sidebar.opened ? '210px' : '80px'" class="manage-aside">
        <Sidebar />
      </el-aside>
      <el-main class="manage-main">
        <el-page-header @back="router.back()" :content="headContent" />
        <router-view v-slot="{ Component, route: r }">
          <template v-if="Component">
            <keep-alive v-if="r.meta.keepAlive">
              <component :is="Component" :key="r.path" />
            </keep-alive>
            <component v-else :is="Component" :key="r.path" />
          </template>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Grid, Menu } from '@element-plus/icons-vue'
import { storeToRefs } from 'pinia'
import { useAppStore } from '@/stores/app'
import Sidebar from './Sidebar/index.vue'

const SystemDict: Record<string, string> = {
  wuzi: '物资编码',
  machine: '设备编码',
}

const appStore = useAppStore()
const { sidebar } = storeToRefs(appStore)
const route = useRoute()
const router = useRouter()

const headContent = computed(() => {
  const sys = route.path.split('/')[1]
  const title = (route.meta.title as string) || ''
  return `${SystemDict[sys] || ''}-${title}`
})

watch(() => route.path, () => {}, { immediate: true })

function handleToggleSidebar() {
  appStore.toggleSideBar()
}
</script>

<style lang="less" scoped>
.all-container {
  height: 100vh;
  width: 100vw;
}
.manage-header {
  display: flex;
  align-items: center;
  background-color: #347bba;
  color: white;
  .header-title {
    font-size: 22px;
    margin-left: 10px;
    font-weight: bolder;
  }
  .drawer {
    cursor: pointer;
    margin-left: 2px;
    font-size: 25px;
    color: #fff;
  }
}
.manage-container {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
.manage-aside {
  background: rgb(38, 56, 77);
  overflow: auto;
}
.manage-main {
  flex: 1;
  min-width: 0;
  padding: 15px;
  overflow: auto;
  background-color: #f6f6f6;
}
:deep(.el-page-header__content),
:deep(.el-page-header__title) {
  font-size: 15px;
  color: #ffffff;
}
:deep(.el-page-header) {
  background-color: #728fb7;
  height: 40px;
  display: flex;
  align-items: center;
  color: #ffffff;
  margin-bottom: 12px;
}
</style>
