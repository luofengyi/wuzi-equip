<template>
  <div class="fillcontain">
    <!-- 搜索框和按钮 -->
    <div class="box">
      <el-form :inline="true" class="demo-form-inline"> </el-form>
    </div>

    <!-- 文件表格 -->
    <div class="table_container box" style="margin: 0">
      <el-table
        ref="table0"
        :data="tableData"
        highlight-current-row
        stripe
        border
        max-height="700"
        height="675"
        size="medium"
        style="width: 100%"
        empty-text="暂无文件变动信息"
        :cell-style="cellStyle"
        :header-cell-style="headerStyle"
      >
        <el-table-column
          property="newName"
          label="新文件名"
          min-width="30%"
        ></el-table-column>
        <el-table-column
          property="oldName"
          label="旧文件名"
          min-width="30%"
        ></el-table-column>
        <el-table-column
          property="version"
          label="版本号"
          min-width="10%"
        ></el-table-column>
        <el-table-column
          property="operation"
          label="文件操作状态"
          min-width="10%"
        ></el-table-column>
        <el-table-column
          property="current_times"
          label="文件操作时间"
          min-width="20%"
        ></el-table-column>
      </el-table>
      <div
        class="Pagination"
        style="height: 40px; margin-top: 0px; display: flex; margin: 0"
      >
        <el-pagination
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-size="20"
          style="margin-top: 10px; float: right"
          layout="slot, prev, pager, next"
          :total="count"
        >
          <span style="font-size: 14px; color: #666666; margin-right: 20px"
            >总数{{ count }}条
          </span>
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
import { getAddInfo } from "@/api/wuzi";

export default {
  data() {
    return {
      tableData: [],
      count: 0,
      currentPage: 1,
      offset: 0,
      limit: 10,
    };
  },
  created() {
    this.getData();
    // console.log("logManage的created");
  },
  methods: {
    // 获取升版数据
    async getData() {
      try {
        const data = await getAddInfo(this.currentPage);
        // console.log("日志信息：",data);
        if (data.status === 10000) {
          let list = data.data;
          this.tableData = list;
          this.count = data.count;        
        } else {
          this.$message(data.msg);
        }
      } catch (err) {
        console.log("获取数据失败", err);
      }
    },
    // 页面数改变重新获取数据
    handleCurrentChange(val) {
      this.currentPage = val;
      this.offset = (val - 1) * this.limit;
      this.getData();
    },
    cellStyle({ row, column, rowIndex, columnIndex }) {
      if (rowIndex % 2 === 0) {
        return "background-color:#d7dae1;color:#333333";
      }
      if (rowIndex % 2 === 1) {
        return "background-color:#e3e3e3;;color:#333333";
      }
    },
    headerStyle({ row, column, rowIndex, columnIndex }) {
      return "background-color:#c7d2e3;;color:#333333";
    },
  },
};
</script>

<style lang="less" scoped>
// @import url("../style/mixin.less");
@import url("../assets/css/main.less");
.box {
  position: relative;
  padding: 10px 10px 0px 10px;
  margin-bottom: 20px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;
  .el-form-item {
    margin: 20px 20px 0 0;
  }
}
/* 表格单元格文本居中 */
.centerText {
  text-align: center !important;
}
</style>

<style lang="less">
.el-table th.is-leaf {
  text-align: center;
  height: 30px;
  padding: 0 0 0 0;
}
.el-table td {
  text-align: center;
  height: 30px;
  padding: 8px 0px 8px 0px;
}
/* 数据列表边距 */
.table_container.box {
  padding: 0 0 0 0;
}
//分页器样式
.Pagination {
  padding: 0;
  margin: 0;
  /*float: right;*/
  font-size: 14px;
  background-color: #ffffff;
}
.el-pagination {
  margin: 0 auto;
  /*padding: 0 0 0 1190px;*/
  font-size: 14px;
  color: #666666;
}
//页数样式
.el-pager li.active {
  font-size: 14px;
  color: #719bd9;
  border: 1px solid #96b0ec;
  border-radius: 2px;
  cursor: default;
}
.el-pager li {
  font-size: 14px;
  color: #666666;
  min-width: 30.5px;
}
</style>