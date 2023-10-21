<template>
  <div>
    <!-- 文件表格 -->
    <div class="table-container">
      <el-table
        class="table"
        ref="table"
        :data="tableData"
        highlight-current-row
        strip
        height="auto"
        size="medium"
        style="width: 100%"
        empty-text="暂无日志信息"
        :cell-style="cellStyle"
        :header-cell-style="headerStyle"
      >
        <el-table-column
          v-for="(item,index) in tableColumns"
          :index="index"
          :key="index"
          :property="item.prop"
          :label="item.label"
          :min-width="item.minWidth"
          align="center"
        ></el-table-column>
      </el-table>
      <div class="pagination">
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
import { getLogInfo } from "@/api/wuzi";
export default {
  data() {
    return {
      tableData: [],
      tableColumns:[{
        label:'时间',
        prop:'startTime',
        minWidth:'20%'
      },{
        label:'操作内容',
        prop:'description',
        minWidth:'15%'
      },{
        label:'IP',
        prop:'url',
        minWidth:'20%'
      },{
        label:'参数',
        prop:'params',
        minWidth:'15%'
      },{
        label:'耗时/s',
        prop:'spendTime',
        minWidth:'15%'
      },{
        label:'结果',
        prop:'result',
        minWidth:'15%'
      }],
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
    // 时间转换函数
    timeChange(data) {
      for (let index = 0; index < data.length; index++) {
        data[index].spendTime = data[index].spendTime / 1000;
      }
      return data;
    },
    // 获取表格数据
    async getData() {
      try {
        const data = await getLogInfo(this.currentPage);
        // console.log("日志信息：",data);
        if (data.status === 10000) {
          let list = data.data;
          this.tableData = this.timeChange(list);
          this.count = data.count;        
        } else {
          this.$message.error(data.msg);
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
@import url("../../assets/css/main.less");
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
.table-container{
  padding: 10px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;
  .table{
    // height: 60vh;
    max-height: 80vh;
    border-radius: 4px;
    overflow:scroll;
  }
  .pagination{
    display: flex; 
    justify-content: center;
    align-items: center;
    height:40px;
    margin-top: 0px;
    background-color: #ffffff;
  }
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