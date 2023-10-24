<template>
  <div>
    <!-- 表头 上传文件 -->
    <div class="box">
      <div tabindex="0" class="el-upload el-upload--text left-box" style="height: 30px">
        <file-upload
          class="el-upload__input" 
          ref="upload"
          :multiple="true" 
          :drop="true" 
          :add-index="addIndex" 
          v-model="files"
          :thread="3" 
          :timeout="600 * 1000" 
          :directory="directory" 
          :postAction="postAction" 
          :custom-action="submitUpload"
          @input-file="inputFile"
        >
          <div :class="{
            'el-upload-dragger': true,
            'upload-box': true,
            'is-dragover': $refs.upload && $refs.upload.dropActive,
          }">
            <i class="el-icon-upload" style="margin-top: 10px"></i>
            <div class="el-upload__text">将文件拖到此处</div>
          </div>
        </file-upload>
      </div>
      <div class="right-box">  
        <label class="el-button el-button--default" :for="name">
          <span :for="name">选择文件</span>
        </label>
        <label class="el-button el-button--default" @click="onAddFolder">
          <span>选择文件夹</span>
        </label>
        <label v-if="failFileNum === 0" class="el-button el-button--default" type="primary" round :disabled="files.length == 0"
          @click.prevent="analysAllFile">
          <span>解析所有</span>
        </label>
        <label class="el-button el-button--default" type="warning" round :disabled="files.length == 0"
          @click.prevent="$refs.upload.active = false">
          <span>取消所有</span>
        </label>
        <label class="el-button el-button--default" type="success" round :disabled="files.length == 0"
          @click.prevent="removeSuccessFile()">
          <span>移除成功文件</span>
        </label>
        <label class="el-button el-button--default" type="danger" round :disabled="files.length == 0"
          @click.prevent="$refs.upload.clear()">
          <span>移除所有</span>
        </label>
      </div>
    </div>

    <!-- 上传详细情况 -->
    <p class="panel">
      <span style="margin-right:20px;margin-left:18px;font-size: 15px;">
        列表个数：{{ files.length }}
      </span>
      <span style="margin-right:20px;font-size: 15px;">
        成功：{{ successFileNum }}
      </span>
      <span style="margin-right:20px;font-size: 15px;">
        失败：{{ failFileNum }}
      </span>
    </p>

    <!-- 表格 展示数据-->
    <div class="table-container">
      <el-table class="table" 
        :data="files" 
        highlight-current-row 
        stripe 
        size="medium" 
        max-height="580"
        empty-text="暂无数据上传" 
        :cell-style="cellStyle" 
        :header-cell-style="headerStyle"
      >
        <el-table-column property="response.data.factory" label="电厂" min-width="10%" align="center"></el-table-column>
        <el-table-column :formatter="fileName" label="文件名" min-width="10%"
          :show-overflow-tooltip="true" align="center"></el-table-column>
        <el-table-column :formatter="fileSize" label="文件大小" min-width="10%" align="center">
          <template slot-scope="scope">
            {{ (scope.row.size / 1024 / 1024).toFixed(2) }} MB
          </template>
        </el-table-column>
        <el-table-column label="上传进度" min-width="12%" align="center">
          <template slot-scope="scope">
            <el-progress color="#5fb878" :text-inside="true" :stroke-width="20"
              :percentage="Number(scope.row.progress)"></el-progress>
          </template>
        </el-table-column>

        <el-table-column label="当前状态" min-width="10%" align="center">
          <template slot-scope="scope">
            <span v-if="scope.row.response.status == 10000">解析成功</span>
            <span v-else-if="scope.row.response.status == 400 || scope.row.response.status == 10001">
              解析失败
            </span>
            <span v-else-if="scope.row.progress == '100.00'">解析中...</span>
            <span v-else-if="scope.row.success">解析中...</span>
            <span v-else-if="$refs.upload.active === true && scope.row.progress == '0.00'
              ">
              准备解析
            </span>
            <span v-else-if="scope.row.active">解析中...</span>
            <span v-else>未解析</span>
          </template>
        </el-table-column>

        <el-table-column :formatter="codeNum" label="提取编码数" min-width="10%" align="center"></el-table-column>
        <el-table-column property="response.data.rightNum" label="现有编码数" min-width="10%" align="center"></el-table-column>
        <el-table-column property="response.data.faultNum" label="失效编码数" min-width="10%" align="center"></el-table-column>
        <el-table-column :formatter="faultRate" label="失效占比" min-width="10%" align="center"></el-table-column>
        <el-table-column label="操作" min-width="15%" align="center">
          <template slot-scope="scope">
            <el-button 
              v-if="scope.row.active"
              type="warning" 
              size="mini"
              @click.prevent="handleSingleAnalys('cancel',scope.row)"
            >取消</el-button>
            <el-button 
              v-else 
              v-show="scope.row.response.success != true"
              type="primary" 
              size="mini"
              @click.prevent="handleSingleAnalys('analys',scope.row)"
            >解析</el-button>
            <el-button size="mini" v-show="scope.row.response.wordPath">
              <a :href="scope.row.response.wordPath" target="_blank"> 下载 </a>
            </el-button>
            <el-button @click.prevent="$refs.upload.remove(scope.row)" type="danger" size="mini">
              移除
            </el-button>
            <el-button @click="openInfoTable(scope.row.response.data.fileName)" type="success" size="mini"
              v-show="scope.row.response.status === 10000">
              查看
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-dialog class="dialog" :visible.sync="selectInfoVisible" width="30%">
      <el-form
        ref="form"
        :model="formData" 
        :rules="rules"
        label-position="right"
      >
        <el-form-item label="文件上传路径" prop="filePath">
          <el-col :span="15">
            <el-input v-model="formData.filePath" placeholder="请输入文件上传路径"></el-input>
          </el-col>
        </el-form-item>
        <el-form-item label="是否需要工厂号" prop="isFactory">
          <el-radio-group v-model="formData.isFactory">
            <el-radio label="1">需要</el-radio>
            <el-radio label="0">不需要</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="是否需要设备号" prop="isEquipmentCode">
          <el-radio-group v-model="formData.isEquipmentCode">
            <el-radio label="1">需要</el-radio>
            <el-radio label="0">不需要</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="其他关键词" prop="otherWord">
          <el-col :span="15">
            <el-input v-model="formData.otherWord" placeholder="请输入文件上传路径"></el-input>
          </el-col>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="selectInfoVisible=false">取消</el-button>
        <el-button type="primary" @click="confirmAnalys">确定解析</el-button>
      </span>
    </el-dialog>
    <!-- 查看选中文件中的物资编码识别及信息表（表一） -->
    <el-dialog title="物资编码识别及信息表" :visible.sync="dialog1Visible" width="64%">
      <hr />
      <el-table id="table1" :data="tableData1" style="width: 100%">
        <el-table-column property="fac" label="电厂" min-width="10%"></el-table-column>
        <el-table-column property="file_name" label="文件名" min-width="20%"></el-table-column>
        <el-table-column property="file_size" label="文件大小" min-width="10%"></el-table-column>
        <el-table-column property="code" label="物资编码" min-width="10%"></el-table-column>
        <el-table-column property="state" label="识别状态分类" min-width="12%"></el-table-column>
      </el-table>
      <hr style="color:#cccccc" />
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialog1Visible = false"> 取 消 </el-button>
        <el-button type="success" @click="downloadTable1()"> 下 载 </el-button>
      </div>
    </el-dialog>

    <!-- 查看选中文件中的物资编码识别结果统计表（表二） -->
    <el-dialog title="物资编码识别结果统计表" :visible.sync="dialog2Visible" width="90%">
      <el-table id="table2" :data="tableData2" style="width: 100%">
        <el-table-column property="fac" label="电厂" min-width="10%"></el-table-column>
        <el-table-column property="file_name" label="文件名" min-width="10%"></el-table-column>
        <el-table-column property="file_size" label="文件大小" min-width="10%"></el-table-column>
        <el-table-column :formatter="codeNum" label="提取编码数" min-width="10%"></el-table-column>
        <el-table-column property="right_num" label="现有编码数" min-width="10%"></el-table-column>
        <el-table-column property="fault_num" label="失效编码数" min-width="10%"></el-table-column>
        <el-table-column property="fault_per" label="失效占比" min-width="10%"></el-table-column>
      </el-table>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialog2Visible = false">取 消</el-button>
        <el-button type="success" @click="downloadTable2()"> 下 载 </el-button>
      </div>
    </el-dialog>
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
export default {
  components: { FileUpload, },
  data() {
    return {
      files: [], //文件列表
      addIndex: false,
      name: "file",
      directory: false, // 是否支持上传文件夹
      uploadAuto: false, // 是否自动上传
      postAction: "/equip/classify/classify",
      currentRow: null,//用以单个解析时存参
      showDataColumn: [{
        label: "电厂",
        prop: "factory",
        width: "",
        formatter: "",
      }, {
        label: "文件名",
        prop: "filename",
        width: "",
        formatter: "",
      }, {
        label: "文件大小",
        prop: "filesize",
        width: "",
        formatter: "",
      }, {
        label: "上传进度",
        prop: "progress",
        width: "",
        formatter: "",
      }, {
        label: "当前状态",
        prop: "status",
        width: "",
        formatter: "",
      }, {
        label: "提取编码数",
        prop: "codeNum",
        width: "",
        formatter: "",
      }, {
        label: "现有编码数",
        prop: "rightNum",
        width: "",
        formatter: "",
      }, {
        label: "失效编码数",
        prop: "faultNum",
        width: "",
        formatter: "",
      },
      {
        label: "失效占比",
        prop: "faultRate",
        width: "",
      },
      ],
      formData:{
        filePath: '1',
        isFactory: '1',
        isEquipmentCode: '1',
        otherWord: '1',
      },
      rules:{
        filePath:[
          { required: true, message:'请输入文件上传路径', trigger:'blur'},
        ],
        isFactory:[
          { required: true, message:'请选择', trigger:'blur'},
        ],
        isEquipmentCode:[
          { required: true, message:'请选择', trigger:'blur'},
        ],
        // otherWord:[],
      },
      tableData1: [],
      tableData2: [],
      selection: [], // 选中的文件名数组
      selectInfoVisible: false,
      dialog1Visible: false,
      dialog2Visible: false,
    };
  },
  computed: {
    // 计算上传成功数
    successFileNum() {
      let num = 0;
      this.files.map((item) => {
        if (item.response.status === 10000) {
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
        if (item.response.status === 10001 || item.response.status === 400) {
          num++;
        }
      });
      return num;
    },
  },
  methods: {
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
          if (this.successFileNum === this.files.length) {
            this.openResultTable();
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
      formData.append("file", file.file);
      formData.append("type", 0);
      formData.append("filePath", this.formData.filePath);
      formData.append("isFactory", this.formData.isFactory);
      formData.append("isEquipmentCode", this.formData.isEquipmentCode);
      formData.append("otherWord", this.formData.otherWord);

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
    // 解析所有
    analysAllFile(){
      this.selectInfoVisible = true;
    },
    // 解析所有选取参数后进一步确认解析
    confirmAnalys() {
      this.$refs['form'].validate((valid)=>{
        if (valid) {
          if (!this.currentRow) {
            this.$refs.upload.active = true;
            this.selectInfoVisible = false;  
          } else {
            this.$refs.upload.update(this.currentRow, {
              active: true,
              error: '',
              progress: '0.00',
              success: false,
            });
            this.currentRow = null; // 当前单个解析文件行复原至无
            this.selectInfoVisible = false;      
          } 
        }
      });   
    },
    // 处理单个文件解析(解析、取消)
    handleSingleAnalys(type, row){
      if (type==="analys") {
        this.currentRow = row;
        this.selectInfoVisible = true;   
      } else if(type==="cancel"){
        this.$refs.upload.update(row, { error: 'cancel' });
      }
    },
    // 打开物资编码识别及信息表
    async openInfoTable(filename) {
      // 拼接文件名数组
      let fileNameList = [];
      // 查看单个文件
      if (filename) {
        fileNameList = [filename];
      } else {
        fileNameList = this.files.map((item) => {
          return item.response.data.fileName;
        });
      }
      this.selection = fileNameList;
      // 判断是否选中文件
      if (fileNameList.length) {
        try {
          // 获取表一的数据
          const data = await getOneFileResult(fileNameList);
          if (data.status === 10000) {
            // 数组合并
            let list = [];
            for (let i = 0; i < data.data.length; i++) {
              list = list.concat(data.data[i]);
              console.log(list);
            }
            console.log("表一", list);
            this.tableData1 = list;
            // 显示表一对话框
            this.dialog1Visible = true;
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
    // 下载物资编码识别及信息表
    async downloadTable1() {
      // 判断是否选中文件
      if (this.selection.length) {
        try {
          // 获取表一的数据
          const data = await createTable1(this.selection);
          if (data.status == 10000) {
            window.open(data.msg);
          } else {
            throw new Error("下载表格1失败");
          }
        } catch (err) {
          console.log("下载表格1失败", err);
        }
      } else {
        this.$message.error("请选择文件");
      }
    },
    // 打开物资编码识别结果表
    async openResultTable() {
      // 拼接文件名数组
      let fileNameList = this.files.map((item) => {
        return item.response.data.fileName;
      });
      // 判断是否选中文件
      if (fileNameList && fileNameList.length) {
        try {
          // 获取表2的数据
          const data = await getOneFileAnalysis(fileNameList);
          if (data.status === 10000) {
            let list = data.data;
            // 计算疑似比率并插入
            list = list.map((item) => {
              let totalNum = item.fault_num + item.right_num;
              let FaultRate =
                ((item.fault_num / totalNum) * 100).toFixed(2) + "%";
              item.fault_per = totalNum ? FaultRate : 0;
              return item;
            });
            this.tableData2 = list;

            // 显示表二对话框
            this.dialog2Visible = true;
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
    // 下载物资编码识别结果表
    async downloadTable2() {
      // 拼接文件名数组
      let fileNameList = this.files.map((item) => {
        return item.response.data.fileName;
      });
      // 判断是否选中文件
      if (fileNameList && fileNameList.length) {
        try {
          // 获取物资编码识别结果表的数据
          const data = await createTable2(fileNameList);

          if (data.status === 10000) {
            window.open(data.msg);
          } else {
            throw new Error("下载表格2失败");
          }
        } catch (err) {
          console.log("下载表格2失败", err);
        }
      } else {
        this.$message.error("请选择文件");
      }
    },
    // 重新上传失败文件
    reloadFailFile() {
      this.files.map((item) => {
        if (!item.response.status === 10000) {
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
      this.files = this.files.filter((item) => {
        return item.response.status != 10000
      })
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
    // 计算提取编码数
    codeNum(row, column) {
      let totalNum = 0;
      if (row.response.data) {
        // 判断是上传表还是结果表
        if (row.success) {
          totalNum = row.response.data.rightNum + row.response.data.faultNum;
        } else {
          totalNum = row.right_num + row.fault_num;
        } 
        if (totalNum === 0) {
          return 0;
        }
      }
      return totalNum ? totalNum : "";
    },
    highlightUrl(row) {
      if (row.response.status === 10000) {
        window.open(row.response.data.highlightUrl);
      }

    },
    // 计算失效占比
    faultRate(row, column) {
      let totalNum = 0;
      if (row.response.data) {
        if (row.success) {
          totalNum = row.response.data.rightNum + row.response.data.faultNum;
        } 
        if (totalNum) {
          let rate =
            ((row.response.data.faultNum / totalNum) * 100).toFixed(2) + "%";
          return rate;
        } 
      }
      if (row.response.status === 10000 && totalNum === 0) {
        return "0.00%";
      }
      return "";
    },
    // spv格式化
    spvFormatter(row, column) {
      if (row.response.status === 10000) {
        return row.response.data.spv;
      } else {
        return "";
      }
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

// .dialog {
//   ::v-deep .el-dialog{
//     border-radius: 10px;
//     background-color: #e5edf8;
//     .el-dialog__header{
//       display: none;
//     }
//     .el-dialog__body {
//       padding: 0 0;
//       margin: 10px 10px;
//       border: 1px solid #cccccc;
//     }
//     .el-dialog__footer {
//       padding: 0 10px 10px 10px;
//     }
//   }
//   ::v-deep .el-form{
//     border-radius: 4px;
//     // background-color: white;
//   }
// }

.footer {
  position: fixed;
  right: 30px;
  bottom: 20px;
}

/* 表格单元格文本居中 */
.centerText {
  text-align: center !important;
}
</style>
<style>
hr {
  color: #cccccc;
  margin-block-start: 16px;
  margin-block-end: 16px;
}
</style>
