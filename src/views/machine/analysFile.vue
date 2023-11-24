<template>
  <div>
    <!-- 表头 上传文件 -->
    <div class="box">
      <div class="el-upload el-upload--text left-box">
        <file-upload
          class="el-upload__input" 
          ref="upload"
          :multiple="true" 
          :drop="true" 
          :add-index="false" 
          v-model="files"
          :thread="3" 
          :timeout="600 * 1000" 
          :directory="directory" 
          :postAction="postAction" 
          :custom-action="submitUpload"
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
        <el-select class="sysSelection" v-model="sysType" placeholder="电厂类型">
          <el-option
            v-for="item in sysTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
        <label class="el-button el-button--default" for="file">
          <span for="file">选择文件</span>
        </label>
        <el-button @click="onAddFolder">选择文件夹</el-button>
        <el-button :disabled="files.length == 0" @click.prevent="$refs.upload.active = true">解析所有</el-button>
        <el-button :disabled="files.length == 0" @click.prevent="$refs.upload.active = false">取消所有</el-button>
        <el-button :disabled="files.length == 0" @click.prevent="removeSuccessFile()">移除成功文件</el-button>
        <el-button :disabled="files.length == 0" @click.prevent="$refs.upload.clear()">移除所有</el-button>
        <el-button v-show="selectedFiles.length !== 0" @click="downloadAllResults()"> 下载识别结果 </el-button>
      </div>
    </div>

    <!-- 上传详细情况 -->
    <p class="result-panel">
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
      <el-table 
        class="table" 
        :data="files" 
        highlight-current-row 
        size="medium" 
        max-height="580"
        empty-text="暂无数据上传" 
        @select="selectChange"
      >
        <el-table-column type="selection" min-width="5%" :selectable="selectRow" align="center"></el-table-column>
        <el-table-column :formatter="factory" label="电厂"  min-width="8%" align="center"></el-table-column>
        <el-table-column :formatter="fileName" label="文件名" min-width="10%" :show-overflow-tooltip="true" align="center"></el-table-column>
        <el-table-column :formatter="fileSize" label="文件大小" min-width="10%" align="center">
          <template slot-scope="scope">
            {{ (scope.row.size / 1024 / 1024).toFixed(2) }} MB
          </template>
        </el-table-column>
        <el-table-column label="上传进度" min-width="10%" align="center">
          <template slot-scope="scope">
            <el-progress color="#5fb878" :text-inside="true" :stroke-width="20" :percentage="Number(scope.row.progress)"></el-progress>
          </template>
        </el-table-column>
        <el-table-column label="当前状态" min-width="10%" align="center">
          <template slot-scope="scope">
            <span v-if="scope.row.response.status == 10000">解析成功</span>
            <span v-else-if="scope.row.response.status == 400 || scope.row.response.status == 10001">解析失败</span>
            <span v-else-if="scope.row.progress == '100.00'">解析中...</span>
            <span v-else-if="scope.row.success">解析中...</span>
            <span v-else-if="$refs.upload.active === true && scope.row.progress == '0.00'">准备解析</span>
            <span v-else-if="scope.row.active">解析中...</span>
            <span v-else>未解析</span>
          </template>
        </el-table-column>
        <el-table-column :formatter="codeNum" label="提取编码数" min-width="8%" align="center"></el-table-column>
        <el-table-column prop="response.data.rightNum" label="现有编码数" min-width="8%" align="center"></el-table-column>
        <el-table-column prop="response.data.faultNum" label="失效编码数" min-width="8%" align="center"></el-table-column>
        <el-table-column :formatter="faultRate" label="失效占比" min-width="8%" align="center"></el-table-column>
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
            <el-button type="danger" size="mini" @click.prevent="$refs.upload.remove(scope.row)">移除</el-button>
            <!-- <el-button 
              v-show="scope.row.response.status === 10000" 
              type="success" 
              size="mini"
              @click="openInfoTable(scope.row.response.data.fileInfoId)"
            >查看</el-button>
            <el-button 
              v-show="scope.row.response.status === 10000"
              type="info" 
              size="mini"
              @click="downloadFile(scope.row.response.data.fileInfoId)"
            >下载</el-button> -->
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!-- 查看选中文件中的设备编码识别及信息表（表一） -->
    <el-dialog title="设备编码识别及信息表" class="dialog" :visible.sync="dialog1Visible" width="64%">
      <el-table :data="tableData1" style="width: 100%" @select="selectInfoChange">
        <el-table-column type="selection" min-width="5%" align="center"></el-table-column>
        <el-table-column :formatter="resultFac" label="电厂" min-width="10%"  align="center"></el-table-column>
        <el-table-column :formatter="resultFileName" prop="fileName" :show-overflow-tooltip="true" label="文件名" min-width="20%"  align="center"></el-table-column>
        <el-table-column :formatter="resultFileSize" prop="fileSize" label="文件大小" min-width="10%"  align="center"></el-table-column>
        <el-table-column prop="code" label="设备编码" min-width="10%"  align="center"></el-table-column>
        <el-table-column prop="state" label="识别状态分类" min-width="12%"  align="center"></el-table-column>
      </el-table>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialog1Visible = false"> 取 消 </el-button>
        <el-button type="success" @click="downloadSingleResult()"> 下 载 </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { download } from "@/utils/download";
