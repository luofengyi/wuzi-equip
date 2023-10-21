<template>
  <div>
    <!--文件上传使用密码-->
    <el-dialog
      title="请输入使用密码"
      :visible.sync="passwordVisible"
      width="30%"
      center
    >
      <el-input
        v-model="password"
        placeholder="请输入使用密码"
        show-password
        autofocus
      ></el-input>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="confirmPassword">确 定</el-button>
      </span>
    </el-dialog>
    <!-- 表头 上传文件 -->
    <div class="box">
      <div class="el-upload el-upload--text left-box">
        <file-upload 
          class="el-upload__input" 
          ref="upload"
          :multiple="true" 
          :drop="true" 
          :add-index="addIndex" 
          v-model="files"
          :thread="3" 
          :disabled="uploadDisable" 
          :timeout="600 * 1000" 
          :directory="directory" 
          :postAction="postAction"
          :custom-action="submitUpload" 
          @input-filter="inputFilter" 
          @input-file="inputFile" 
        >
          <div :class="{
            'el-upload-dragger': true,
            '.el-upload-dragger:hover': false,
            'is-dragover': $refs.upload && $refs.upload.dropActive && (!uploadDisable),
            'upload-box': true,
          }">
            <i class="el-icon-upload" style="margin-top: 10px"></i>
            <div class="el-upload__text">将文件拖到此处</div>
          </div>
        </file-upload>
      </div>
      <div class="right-box">
        <el-select class="sysSelection" v-model="sysType" placeholder="电厂类型">
          <el-option
            v-for="item in sysTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
        <label class="el-button el-button--default" :class="{ btn_disabled: uploadDisable }" :for="name">
          <span :for="name">选择文件</span>
        </label>
        <label class="el-button el-button--default" :class="{ btn_disabled: uploadDisable }" @click="onAddFolder">
          <span>选择文件夹</span>
        </label>
        <label class="el-button el-button--default" :class="{ btn_disabled: uploadDisable }" type="primary" round
          :disabled="files.length == 0" @click.prevent="$refs.upload.active = true" v-if="failFileNum === 0">
          <span>上传所有</span>
        </label>
        <label class="el-button el-button--default" :class="{ btn_disabled: uploadDisable }" type="success" round
          :disabled="files.length == 0" @click.prevent="removeSuccessFile()">
          <span>移除成功文件</span>
        </label>
        <label class="el-button el-button--default" :class="{ btn_disabled: uploadDisable }" type="danger" round
          :disabled="files.length == 0" @click.prevent="$refs.upload.clear()">
          <span>移除所有</span>
        </label>
        <el-button @click="passwordVisible = true">授权</el-button>
      </div>
    </div>

    <!-- 上传详细情况 -->
    <p class="panel">
      <span style="margin-right: 20px; margin-left: 18px; font-size: 15px">
        列表个数：{{ files.length }}
      </span>
      <span style="margin-right: 20px; font-size: 15px">
        成功：{{ successFileNum }}
      </span>
      <span style="margin-right: 20px; font-size: 15px">
        失败：{{ failFileNum }}
      </span>
    </p>

    <!-- 表格 展示数据-->
    <div class="table-container">
      <el-table 
        class="table" 
        :data="files"
        :cell-style="cellStyle" 
        :header-cell-style="headerStyle" 
        highlight-current-row 
        stripe 
        max-height="595" 
        size="medium"
        empty-text="暂无文件上传" 
      >
        <el-table-column :formatter="fileName" label="文件名" min-width="30%" align="center" show-overflow-tooltip></el-table-column>
        <el-table-column label="文件大小" min-width="10%" :formatter="fileSize" align="center"></el-table-column>
        <el-table-column label="上传进度" min-width="20%" align="center">
          <template slot-scope="scope">
            <el-progress color="#5fb878" :text-inside="true" :stroke-width="20"
              :percentage="Number(scope.row.progress)"></el-progress>
          </template>
        </el-table-column>
        <el-table-column label="当前状态" min-width="10%" align="center">
          <template slot-scope="scope">
            <span v-if="scope.row.response.success == true">解析成功</span>
            <span v-else-if="scope.row.response.success == false && scope.row.success
              ">
              解析失败
            </span>
            <span v-else-if="scope.row.status == 10000">上传成功</span>
            <span v-else-if="scope.row.success">上传成功</span>
            <span v-else-if="$refs.upload.active === true && scope.row.progress == '0.00'
              ">
              准备上传
            </span>
            <span v-else-if="scope.row.active">上传中...</span>
            <span v-else>未上传</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="30%" align="center">
          <template slot-scope="scope">
            <el-button @click.prevent="
              scope.row.active
                ? $refs.upload.update(scope.row, { error: 'cancel' })
                : false
              " type="warning" size="mini" v-if="scope.row.active">
              取消
            </el-button>
            <el-button @click.prevent="
              $refs.upload.update(scope.row, {
                active: true,
                error: '',
                progress: '0.00',
                success: false,
              })
              " type="primary" size="mini" v-else v-show="scope.row.response.success != true" :disabled=uploadDisable>
              上传
            </el-button>

            <el-button size="mini" v-show="scope.row.response.wordPath">
              <a :href="scope.row.response.wordPath" target="_blank"> 下载 </a>
            </el-button>
            <el-button @click.prevent="$refs.upload.remove(scope.row)" type="danger" size="mini" :disabled=uploadDisable>
              移除
            </el-button>
            <el-button @click="openInfoTable(scope.row.response.fileName)" type="success" size="mini"
              v-show="scope.row.response.success">
              查看
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import FileUpload from "vue-upload-component";
import {
  getResAnalysis,
  getOneFileAnalysis,
  getOneFileResult,
  createTable1,
  createTable2,
  getHighlightUrl,
} from "@/api/wuzi";
import { sysOptions } from '@/constant/machine';
export default {
  components: {
    FileUpload,
  },

  data() {
    return {
      files: [], //文件列表
      addIndex: false,
      name: "file",
      passwordVisible: true,
      password: "WUZI@nuclear2022",
      uploadDisable: false,
      directory: false, // 是否支持上传文件夹
      postAction: "/upload/MultiPartupload",
      headers: {
        "Content-Type": "multipart/form-data",
      },
      sysType:'',
      sysTypeOptions:sysOptions,
      uploadAuto: false, // 是否自动上传
      postAction: "/upload/MultiPartupload",
      tableData1: [],
      tableData2: [],
      selection: [], // 选中的文件名数组
      dialog1Visible: false,
      dialog2Visible: false,
    };
  },
  computed: {
    // 计算上传成功数
    successFileNum() {
      let num = 0;
      this.files.map((item) => {
        if (item.response.status == 10000) {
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
        if (item.response.status == 10001) {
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
        // console.log("update");

        if (newFile.active && !oldFile.active) {
          // beforeSend
          // console.log("beforeSend");
        }
        if (newFile.progress !== oldFile.progress) {
          // progress
          // console.log("progress");
        }
        if (newFile.error && !oldFile.error) {
          // error
          // console.log("error");
        }
        if (newFile.success && !oldFile.success) {
          // success
          // console.log("success");
          if (this.successFileNum === this.files.length) {
            // this.openResultTable();
          }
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
      // formData.append("test", file.file, file.file.filename || file.name);
      formData.append("files", file.file);
      formData.append("type", 0);
      formData.append("fac", this.sysType);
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
    // 移除成功文件
    removeSuccessFile() {
      this.files = this.files.filter((item) => {
        return item.response.status != 10000
      })
      // this.files.map((item) => {
      //   if (item.response.status == 10000) {
      //     this.$refs.upload.clear();
      //   }
      // });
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

    // 使用密码校验
    confirmPassword() {
      if (this.password === "WUZI@nuclear2022") {
        this.passwordVisible = false;
        this.uploadDisable = false;
        this.$message.success("授权成功请使用！");
      } else {
        this.$message.error("密码错误请重试！");
      }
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
.box {
  // position: relative;
  display: flex;
  flex-direction: row;
  padding: 10px;
  height: 15%;
  margin-bottom: 10px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;

  .left-box {
    .upload-box {
      height: 120px;
    }
  }

  .right-box {
    flex: 1 0 0;
    flex-direction: row;
    margin: 40px 40px;
    font-size: 14px;
    .sysSelection{
      width: 120px;
      margin-right: 10px;
      :hover {
        color: #409EFF;
        border-color: #c6e2ff;
        background-color: #ecf5ff;
      }
    }
  }
}

.panel {
  margin: 10px 0;
  padding: 10px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;
}

.table-container {
  height: 80%;
  padding: 10px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;

  .table {
    border-radius: 4px;
  }
}

.footer {
  position: fixed;
  right: 30px;
  bottom: 20px;
}

/* 表格单元格文本居中 */
/* 数据列表边距 */
.btn_disabled {
  color: #fff;
  background-color: #a0cfff;
  border-color: #a0cfff;
}

.btn_disabled:hover {
  cursor: not-allowed;
  background-image: none;
}
</style>
