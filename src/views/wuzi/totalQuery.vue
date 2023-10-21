<template>
  <div>
    <!-- 搜索框和按钮 -->
    <div class="box">
      <el-form :inline="true" :model="search">
        <el-form-item label="文件编码：">
              <el-input v-model="search.code" placeholder="输入文件编码"></el-input>
        </el-form-item>
        <el-form-item style="margin-right:60px">
              <el-button type="primary" @click="getDataByFileNum">文件编码查询</el-button>
        </el-form-item>
        <el-form-item label="文件名：">
              <el-input v-model="search.name" placeholder="输入文件名"></el-input>
        </el-form-item>
        <el-form-item>
              <el-button type="primary" @click="getDataByFileName">文件名查询</el-button>
        </el-form-item>
        <el-form-item>
              <el-button type="primary" @click="getData()">取消查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 文件表格 -->
    <div class="table-container">
      <el-table
        class="table"
        ref="table"
        :data="tableData"
        highlight-current-row
        stripe
        empty-text="暂无文件上传"
        :cell-style="cellStyle"
        :header-cell-style="headerStyle"
      >
        <el-table-column
          v-for="(column,index) in tableColumns"
          :index="index"
          :key="index"
          :label="column.label"
          :property="column.prop"
          :min-width="column.minWidth"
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
          <span style="font-size:14px;color:#666666;margin-right:20px"
            >总数{{ count }}条
          </span>
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
import { 
  getTotalResult,
  getTotalByFileNum,
  getTotalByFileName,
} from "@/api/wuzi";

export default {
  data() {
    return {
      search: {
        code: "",
        name : "",
      },
      tableColumns:[
        {
          label:'电厂',
          prop:'fac',
          minWidth:'10%',
        },{
          label:'文件编码',
          prop:'file_num',
          minWidth:'20%',
        },{
          label:'文件名',
          prop:'file_name',
          minWidth:'20%',
        },{
          label:'版本号',
          prop:'nuclear_version',
          minWidth:'10%',
        },{
          label:'文件大小',
          prop:'file_size',
          minWidth:'10%',
        },{
          label:'提取编码数',
          prop:'codeNum',
          minWidth:'10%',
        },{
          label:'现有编码数',
          prop:'right_num',
          minWidth:'10%',
        },{
          label:'失效编码数',
          prop:'fault_num',
          minWidth:'10%',
        },{
          label:'疑似占比',
          prop:'fault_per',
          minWidth:'10%',
        },
      ],
      tableData: [],
      currentRow: 20,
      offset: 0,
      limit: 10,
      count: 0,
      currentPage: 1,
    };
  },
  created() {
    this.getData();
  },
  methods: {
    // 获取表格数据
    async getData() {
      try {
        const data = await getTotalResult(this.currentPage);

        if (data.status == 10000) {
          let list = data.data;
          // 计算疑似比率并插入
          list = list.map((item) => {
            let totalNum = item.fault_num + item.right_num;
            let FaultRate =
              ((item.fault_num / totalNum) * 100).toFixed(2) + "%";
            item.fault_per = totalNum ? FaultRate : "0.00%";
            return item;
          });
          this.tableData = list;
          this.count = data.count;
        } else {
          throw new Error("获取数据失败");
        }
      } catch (err) {
        console.log("获取数据失败", err);
      }
    },

    //根据文件编码获取数据
    async getDataByFileNum() {
      try {
        const data = await getTotalByFileNum(this.search.code);

        if (data.status == 10000) {
          let list = data.data;
          // 计算疑似比率并插入
          list = list.map((item) => {
            let totalNum = item.fault_num + item.right_num;
            let FaultRate =
              ((item.fault_num / totalNum) * 100).toFixed(2) + "%";
            item.fault_per = totalNum ? FaultRate : "0.00%";
            return item;
          });
          this.tableData = list;
          this.count = data.count;
        } else {
          throw new Error("获取数据失败");
        }
      } catch (err) {
        console.log("获取数据失败", err);
      }
    },

    //根据文件名获取数据
    async getDataByFileName() {
      try {
        const data = await getTotalByFileName(this.search.name);

        if (data.status == 10000) {
          let list = data.data;
          // 计算疑似比率并插入
          list = list.map((item) => {
            let totalNum = item.fault_num + item.right_num;
            let FaultRate =
              ((item.fault_num / totalNum) * 100).toFixed(2) + "%";
            item.fault_per = totalNum ? FaultRate : "0.00%";
            return item;
          });
          this.tableData = list;
          this.count = data.count;
        } else {
          throw new Error("获取数据失败");
        }
      } catch (err) {
        console.log("获取数据失败", err);
      }
    },

    // 每页显示的数据数改变
    handleSizeChange(val) {
      console.log(`每页 ${val} 条`);
    },
    // 页面数改变重新获取数据
    handleCurrentChange(val) {
      this.currentPage = val;
      this.offset = (val - 1) * this.limit;
      this.getData();
    },
    // 计算提取编码数
    codeNum(row, column) {
      return row.right_num + row.fault_num;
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
  padding: 10px;
  height: 100px;
  margin-bottom: 20px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;
  .el-form-item {
    margin: 28px 40px 30px 10px;
  }
}

.table-container{
  padding: 10px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;
  .table{
    height: 70vh;
    overflow:scroll;
  }
  .pagination{
    display: flex; 
    justify-content: center;
    align-items: center;
    height:40px;
    margin-top: 0px;
    background-color: #FFFFFF;
  }
}
</style>

<style lang="less">
// .el-table th.is-leaf {
//   text-align: center;
//   height: 30px;
//   padding: 0 0 0 0;
// }
// .el-table td {
//   text-align: center;
//   height: 30px;
//   padding: 8px 0px 8px 0px;
// }
//页数样式
.el-pager li.active {
  font-size: 14px;
  color: #719bd9;
  border: 1px solid #96b0ec;
  border-radius: 2px;
  cursor: default;
}
// .el-pager li {
//   font-size: 14px;
//   color: #666666;
//   min-width: 30.5px;
// }
</style>
