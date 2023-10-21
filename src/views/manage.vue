<template>
  <el-container class="manage-container">
    <el-header class="manage-header">
      <div class="header-title">物资编码识别</div>
      <div style="position: fixed; right: 20px">
        <!-- <span>root</span> -->
      </div>
    </el-header>
    <el-container class="manage-container">
      <el-aside width="200px">
        <el-menu
          :default-active="defaultActive"
          class="el-menu-vertical-demo"
          background-color="#26384d"
          text-color="#ffffff"
          router
        >
        <el-submenu index="1">
          <template slot="title">
            <i class="el-icon-s-custom"></i>
            <span style="font-size:15px">管理员</span>
          </template>
            <el-menu-item index="fileUploadMulti">
              <i class="el-icon-upload2"></i>
              <span slot="title" style="font-size:14px">文件上传</span>
            </el-menu-item>
            <el-menu-item index="analysMulti">
              <i class="el-icon-notebook-1"></i>
              <span slot="title" style="font-size:14px">批量操作</span>
            </el-menu-item>
            <el-menu-item index="regularConfig">
              <i class="el-icon-edit"></i>
              <span slot="title" style="font-size:14px">正则规则配置</span>
            </el-menu-item>
        </el-submenu>
          <el-menu-item index="fileManage">
            <i class="el-icon-upload2"></i>
            <span slot="title">文件解析</span>
          </el-menu-item>
          <!-- <el-menu-item index="fileUpload">
            <i class="el-icon-upload"></i>
            <span slot="title">文件上传</span>
          </el-menu-item> -->
          <el-menu-item index="fileQuery">
            <i class="el-icon-search"></i>
            <span slot="title">文件查询</span>
          </el-menu-item>
          <el-menu-item index="dhpQuery">
            <i class="el-icon-search"></i>
            <span slot="title">DHP信息查询</span>
          </el-menu-item>
          <el-menu-item index="totalResult">
            <i class="el-icon-notebook-2"></i>
            <span slot="title">查看总表</span>
          </el-menu-item>
          <el-menu-item index="logManage">
            <i class="el-icon-notebook-2"></i>
            <span slot="title">日志管理</span>
          </el-menu-item>
          <el-menu-item index="updateManage">
            <i class="el-icon-notebook-2"></i>
            <span slot="title">文件管理</span>
          </el-menu-item>
          <!-- <el-menu-item index="inputInquire">
            <i class="el-icon-notebook-2"></i>
            <span slot="title">录入查询</span>
          </el-menu-item>
          <el-menu-item index="inquires">
            <i class="el-icon-notebook-2"></i>
            <span slot="title">录入查询(新)</span> 
          </el-menu-item> -->
          <!-- <el-menu-item index="adminEntry">
            <i class="el-icon-notebook-2"></i>
            <span slot="title">管理员录入</span>
          </el-menu-item>
          <el-menu-item index="flowChartEntry">
            <i class="el-icon-notebook-2"></i>
            <span slot="title">流程图录入</span>
          </el-menu-item>
          <el-menu-item index="flowChartQuery">
            <i class="el-icon-notebook-2"></i>
            <span slot="title">流程图查询</span>
          </el-menu-item> -->
        </el-menu>
      </el-aside>

      <el-main style="background-color: #f6f6f6">
        <keep-alive>
          <router-view v-if="$route.meta.keepAlive"></router-view>
        </keep-alive>
        <router-view v-if="!$route.meta.keepAlive"></router-view>
        <file-upload v-show="$route.path == '/manage/fileUpload'"></file-upload>
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
import FileUpload from "./fileUpload.vue";
export default {
  components: {
    FileUpload,
  },
  computed: {
    defaultActive: function () {
      return this.$route.name;
    },
  },
  beforeDestroy() {
    console.log("manage页面销毁");
  },

};
</script>

<style lang="less">
.el-menu-vertical-demo:not(.el-menu--collapse) {
  width: 200px;
  height: 100%;
  min-height: 400px;
}
.manage-container {
  height: -webkit-calc(100vh - 60px);
  height: -moz-calc(100vh - 60px);
  height: calc(100vh - 60px);
}
.manage-header {
  display: flex;
  align-items: center;
  background-color: #347bba;
  color: white;
  .header-title {
    font-size: 22px;
    margin-left: 30px;
    font-weight: bolder;
    // color: #9be2ec;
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
.el-menu-item {
  font-size: 15px;
}
//按钮样式
.el-button.is-round,
.el-button {
  background-color: #dae3f8;
  font-size: 14px;
  color: #666666;
  border: 1px solid #96b0ec;
  border-radius: 2px;
  padding: 8px 16px;
  text-align: center;
  height: 32px;
}
.el-button:hover {
  background-color: #f9d474;
  color: #666666;
  border: 1px solid #96b0ec;
}
// .el-button.is-round:hover {
//   background-color: #f9d474;
//   color: #666666;
//   border: 1px solid #96b0ec;
// }
.panel {
  font-size: 15px;
  background-color: #728fb7;
  height: 40px;
  display: flex;
  align-items: center;
  color: #ffffff;
}
//列表滑过
.el-table--enable-row-hover .el-table__body tr:hover > td {
  background-color: #f9d474 !important;
}
//列表高度（th,td）
.el-table th.is-center {
  text-align: center;
  height: 30px;
  padding: 0 0 0 0;
}
.el-table td.is-center {
  text-align: center;
  height: 30px;
  padding: 3px 0px 3px 0px;
}
.el-main {
  padding: 20px 20px 0px 20px;
}
//进度条数值样式
.el-progress-bar__innerText {
  color: black;
}
.el-progress-bar__outer {
  background-color: #cccccc;
  color: #5fb878;
}

/* 文件拖拽框样式 */
.file-uploads {
  position: relative;
  display: inline-block;
  margin-right: 50px;
  text-align: center;
  overflow: hidden;
}
.file-choose {
  margin-right: 50px;
}
.el-upload-dragger {
  background-color: #fff;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  box-sizing: border-box;
  width: 360px;
  height: 100px;
  text-align: center;
  position: relative;
  overflow: hidden;
}
.el-upload-dragger .el-upload__text {
  color: #606266;
  font-size: 14px;
  text-align: center;
}
.file-uploads label {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  opacity: 0;
  background: #fff;
  font-size: 20em;
}
.file-uploads input {
  background: rgba(255, 255, 255, 0);
  overflow: hidden;
  position: fixed;
  width: 1px;
  height: 1px;
  z-index: -1;
  opacity: 0;
}
.file-uploads:hover .el-upload-dragger {
  background-color: #eeeeee;
  border: 1px dashed rgb(64, 158, 255);
}
.el-upload-dragger:hover {
  border: 1px dashed rgba(64, 158, 255, 0.5);
}
.file-uploads:hover i {
  color: rgba(64, 158, 255, 0.8);
}
//输入框样式
.el-input__inner {
  border-radius: 0px;
  color: #333333;
  height: 32px;
}
.el-input__inner:hover {
  background-color: #f8fbfe;
  border: 1px solid #96b0ec;
}

//对话弹框样式
.el-dialog__body {
  padding: 0px 0px;
  color: #333333;
  font-size: 14px;
  word-break: break-all;
}
.el-dialog__header {
  padding: 20px 20px 0px 16px;
}
.el-dialog__footer {
  padding: 0px 20px 20px;
  text-align: right;
  box-sizing: border-box;
}
.el-table th > .cell {
  text-align: center;
}
</style>
