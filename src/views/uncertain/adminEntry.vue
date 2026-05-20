<!-- 管理员录入 -->
<template>
  <div class="example-full">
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

    <p class="panel">
      <span style="margin-right:20px;margin-left:18px;font-size: 15px;">
        上传：{{ totalNum }}
      </span>
      <span style="margin-right:20px;font-size: 15px;">
        成功：{{ successNum }}
      </span>
      <span style="margin-right:20px;font-size: 15px;">
        失败：{{ failNum }}
      </span>
    </p>
    <!-- 查询结果 -->
    <div class="table_container box" style="margin:0">
      <el-table
        ref="table0"
        :data="tableData"
        highlight-current-row
        stripe
        max-height="600"
        height="600"
        size="medium"
        style="width: 100%"
        :cell-style="cellStyle"
        :header-cell-style="headerStyle"
      >
        <el-table-column type="index" width="50"> </el-table-column>
        <el-table-column
          property="filename"
          label="文件名"
          min-width="200"
        ></el-table-column>
        <el-table-column
          property="reason"
          label="失败原因"
          min-width="200"
        ></el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import FileUpload from "vue-upload-component";
import { adminEntryFiles } from "@/api/wuzi";
export default {
  components: {
    FileUpload,
  },
  data() {
    return {
      files: { length: 0 }, //上传文件列表
      isUploading: false, // 是否正在上传
      tableData: [], // 查询返回的结果数组
      totalNum: 0, // 总上传数
      successNum: 0, // 上传成功数
      failNum: 0, // 上传失败数
    };
  },
  computed: {
    chooseBtnText() {
      console.log("文件", this.files);
      if (this.files && this.files.length > 0) {
        return "已选择" + this.files.length + "个文件";
      } else {
        return "拖拽文件上传";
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
      let req = new FormData(this.$refs.uploadForm);
      this.isUploading = true;
      let res = await adminEntryFiles(req);
      this.isUploading = false;
      console.log(res);
      if (res && res.success) {
        this.tableData = res.data.details;
        this.totalNum = res.data.totalNum || 0;
        this.successNum = res.data.successNum || 0;
        this.failNum = res.data.failNum || 0;

        this.$message(res.message);
        console.log(res);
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
    cellStyle({ row, column, rowIndex, columnIndex }) {
      if (rowIndex % 2 === 0) {
        return "background-color:#d7dae1;color:#333333";
      }
      if (rowIndex % 2 === 1) {
        return "background-color:#e3e3e3;color:#333333";
      }
    },
    headerStyle({ row, column, rowIndex, columnIndex }) {
      return "background-color:#c7d2e3;color:#333333";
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
</style>
