<template>
  <div class="example-full">
    <!-- 选择工厂，填写系统码 -->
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
      <div class="input-code">
        系统码：
        <el-input placeholder="请输入系统码" v-model="systemCode" size="small">
        </el-input>
        机组号：
        <el-input
          placeholder="请输入机组号（必填）"
          v-model="unit"
          size="small"
        >
        </el-input>
      </div>
    </div>

    <!-- 上传 -->
    <div class="box flex">
      <!-- 拖拽上传 -->
      <span class="file-uploads" @dragover="fileDragover" @drop="fileDrop">
        <div class="el-upload-dragger" style="height: 100px">
          <i class="el-icon-upload" style="margin-top: 5px"></i>
          <div class="el-upload__text">{{ chooseBtnText }}</div>
        </div>
        <label for="file"></label>
        <form ref="uploadForm" method="post" enctype="multipart/form-data">
          <input
            id="file"
            ref="fileInput"
            type="file"
            name="file[]"
            multiple="multiple"
            @change="selectFiles"
          />
        </form>
      </span>
      <!-- 选择文件上传 -->
      <div class="file-choose">
        <label class="el-button el-button--default" for="file">
          <span for="file">选择文件</span>
        </label>
      </div>
      <!-- 开始上传按钮 -->
      <el-button
        type="primary"
        round
        :disabled="files.length == 0"
        @click.prevent="onSubmitFiles"
      >
        {{ isUploading ? "正在上传..." : "开始上传" }}
      </el-button>
    </div>

    <!-- 查询结果 -->
    <div class="table_container box" style="margin:0">
      <el-table
        :data="tableData"
        highlight-current-row
        stripe
        border
        max-height="528"
        height="528"
        size="medium"
        style="width: 100%"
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
          property="status"
          align="center"
          label="状态"
          min-width="200"
        ></el-table-column>
        <el-table-column
          property="codeNum"
          align="center"
          label="编码数"
          min-width="100"
        ></el-table-column>

        <el-table-column align="center" label="操作" width="240">
          <template #default="scope">
            <el-button
              @click="openDetailsTable(scope.row.details)"
              type="text"
              size="small"
              v-show="scope.row.success"
            >
              查看编码详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 查看编码详情表 -->
    <el-dialog
      title="物资编码识别及信息表"
      v-model="dialog1Visible"
      width="70%"
    >
      <el-table :data="detailsTableData" style="width: 100%">
        <el-table-column
          property="code"
          align="center"
          label="编码"
          min-width="200"
        ></el-table-column>
        <el-table-column
          property="facility"
          align="center"
          label="电厂"
          width="200"
        ></el-table-column>
        <el-table-column
          property="unit"
          align="center"
          label="机组号"
          width="200"
        ></el-table-column>
        <el-table-column
          property="systemCode"
          align="center"
          label="系统码"
          width="200"
        ></el-table-column>
      </el-table>
      <template #footer><div class="dialog-footer">
        <el-button @click="dialog1Visible = false"> 取 消 </el-button>
      </div></template></el-dialog>
  </div>
</template>

<script>
import FileUpload from "vue-upload-component";
import { flowChartEntryFiles } from "@/api/wuzi";
export default {
  components: {
    FileUpload,
  },
  data() {
    return {
      factorys: [
        { name: "秦一厂", value: "QS0" },
        { name: "方家山", value: "QS1" },
        { name: "秦二厂", value: "QS2" },
        { name: "秦三厂", value: "QS3" },
      ], // 可选择的工厂
      facility: "QS0", // 选中的工厂
      systemCode: "", // 系统码
      unit: "", // 机组号
      files: { length: 0 }, //上传文件列表
      isUploading: false, // 是否正在上传
      tableData: [], // 查询返回的结果数组
      detailsTableData: [], // 编码详情数据
      dialog1Visible: false, // 是否打开查看编码详情模态框
    };
  },
  computed: {
    chooseBtnText() {
      console.log("文件", this.files);
      if (this.files && this.files.length > 0) {
        return "已选择" + this.files.length + "个文件";
      } else {
        return "上传文件";
      }
    },
  },
  methods: {
    // 拖拽结束
    fileDragover(e) {
      e.preventDefault();
    },
    // 拖拽上传
    fileDrop(e) {
      e.preventDefault();
      const files = e.dataTransfer.files; // 获取到上传的文件对象数组

      if (!files || files.length === 0) return;

      this.$refs.fileInput.files = files;
      this.files = files;
      console.log("拖拽选中" + files.length + "个文件");
    },

    // 选择文件
    selectFiles(event) {
      const files = event.target.files;

      if (!files || files.length === 0) return;

      this.files = files;
      console.log("选中" + files.length + "个文件");
    },
    // 上传文件
    async onSubmitFiles() {
      if (this.unit === null || this.unit === "") {
        this.$message.error("机组号不能为空");
        return false;
      }
      let req = new FormData(this.$refs.uploadForm);
      req.append("facility", this.facility);
      req.append("systemCode", this.systemCode);
      req.append("unit", this.unit);
      this.isUploading = true;
      let res = await flowChartEntryFiles(req);
      this.isUploading = false;
      if (res && res.success) {
        this.tableData = res.data;
        this.$message(res.message);
        console.log("上传成功", res);
      } else {
        console.log("上传失败", res);
      }
    },
    // 格式化表格中的 是否成功
    isSuccess(row, col) {
      if (row && row.success) {
        return "是";
      }
      return "否";
    },
    // 打开查看详情表格
    openDetailsTable(details) {
      this.detailsTableData = details;
      this.dialog1Visible = true;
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
/* 数据列表边距 */
.table_container.box {
  padding: 0 0 0 0;
}
/* 表格单元格文本居中 */
.centerText {
  text-align: center !important;
}
.input-code {
  margin-top: 20px;
  font-size: smaller;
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