import axios from "axios";
import FileUpload from "vue-upload-component";
import {
  getOneFileResult,
  createTable1,
  createTable2,
} from "@/api/machine";
import { sysOptions } from '@/constant/machine';
export default {
  components: { FileUpload, },
  data() {
    return {
      files: [], //文件列表
      directory: false, // 是否支持上传文件夹
      postAction: "/equip/analys/entire",
      sysType:'Q1',
      sysTypeOptions:sysOptions,
      tableData1: [],
      selectedFiles:[], // 选中的所有文件的id 为主table服务，共给下载识别结果表
      selectedInfo: [], // 设备编码识别及信息表中选中的文件的，共给下载信息表
      dialog1Visible: false,
      selectedId:0,
      fileList:[]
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
        if (item.response.status === 10001 || item.response.status === 400) {
          num++;
        }
      });
      return num;
    },
  },
  watch:{
    files(newVal){
       this.fileList = newVal;
       this.fileList = this.fileList.map((item)=>item.file);
      console.log(this.fileList);
    }
  },
  methods: {
    // 自定义文件上传操作
    async submitUpload(file, component) {
      console.log(file.file);
      let formData = new FormData();
      formData.append("files", file.file);
      formData.append("fac",this.sysType);
      formData.append("type", 0);
      let xhr = new XMLHttpRequest();
      xhr.open("POST", file.postAction);
      console.log("xhr",xhr);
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
    // 处理单个文件解析(解析、取消)
    handleSingleAnalys(type, row){
      if (type==="analys") {
        this.$refs.upload.update(row, {
          active: true,
          error: '',
          progress: '0.00',
          success: false,
        });   
      } else if(type==="cancel"){
        this.$refs.upload.update(row, { error: 'cancel' });
      }
    },
    // 打开单个文件对应的设备编码识别及信息表
    async openInfoTable(fileId) {
      this.selectedId = fileId;
      // 拼接文件名数组
      let fileIdList = [];
      // 查看单个文件
      if (fileId) {
        fileIdList = [fileId];
      } else {
        this.$message.error("请选择文件");
      }
      // 判断是否选中文件
      if (fileIdList.length) {
        try {
          // 获取表一的数据
          const data = await getOneFileResult(fileIdList);
          if (data.status === 10000) {
            // 数组合并
            let list = [];
            for (let i = 0; i < data.data.length; i++) {
              list = list.concat(data.data[i]);
              // console.log(list);
            }
            // console.log("表一", list);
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
    // 返回该行文件是否可勾选
    selectRow(row,index){
      return row.success;
    },
    // 勾选文件改变时更新勾选数组
    selectChange(selection){
      this.selectedFiles = selection;
    },
    // 识别即信息表中勾选文件改变时更新勾选数组
    selectInfoChange(selection){
      this.selectedInfo = selection;
    },
    // 下载上传文件
    async downloadFile(id){
      // console.log(id,"id");
      axios.get(`http://47.96.21.194:8102/equip/highlight/downLoad`, {
        responseType: 'blob', // 设置响应类型为 blob
        headers: {
          // 'Content-Type': 'application/x-www-form-urlencoded',application/octet-stream
          'Accept': '*/*'
        },
        params: {
          fileInfoId: id
        }
      }).then((res)=>{
        download(res,this.getFileName(res.headers['content-disposition']))
      }).catch(error => {
        console.error(error);
      });
    },
    // 下载设备编码识别及信息表
    async downloadSingleResult(action) {
      axios.get(`http://47.96.21.194:8102/equip/query/createTable1?fileInfoId=`+ this.selectedId, {
        responseType: 'blob', // 设置响应类型为 blob
        headers: {
          // 'Content-Type': 'application/x-www-form-urlencoded',application/octet-stream
          'Accept': '*/*'
        },
      }).then(response => {
        console.log(response, "res",response.headers);
        download(response,this.getFileName(response.headers['content-disposition']))
      }).catch(error => {
        console.error(error);
      });
    },
    getFileName(contentDisposition) {
      const startIndex = contentDisposition.indexOf('filename=') + 9;
      const endIndex = contentDisposition.length;
      return decodeURIComponent(contentDisposition.substring(startIndex, endIndex));
    },
    // 下载设备编码识别结果表
    async downloadAllResults() {
      // 拼接文件名数组
      let uploadedIdList = this.selectedFiles.map((item) => {
        return item.response.data.fileInfoId;
      });
      // 判断是否选中文件
      if (uploadedIdList && uploadedIdList.length) {
        try {
          // 获取设备编码识别结果表的数据
          const data = await createTable2(uploadedIdList);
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
    // 移除解析成功的文件
    removeSuccessFile() {
      this.files = this.files.filter((item) => {
        return item.response.status != 10000
      })
    },
    // 电厂格式化显示
    factory(row){
      // console.log(row,"row");
      if (row.success) {
        let option = sysOptions.find(function(option){ 
          return option.value === row.response.data.factory;
        });
        console.log(option,"option");
        return option ? option.label : '';
      } else {
        return '';
      }
    },
    // 后续统计表和信息表的电厂格式化显示
    resultFac(row){
      let option = sysOptions.find(function(option){ 
        return option.value === row.fac;
      });
      return option ? option.label : '';
    },
    // 文件名格式化
    fileName(row, column) {
      // console.log("file",row);
      let name = row.name;
      let leftIndex = name.lastIndexOf("/");
      let rightIndex = name.lastIndexOf(".");
      name = name.substring(leftIndex + 1, rightIndex);
      return name;
    },
    // 后续统计表和信息表的文件名格式化
    resultFileName(row, column){
      return row.fileName;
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
    // 后续统计表和信息表的文件大小格式化
    resultFileSize(row, column){
      let res = "";
      if (row.fileSize < 1000000) {
        res = (row.fileSize / 1024).toFixed(0) + "KB";
      } else {
        res = (row.fileSize / 1024 / 1024).toFixed(2) + "MB";
      }
      return res;
    },
    // 计算提取编码数
    codeNum(row, column) {
      let totalNum = 0;
      // 判断是上传表还是结果表
      if (row.success) {
        totalNum = parseInt(row.response.data.rightNum) + parseInt(row.response.data.faultNum);
      } else {
        totalNum = parseInt(row.rightNum) + parseInt(row.faultNum);
      }
      if (totalNum===0) {
        return 0;
      }
      return totalNum ? totalNum : "";
    },
    // 计算失效占比
    faultRate(row, column) {
      let totalNum = 0;
      if (row.success) {
        totalNum = parseInt(row.response.data.rightNum) + parseInt(row.response.data.faultNum);
      }
      if (row.response.status === 10000 && totalNum === 0) {
        return "0.00%";
      }
      if (totalNum) {
        let rate =
          ((parseInt(row.response.data.faultNum) / totalNum) * 100).toFixed(2) + "%";
        return rate;
      } else {
        return "";
      }
    },
  },
};
</script>

<style lang="less" scoped>
@import url('../../assets/css/main.less');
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
</style>