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
    <!-- 上传详细情况 -->
    <p>
      <span> 上传个数：{{ files.length }} </span>
      <span> 成功：{{ successFileNum }} </span>
      <span> 失败：{{ failFileNum }} </span>
    </p>
    <!-- 上传 -->
    <div class="box flex">
      <div tabindex="0" class="el-upload el-upload--text">
        <file-upload
          class="el-upload__input"
          :multiple="true"
          :drop="true"
          :add-index="addIndex"
          v-model="files"
          :thread="3"
          :timeout="600 * 1000"
          :directory="directory"
          :postAction="postAction"
          :custom-action="submitUpload"
          @input-filter="inputFilter"
          @input-file="inputFile"
          ref="upload"
        >
          <div
            :class="{
              'el-upload-dragger': true,
              'is-dragover': $refs.upload && $refs.upload.dropActive,
            }"
            style="height: 100px"
          >
            <i class="el-icon-upload" style="margin-top: 5px"></i>
            <div class="el-upload__text">上传文件</div>
          </div>
        </file-upload>
      </div>
      <div>
        <div style="margin-bottom: 8px">上传文件夹</div>
        <label class="el-button el-button--default" @click="onAddFolder">
          <span>选择文件夹</span>
        </label>
      </div>
      <div>
        <el-button
          type="primary"
          round
          :disabled="files.length == 0"
          @click.prevent="$refs.upload.active = true"
          v-if="failFileNum === 0"
        >
          上传所有
        </el-button>
        <el-button
          type="primary"
          round
          :disabled="files.length == 0"
          @click.prevent="reloadFailFile()"
          v-else
        >
          重新上传
        </el-button>
        <el-button
          type="warning"
          round
          :disabled="files.length == 0"
          @click.prevent="$refs.upload.active = false"
        >
          取消所有
        </el-button>
        <el-button
          type="success"
          round
          :disabled="files.length == 0"
          @click.prevent="removeSuccessFile()"
        >
          移除成功文件
        </el-button>
        <el-button
          type="danger"
          round
          :disabled="files.length == 0"
          @click.prevent="$refs.upload.clear()"
        >
          移除所有
        </el-button>
      </div>
    </div>
    <!-- 查询 -->
    <div class="box">
      设备全码：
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
    <div class="table_container box">
      <el-table
        ref="table0"
        :data="tableData"
        highlight-current-row
        style="width: 100%"
      >
        <el-table-column type="index" width="50"> </el-table-column>
        <el-table-column
          property="filename"
          label="文件名"
          width="600"
        ></el-table-column>
        <el-table-column
          property="codeNum"
          label="编码数"
          width="100"
        ></el-table-column>
        <el-table-column align="center" label="操作" width="200">
          <template slot-scope="scope">
            <el-button
              type="primary"
              size="mini"
              @click="downloadOneFile(scope.filepath)"
            >
              下载
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>


