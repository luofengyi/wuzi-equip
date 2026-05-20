<template>
  <div class="sidebar">
    <el-menu
      class="el-menu-vertical-demo"
      background-color="#26384d"
      text-color="#ffffff"
      :default-active="defaultActive"
      :collapse="isCollapse"
      router
    >
      <el-sub-menu
        v-for="items in allSubMenus"
        :index="items.path"
        :key="items.path"
      >
        <template #title>
          <el-icon><User /></el-icon>
          <span style="font-size: 15px">{{ items.meta?.title }}</span>
        </template>
        <el-menu-item
          v-for="item in items.children"
          :index="item.path"
          :key="item.path"
          :route="item.path"
        >
          <el-icon><Tools v-if="item.meta?.icon" /><User v-else /></el-icon>
          <span style="font-size: 14px">{{ item.meta?.title }}</span>
        </el-menu-item>
      </el-sub-menu>
    </el-menu>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { User, Tools } from '@element-plus/icons-vue'
import { storeToRefs } from 'pinia'
import { useAppStore } from '@/stores/app'
import { wuziMenu, machineMenu } from '@/router/menu'

const appStore = useAppStore()
const { sidebar } = storeToRefs(appStore)
const route = useRoute()

const isCollapse = computed(() => !sidebar.value.opened)
const defaultActive = computed(() => route.path)
const allSubMenus = [wuziMenu, machineMenu]
</script>

<style lang="less" scoped>
.sidebar {
  height: 100%;
  background-color: rgb(38, 56, 77);
}
.el-menu-vertical-demo:not(.el-menu--collapse) {
  width: 210px;
  border-right: none;
}
</style>
