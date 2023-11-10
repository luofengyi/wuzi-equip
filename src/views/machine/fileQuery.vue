<template>
  <div>
    <!-- 搜索框和按钮 -->
    <div class="box">
      <el-form
        :inline="true"
        :model="search"
      >
        <el-form-item
          label="设备编码："
          style="margin-right:0px"
        >
          <el-input
            v-model="search.code"
            placeholder="输入设备编码"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            @click="getData"
          >查询</el-button>
        </el-form-item>
        <el-form-item label="选中设备编码识别及信息表">
          <el-button
            type="primary"
            @click="getData1('view')"
          > 查看 </el-button>
          <el-button
            type="success"
            @click="downloadTable1()"
          > 下载 </el-button>
        </el-form-item>
        <el-form-item label="选中设备编码识别结果统计表">
          <el-button
            type="primary"
            @click="getData2('view')"
          > 查看 </el-button>
          <el-button
            type="success"
            @click="downloadTable2()"
          > 下载 </el-button>
        </el-form-item>
        <el-form-item label="选中标注文件">
          <el-button
            type="success"
            @click="downloadFile()"
          > 下载 </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 文件表格 -->
    <div class="table-container">
      <el-table
        class="table"
        ref="table"
        :data="tableData.slice((currentPage-1)*pageSize,currentPage*pageSize)"
        highlight-current-row
        @selection-change="handleSelectionChange"
      >
        <el-table-column
          type="selection"
          min-width="5%"
        > </el-table-column>
        <el-table-column
          v-for="(column,index) in filesTableColumns"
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
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-size="pageSize"
          layout="slot, prev, pager, next"
          :total="count"
        >
          <span style="font-size:14px;color:#666666;margin-right:20px">总数{{ count }}条</span>
        </el-pagination>
      </div>
    </div>

    <!-- 查看选中文件中的设备编码识别及信息表（表一） -->
    <el-dialog
      class="dialog"
      title="设备编码识别及信息表"
      :visible.sync="dialog1Visible"
      width="90%"
    >
      <el-table
        :data="tableData1"
        style="width: 100%"
      >
        <el-table-column
          v-for="(column,index) in infoTableColumns"
          :index="index"
          :key="index"
          :label="column.label"
          :property="column.prop"
          :min-width="column.minWidth"
          align="center"
        ></el-table-column>
      </el-table>
    </el-dialog>

    <!-- 查看选中文件中的设备编码识别结果统计表（表二） -->
    <el-dialog
      class="dialog"
      title="设备编码识别结果统计表"
      :visible.sync="dialog2Visible"
      width="90%"
    >
      <el-table
        :data="tableData2"
        style="width: 100%"
      >
        <el-table-column
          v-for="(column,index) in resultTableColumns"
          :index="index"
          :key="index"
          :label="column.label"
          :property="column.prop"
          :min-width="column.minWidth"
          :show-overflow-tooltip="true"
          :formatter="handleFormatter"
          align="center"
        ></el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script>
import XLSX from "xlsx";
import axios from 'axios';
import {
  getResAnalysis,
  getOneFileAnalysis,
  getOneFileResult,
  createTable1,
  createTable2,
  getHighlightUrl,
} from "@/api/machine";

