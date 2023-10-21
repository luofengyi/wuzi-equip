<template>
    <el-container class="all-container">
        <el-header class="manage-header">
          <div class="drawer" @click="handleToggleSidebar">
            <i class="el-icon-s-grid" v-if="sidebar.opened"></i>
            <i class="el-icon-menu" v-else></i>
          </div>
            <div class="header-title">物资-设备编码</div>
        </el-header>
        <el-container class="manage-container"> 
            <Sidebar />
            <el-main class="manage-main">
                <el-page-header 
                    @class="page-title"
                    @back="$router.go(-1)" 
                    :content="headContent"
                > </el-page-header>
                <keep-alive>
                    <router-view v-if="$route.meta.keepAlive"></router-view>
                </keep-alive>
                <router-view v-if="!$route.meta.keepAlive"></router-view>
            </el-main>
        </el-container>
    </el-container>
</template>

<script>
import {mapGetters} from 'vuex';
import Navbar from './Head'
import Sidebar from './Sidebar'
const SystemDict = {
  'wuzi':'物资编码',
  'machine':'设备编码'
}
export default{
    name:'Layout',
    components: {
        Navbar,
        Sidebar,
        // FileUpload,
    },
    data() {
        return {
          headContent:''
        }
    },
    computed:{
      ...mapGetters([
        'sidebar'
      ]),
    },
    updated() {
      let sys = this.$router.currentRoute.path.split('/')[1];
      this.headContent = SystemDict[sys] +'-'+ this.$router.currentRoute.meta.title;
    },
    methods: {
      handleToggleSidebar() {
        this.$store.dispatch('app/toggleSideBar');
      },
    },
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
    // 左侧无图标时
    // margin-left: 30px;
    margin-left: 10px;
    font-weight: bolder;
  }
  .drawer{
    cursor: pointer;
    margin-left: 2px;
    font-size: 25px;
  }
}
.manage-container {
  height: calc(100vh-60px);
  overflow-y:hidden;
  .manage-main{
    width:calc(100vw-210px);
    padding: 15px;
    overflow-x:hidden;
    background-color: #f6f6f6;
  }
}

//公共样式
.el-page-header__content {
  font-size: 15px;
  color: #ffffff;
}
.el-page-header__title {
  font-size: 15px;
  font-weight: 500;
  color: #ffffff;
}
.el-icon-back:before {
  margin-left: 10px;
}
.el-page-header__left::after {
  width: 2px;
  height: 20px;
  right: -20px;
  margin-right: 1px;
  background-color: #ffffff;
}
.el-page-header {
  background-color: #728fb7;
  height: 40px;
  display: flex;
  align-items: center;
  color: #ffffff;
}
</style>