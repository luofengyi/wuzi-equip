<template>
  <div class="sidebar">
    <el-menu
      class="el-menu-vertical-demo"
      background-color="#26384d"
      text-color="#ffffff"
      :default-active="defaultActive"
      :unique-opened="false"
      :collapse="isCollapse"
      router
    >
    <!-- <div class="el-submenu__title drawer-bg" @click="handleToggleSidebar">
      <i class="el-icon-s-grid" v-if="sidebar.opened"></i>
      <i class="el-icon-menu" v-else></i>
    </div> -->
    <el-submenu
      v-for="items in allSubMenus"
      :index="items.path"
      :key="items.path"
    >
      <template slot="title">
        <i class="el-icon-s-custom"></i>
        <span style="font-size:15px">{{items.meta.title}}</span>
      </template>
        <el-menu-item
          v-for="item in items.children"
          :index="item.path"
          :key="item.path" 
          :route="item.path"
          @click="handleClick(item)"
        >
        <i :class="item.meta.icon || 'el-icon-s-custom'"></i>
          <span slot="title" style="font-size:14px">{{item.meta.title}}</span>
        </el-menu-item>
    </el-submenu>
    </el-menu>
  </div>
</template>
<script>
import { WuziRoutes, MachineRoutes } from '@/router';
import {mapGetters} from 'vuex';
export default {
  name:'Sidebar',
  data() {
    return {

    }
  },
  computed: {
    ...mapGetters([
      'sidebar'
    ]),
    isCollapse(){
      return !this.sidebar.opened;
    },
    defaultActive: function () {
      return this.$route.path;
    },
    allSubMenus: function () {
      return [WuziRoutes,MachineRoutes];
    },
  },
  mounted() {},
  methods: {
    handleClick(item){
      // console.log("//",item);
    },
    handleToggleSidebar() {
      this.$store.dispatch('app/toggleSideBar');
    },
  },
}
</script>

<style lang="less" scoped>
.sidebar {
  max-width: 210px;
  background-color: rgb(38, 56, 77);
}
.el-menu-vertical-demo:not(.el-menu--collapse) {
    width: 210px;
    height: 100%;
    overflow:auto;
}
.drawer-bg {
  text-align: center;
  i {
    color:#909399;
    font-size: 18px;
  }
}
</style>