export default {
  data() {
    return {
      search: {
        code: "",
      },
      tableData: [],
      tableData1: [],
      tableData2: [],
      // 文件表格table列配置
      filesTableColumns: [{
        label: '设备编码',
        prop: 'code',
        minWidth: '15%',
      }, {
        label: '文件名',
        prop: 'fileName',
        minWidth: '30%',
      },/* {
        label:'文件编码',
        prop:'file_num',
        minWidth:'15%',
      }, */{
        label: '出现次数',
        prop: 'times',
        minWidth: '10%',
      }],
      // 识别及信息表table列
      infoTableColumns: [{
        label: "电厂",
        prop: "fac",
        minWidth: "10%",
      }, {
        label: "文件名",
        prop: "fileName",
        minWidth: "10%",
      }, {
        label: "文件大小",
        prop: "fileSize",
        minWidth: "10%",
      }, {
        label: "设备编码",
        prop: "code",
        minWidth: "10%",
      }, {
        label: "识别状态分类",
        prop: "state",
        minWidth: "10%",
      }, {
        label: "纠错推荐",
        prop: "correctCode",
        minWidth: "20%",
      }],
      // 识别结果统计表table列
      resultTableColumns: [{
        label: "电厂",
        prop: "fac",
        minWidth: "10%",
      }, {
        label: "文件名",
        prop: "fileName",
        minWidth: "10%",
      }, {
        label: "文件大小",
        prop: "fileSize",
        minWidth: "10%",
      }, {
        label: "提取编码数",
        prop: "codeNum",
        minWidth: "10%",
      }, {
        label: "现有编码数",
        prop: "rightNum",
        minWidth: "10%",
      }, {
        label: "失效编码数",
        prop: "faultNum",
        minWidth: "10%",
      }, {
        label: "失效占比",
        prop: "faultRate",
        minWidth: "10%",
      }],
      selection: [], // 选中的数据
      dialog1Visible: false,
      dialog2Visible: false,
      count: 0,
      currentPage: 1,
      pageSize: 15,
      selectedId:0,
    };
  },
  methods: {
    // 获取表格数据
    async getData() {
      if (this.search.code) {
        try {
          const data = await getResAnalysis(this.search.code);
          if (data.status == 10000) {
            // 数组合并
            let list = [];
            for (let i = 0; i < data.data.length; i++) {
              list = list.concat(data.data[i]);
              console.log(list);
            }
            console.log("表格数据", list);
            this.tableData = list;
            this.count = list.length;
          } else {
            throw new Error("获取数据失败");
          }
        } catch (err) {
          console.log("获取数据失败", err);
        }
      } else {
        this.$message.error("请输入设备编码");
      }
    },
    // 获取并查看表格1的数据
    async getData1(action) {
      // 判断是否选中文件
      if (this.selection.length) {
        try {
          const data = await getOneFileResult(this.selection);
          if (data.status == 10000) {
            // 数组合并
            let list = [];
            for (let i = 0; i < data.data.length; i++) {
              list = list.concat(data.data[i]);
              console.log(list);
            }
            console.log("表一", list);
            this.tableData1 = list;

            // 显示表一对话框
            if (action === "view") {
              this.dialog1Visible = true;
            }
            //下载表一
            if (action === "download") {
              // // 表一的thead
              // const thead = document.querySelectorAll("table")[2].tHead;
              // // 表一的包含tbody的table
              // let table = document.querySelectorAll("table")[3];
              // // 向表一的table中添加表头
              // table.tHead = thead;
              const table1 = document.querySelector(
                "#table1 div.el-table__body-wrapper table"
              );
              console.log(table1);
              // 生成表格
              const wb = XLSX.utils.table_to_book(table1, { sheet: "sheet 1" });
              // 下载表格
              XLSX.writeFile(wb, "设备编码识别及信息表.xlsx");
            }
          } else {
            throw new Error("获取数据失败");
          }
        } catch (err) {
          console.log("获取数据失败", err);
        }
      } else {
        this.$message.error("请选择文件");
      }
    },
    // 获取并查看表格2的数据
    async getData2(action) {
      // 判断是否选中文件
      if (this.selection.length) {
        try {
          // 获取表2的数据
          const data = await getOneFileAnalysis(this.selection);
          if (data.status == 10000) {
            let list = data.data;
            // 计算疑似比率并插入
            list = list.map((item) => {
              let totalNum = item.faultNum + item.rightNum;
              let FaultRate =
                ((item.faultNum / totalNum) * 100).toFixed(2) + "%";
              item.faultRate = totalNum ? FaultRate : 0;
              return item;
            });
            this.tableData2 = list;
            // 显示表二对话框
            if (action === "view") {
              this.dialog2Visible = true;
            }
            //下载表二
            if (action === "download") {
              // // 表二的thead
              // const thead = document.querySelectorAll("table")[4].tHead;
              // // 表二的包含tbody的table
              // let table = document.querySelectorAll("table")[5];
              // // 向表二的table中添加表头
              // table.tHead = thead;
              // console.log(table);
              const table2 = document.querySelector(
                "#table2 div.el-table__body-wrapper table"
              );
              // 生成表格
              const wb = XLSX.utils.table_to_book(table2, { sheet: "sheet 1" });
              // 下载表格
              XLSX.writeFile(wb, "设备编码识别结果统计表.xlsx");
            }
          } else {
            throw new Error("获取数据失败");
          }
        } catch (err) {
          console.log("获取数据失败", err);
        }
      } else {
        this.$message.error("请选择文件");
      }
    },
    // 下载表格1
    async downloadTable1(action) {
      // console.log(this.selectedId);
      axios.get(`http://119.91.200.89:8081/equip/query/createTable1?fileInfoId=`+this.selectedId, {
        responseType: 'blob', // 设置响应类型为 blob
        headers: {
          // 'Content-Type': 'application/x-www-form-urlencoded',application/octet-stream
          'Accept': '*/*'
        },
      }).then(response => {
        console.log(response, "res",response.headers);
        const blob = new Blob([response.data]); // 创建 Blob 对象
        const url = window.URL.createObjectURL(blob); // 创建 URL 对象
        const link = document.createElement('a'); // 创建 a 标签对象
        link.href = url; // 将 Blob 对象赋值给 a 标签的 href 属性
        link.download = this.getFileName(response.headers['content-disposition']); // 获取文件名，并赋值给 a 标签的 download 属性
        document.body.appendChild(link);
        link.click(); // 模拟点击 a 标签进行下载
        window.URL.revokeObjectURL(link.href) //释放url
        document.body.removeChild(link) //释放标签

      }).catch(error => {
        console.error(error);
      });
    },
    // 下载表格2
    async downloadTable2(action) {
      // console.log(this.selectedId);
      axios.get(`http://119.91.200.89:8081/equip/query/createTable2?fileInfoId=`+this.selectedId, {
        responseType: 'blob', // 设置响应类型为 blob
        headers: {
          // 'Content-Type': 'application/x-www-form-urlencoded',application/octet-stream
          'Accept': '*/*'
        },
      }).then(response => {
        console.log(response, "res",response.headers);
        const blob = new Blob([response.data]); // 创建 Blob 对象
        const url = window.URL.createObjectURL(blob); // 创建 URL 对象
        const link = document.createElement('a'); // 创建 a 标签对象
        link.href = url; // 将 Blob 对象赋值给 a 标签的 href 属性
        link.download = this.getFileName(response.headers['content-disposition']); // 获取文件名，并赋值给 a 标签的 download 属性
        document.body.appendChild(link);
        link.click(); // 模拟点击 a 标签进行下载
        window.URL.revokeObjectURL(link.href) //释放url
        document.body.removeChild(link) //释放标签

      }).catch(error => {
        console.error(error);
      });
    },
    // 下载标注文件
    async downloadFile(action) {
      axios.get(`http://119.91.200.89:8081/equip/highlight/downLoad`, {
        responseType: 'blob', // 设置响应类型为 blob
        headers: {
          // 'Content-Type': 'application/x-www-form-urlencoded',application/octet-stream
          'Accept': '*/*'
        },
        params: {
          fileInfoId: this.selectedId
        }
      }).then(response => {
        console.log(response, "res");
        const blob = new Blob([response.data]); // 创建 Blob 对象
        const url = window.URL.createObjectURL(blob); // 创建 URL 对象
        const link = document.createElement('a'); // 创建 a 标签对象
        link.href = url; // 将 Blob 对象赋值给 a 标签的 href 属性
        link.download = this.getFileName(response.headers['content-disposition']); // 获取文件名，并赋值给 a 标签的 download 属性
        document.body.appendChild(link);
        link.click(); // 模拟点击 a 标签进行下载
        window.URL.revokeObjectURL(link.href) //释放url
        document.body.removeChild(link) //释放标签

      }).catch(error => {
        console.error(error);
      });
    },
    getFileName(contentDisposition) {
      const startIndex = contentDisposition.indexOf('filename=') + 9;
      const endIndex = contentDisposition.length;
      return decodeURIComponent(contentDisposition.substring(startIndex, endIndex));
    },
    // 选中状态改变
    handleSelectionChange(val) {
      console.log("选中的数据", val);
      this.selection = val.map((item) => item.fileInfoId);
      if(val.length===1){
        this.selectedId = this.selection[0];
      }
      // console.log(val.fileInfoId,"awdwx",this.selectedId);
    },
    // 下载操作
    handelDownload(row) {
      this.$message.error("敬请期待");
      console.log(row);
    },
    // 初始页currentPage、初始每页数据数pagesize和数据data
    handleSizeChange(size) {
      this.pageSize = size;
    },
    handleCurrentChange(currentPage) {
      this.currentPage = currentPage;
    },
    // 表格数据列文本修饰
    handleFormatter(row, column) {
      if (column.property === "codeNum") {
        // 计算提取编码数
        return row.rightNum + row.faultNum;
      } else if (column.property === "fileSize") {
        // 计算文件大小
        let res = "";
        if (row.fileSize < 1000000) {
          res = (row.fileSize / 1024).toFixed(0) + "KB";
        } else {
          res = (row.fileSize / 1024 / 1024).toFixed(2) + "MB";
        }
        return res;
      } else {
        return row[column.property];
      }
    },
  },
};
</script>

<style lang="less" scoped>
@import url("../../assets/css/main.less");
.box {
  position: relative;
  padding: 0px;
  margin-bottom: 20px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;
  .el-form-item {
    margin: 20px 40px 10px 20px;
  }
}
.table-container {
  padding: 10px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;
  .el-table {
    height: 70vh;
    overflow: scroll;
  }
  .pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 40px;
    margin-top: 0px;
    background-color: #ffffff;
  }
}
//数据表格表头选框
.el-checkbox__input.is-disabled .el-checkbox__inner {
  background-color: #ffffff;
}
</style>