<script>
import FileUpload from "vue-upload-component";
import { inquireUrl } from "@/config/config";
import { inquire } from "@/api/wuzi";
export default {
  components: {
    FileUpload,
  },

  data() {
    return {
      files: [], //上传文件列表
      addIndex: false,
      name: "file",
      directory: false, // 是否支持上传文件夹
      headers: {
        "Content-Type": "multipart/form-data",
      },
      uploadAuto: false, // 是否自动上传
      postAction: inquireUrl + "/upload",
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
    };
  },
  computed: {
    // 计算上传成功数
    successFileNum() {
      let num = 0;
      this.files.map((item) => {
        if (item.response.success) {
          num++;
        }
      });
      return num;
    },
    // 失败数
    failFileNum() {
      let num = 0;
      this.files.map((item) => {
        //
        if (item.error != "") {
          num++;
        } else if (item.success && !item.response.success) {
          num++;
        }
      });
      return num;
    },
  },
  methods: {
    // 文件过滤器
    inputFilter(newFile, oldFile, prevent) {
      // if (newFile && (!oldFile || newFile.file !== oldFile.file)) {
      //   // Create a blob field
      //   // 创建 blob 字段
      //   newFile.blob = "";
      //   let URL = window.URL || window.webkitURL;
      //   if (URL && URL.createObjectURL) {
      //     newFile.blob = URL.createObjectURL(newFile.file);
      //   }
      //   // Thumbnails
      //   // 缩略图
      //   newFile.thumb = "";
      //   if (newFile.blob && newFile.type.substr(0, 6) === "image/") {
      //     newFile.thumb = newFile.blob;
      //   }
      // }
    },
    // 添加、更新、移除文件触发事件
    inputFile(newFile, oldFile) {
      //更新
      if (newFile && oldFile) {
        // update
        console.log("update");

        if (newFile.active && !oldFile.active) {
          // beforeSend
          console.log("beforeSend");
        }
        if (newFile.progress !== oldFile.progress) {
          // progress
          console.log("progress");
        }
        if (newFile.error && !oldFile.error) {
          // error
          console.log("error");
        }
        if (newFile.success && !oldFile.success) {
          // success
          console.log("success");
        }
      }
      //删除
      if (!newFile && oldFile) {
        // remove
        if (oldFile.success && oldFile.response.id) {
          // $.ajax({
          //   type: 'DELETE',
          //   url: '/upload/delete?id=' + oldFile.response.id,
          // })
        }
      }

      //自动上传
      if (
        Boolean(newFile) !== Boolean(oldFile) ||
        oldFile.error !== newFile.error
      ) {
        if (this.uploadAuto && !this.$refs.upload.active) {
          this.$refs.upload.active = true;
        }
      }
    },
    // 自定义文件上传操作
    async submitUpload(file, component) {
      let formData = new FormData();
      formData.append("file[]", file.file, file.file.filename || file.name);
      formData.append("facility", this.facility);
      let xhr = new XMLHttpRequest();
      xhr.open("POST", file.postAction);
      return await component.uploadXhr(xhr, file, formData);
    },
    // 上传文件夹
    onAddFolder() {
      if (!this.$refs.upload.features.directory) {
        alert("Your browser does not support");
        return;
      }
      let input = this.$refs.upload.$el.querySelector("input");
      input.directory = true;
      input.webkitdirectory = true;
      this.directory = true;
      input.onclick = null;
      input.click();
      input.onclick = (e) => {
        this.directory = false;
        input.directory = false;
        input.webkitdirectory = false;
      };
    },
    // 重新上传失败文件
    reloadFailFile() {
      this.files.map((item) => {
        if (!item.response.success) {
          this.$refs.upload.update(item, {
            active: true,
            error: "",
            progress: "0.00",
            success: false,
          });
        }
      });
    },
    // 移除解析成功的文件
    removeSuccessFile() {
      this.files.map((item) => {
        if (item.response.success) {
          this.$refs.upload.remove(item);
        }
      });
    },
    // 文件名格式化
    fileName(row, column) {
      if (row.response.fileName) {
        return row.response.fileName;
      }
      let name = row.name;
      let leftIndex = name.lastIndexOf("/");
      let rightIndex = name.lastIndexOf(".");
      name = name.substring(leftIndex + 1, rightIndex);
      return name;
    },
    // 文件大小格式化
    fileSize(row, column) {
      let res = "";
      if (row.size < 1000000) {
        res = (row.size / 1024).toFixed(0) + "KB";
      } else {
        res = (row.size / 1024 / 1024).toFixed(2) + "MB";
      }
      return res;
    },
    // 设备全码查询
    async fullcodeInquire() {
      let req = new FormData();
      req.append("facility", this.facility);
      req.append("fullcode", this.fullcode);
      req.append("includeUnit", this.includeUnit);
      try {
        let res = await inquire(req);
        if (res.code == 0) {
          console.log(res.message);
          this.tableData = res.data;
        } else {
          throw new Error("获取数据失败");
        }
      } catch (err) {
        console.log("获取数据失败", err);
      }
    },
    // 下载一个文件
    downloadOneFile(filePath) {
      window.open(filePath);
    },
  },
};
</script>

<style scoped>
.box {
  padding: 20px;
  margin-bottom: 20px;
  border: 1px solid #eee;
  border-radius: 4px;
  background-color: #fff;
}
.el-form-item {
  margin: 20px 20px 0 0;
}
/* 表格单元格文本居中 */
.centerText {
  text-align: center !important;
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