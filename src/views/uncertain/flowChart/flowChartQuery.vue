<template>
  <div class="example-full">
    <!-- 选择工厂 -->
    <div class="box">
      <el-radio-group v-model="facility">
        <el-radio
          v-for="(factory, index) in factorys"
          :label="factory.value"
          :key="index"
        >
          {{ factory.name }}({{ factory.value }})
        </el-radio>
      </el-radio-group>
    </div>

    <!-- 查询 -->
    <div class="box">
      <span style="font-size:14px;color:#666666">设备全码：</span>
      <el-input placeholder="请输入设备全码" v-model="fullcode" clearable>
      </el-input>
      <el-checkbox v-model="includeUnit">是否包含机组号</el-checkbox>
      <el-button
        type="primary"
        round
        :disabled="fullcode.length === 0"
        @click="fullcodeInquire"
      >
        查询
      </el-button>
    </div>

    <!-- 查询结果 -->
    <div class="table_container box" style="margin:0">
      <el-table
        ref="table0"
        :data="tableData"
        highlight-current-row
        stripe
        border
        max-height="648"
        height="648"
        size="medium"
        style="width: 100%"
        :empty-text="emptyText"
        :cell-style="cellStyle"
        :header-cell-style="headerStyle"
      >
        <el-table-column type="index" width="50"> </el-table-column>
        <el-table-column
          property="filename"
          align="center"
          label="文件名"
          min-width="200"
        ></el-table-column>
        <el-table-column
          property="facility"
          align="center"
          label="电厂"
          min-width="100"
        ></el-table-column>
        <el-table-column
          property="unit"
          align="center"
          label="机组号"
          min-width="100"
        ></el-table-column>
        <el-table-column
          property="systemCode"
          align="center"
          label="系统码"
          min-width="100"
        ></el-table-column>
        <el-table-column
          property="code"
          align="center"
          label="编码"
          min-width="100"
        ></el-table-column>
        <el-table-column
          property="times"
          align="center"
          label="出现次数"
          min-width="100"
        ></el-table-column>
        <el-table-column align="center" label="操作" width="200">
          <template slot-scope="scope">
            <el-button
              type="primary"
              size="mini"
              @click="downloadOneFile(scope.row.filename)"
            >
              下载
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>
name

<script>
// import FileUpload from "vue-upload-component";
import { inquire } from "@/api/wuzi";
export default {
  // components: {
  //   FileUpload,
  // },
  data() {
    return {
      factorys: [
        { name: "秦一厂", value: "QS0" },
        { name: "方家山", value: "QS1" },
        { name: "秦二厂", value: "QS2" },
        { name: "秦三厂", value: "QS3" },
      ], // 可选择的工厂
      facility: "QS0", // 选中的工厂
      fullcode: "", //设备全码
      includeUnit: false, // 是否包含机组号
      tableData: [], // 查询返回的结果数组
      emptyText: "未进行查询", // 是否显示结果
    };
  },
  methods: {
    // 设备全码查询
    async fullcodeInquire() {
      let req = {
        facility: this.facility,
        fullcode: this.fullcode,
        includeUnit: this.includeUnit,
      };
      try {
        let res = await inquire(req);
        if (res.code == 0) {
          this.emptyText = "查询无结果";
          console.log(res.message);
          this.tableData = res.data;
        } else {
          this.emptyText = "查询失败";
          console.log(this.message);
          throw new Error("获取数据失败");
        }
      } catch (err) {
        this.emptyText = "查询失败";
        console.log("获取数据失败", err);
      }
    },
    // 下载一个文件
    downloadOneFile(filePath) {
      let path =
        "http://10.30.94.48:8888/download_" + encodeURIComponent(filePath);
      console.log("文件路径", filePath, path);
      window.open(path);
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

<style scoped>
.box {
  position: relative;
  padding: 10px;
  margin-bottom: 20px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;
}
.el-form-item {
  margin: 20px 20px 0 0;
}
/* 表格单元格文本居中 */
.centerText {
  text-align: center !important;
}
/* 数据列表边距 */
.table_container.box {
  padding: 0 0 0 0;
}
.box .el-input {
  width: 200px;
  margin-right: 30px;
}
.box .el-checkbox {
  margin-right: 30px;
}
.box.flex {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}
.box.flex div:nth-child(2) {
  margin: 0 30px;
}
</style>
