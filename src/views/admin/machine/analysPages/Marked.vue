<template>
  <!--标记-->
  <div class="box">
    <!-- 选择工厂 -->
    <el-header
      class="header"
      height="40px"
    >文件标记</el-header>
    <div>
      <el-radio-group
        v-model="hlflag"
        @change="handlePreAnalys()"
      >
        <el-radio
          v-for="(flag, index) in hlflags"
          :label="flag.value"
          :key="index"
        >
          {{ flag.name }}
        </el-radio>
      </el-radio-group>

      <el-button
        type="primary"
        size="small"
        style="margin-left: 50px"
        :disabled="uploadDisable"
        @click="onHighlight"
        :class="{ btn_disabled: uploadDisable }"
      >
        开始执行
      </el-button>
      <el-button
        type="primary"
        size="small"
        style="margin-left: 20px"
        @click="passwordVisible = true"
      >
        授权
      </el-button>
    </div>
    <div class="progress-box">
      <el-progress
        :text-inside="true"
        :stroke-width="15"
        :percentage="hlPercent"
        status="success"
        style="width: 70%; border: 1"
        color="#5fb878"
      >
      </el-progress>
      <div class="desc">
        共 <a v-text="hlTotal" /> 个文件 &nbsp;&nbsp;&nbsp;已执行
        <a v-text="hlProgress" /> 个文件
      </div>
    </div>
    <!-- 查看已解析文件中的解析结果 -->
    <el-dialog
      class="dialog"
      title="文件解析结果信息展示表"
      :visible.sync="dialogVisible"
      width="90%"
      append-to-body 
    >
      <el-table
        :data="tableData"
        style="width: 100%"
      >
      <el-table-column
          :formatter="fileName"
          label="文件名"
          min-width="30%"
          align="center"
          show-overflow-tooltip
        ></el-table-column>
        <el-table-column
          label="文件大小"
          min-width="10%"
          :formatter="fileSize"
          align="center"
        ></el-table-column>
        <el-table-column
          label="文件编码"
          min-width="30%"
          prop="code"
          align="center"
        ></el-table-column>
        <el-table-column
          label="编码状态"
          min-width="10%"
          prop="state"
          align="center"
        ></el-table-column>
        <el-table-column
          label="出现次数"
          min-width="10%"
          prop="times"
          align="center"
        ></el-table-column>
      </el-table>
    </el-dialog>
    <!-- 表格 展示数据-->
    <div class="table-container">
      <el-table
        class="table"
        :data="files"
        highlight-current-row
        max-height="595"
        size="medium"
        empty-text="暂无文件解析"
        @selection-change="selectChange"
      >
        <el-table-column
          type="selection"
          max-width="50px"
          align="center"
        >
        </el-table-column>
        <el-table-column
          :formatter="fileFac"
          label="电厂"
          min-width="10%"
          align="center"
          show-overflow-tooltip
        ></el-table-column>
        <el-table-column
          :formatter="fileName"
          label="文件名"
          min-width="30%"
          align="center"
          show-overflow-tooltip
        ></el-table-column>
        <el-table-column
          label="文件大小"
          min-width="10%"
          :formatter="fileSize"
          align="center"
        ></el-table-column>

        <el-table-column
          label="操作"
          min-width="30%"
          align="center"
        >
        <template slot-scope="scope">
            <!-- <el-button
                v-if="scope.row.active"
                type="warning"
                size="mini"
                @click.prevent="handleSingleUpload('cancel',scope.row)"
              >
                取消</el-button>
              <el-button
                v-else
                v-show="scope.row.response.success != true"
                :disabled=uploadDisable
                type="primary"
                size="mini"
                @click.prevent="handleSingleUpload('upload',scope.row)"
              >上传</el-button>

              <el-button
                size="mini"
                v-show="scope.row.response.wordPath"
              >
                <a
                  :href="scope.row.response.wordPath"
                  target="_blank"
                > 下载 </a>
              </el-button>
              <el-button
                type="danger"
                size="mini"
                :disabled=uploadDisable
                @click.prevent="$refs.upload.remove(scope.row)"
              >移除</el-button> -->
            <el-button
              v-show="scope.row.isAnalys==='是'"
              type="primary"
              size="mini"
              @click="openInfoTable(scope)"
            >查看</el-button>
          <el-button
            type="success"
            size="mini"
            v-show="scope.row.isHighlighted==='是'"
            @click="downloadFile(scope)"
          > 下载 </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import {
  reqAnalyseFiles,
  excuteHighlightProcess,
  queryHighlightProcess,
  queryAnaResult
} from "@/api/machine";
import {sysOptions} from "@/constant/machine"
export default {
  data() {
    return {
      files: [],
      hlflags: [
        { name: "选择未标记文件", value: 0 },
        { name: "选择已标记文件", value: 1 },
        { name: "选择全部文件", value: 2 },
      ], // 可选择的操作类型
      hlflag: 0, //操作类型
      hlTotal: 0,
      hlProgress: 0,
      prePercent: 0,
      higActiveCount: 0,
      hlPercent: 0,
      hlTimer: "",
      // anaUse: false,
      passwordVisible: true,
      password: "WUZI@nuclear2022",
      uploadDisable: false,
      selectedRows: [],
      selectedRowsId: [],
      storedIds:[],
      dialogVisible: false,
      tableData:[]
    };
  },
  created(){
    this.handlePreAnalys();
  },
  methods: {
    //执行标记
    async onHighlight() {
      this.storedIds = this.selectedRowsId;
      try {
        this.hlMount();
        await excuteHighlightProcess(this.selectedRowsId);
        await this.handlePreAnalys();
        /* console.log("pre", res);
        if (res.status === 10003) {
          this.$message({
            message: res.msg,
          })
        } */
      } catch (err) {
        this.hlDestroy();
        console.log("获取数据失败", err);
      }
    },
    // 选中状态改变
    selectChange(selection) {
      this.selectedRowsId = [];
      // console.log("选中的数据", this.selectedRows);
      for (let i = 0; i < selection.length; i++) {
        if (selection[i].id) {
          this.selectedRowsId.push(selection[i].id);
        }
      }
      // console.log("sdw",this.selectedRowsId);
    },
    //获取标记进度
    async getHighlightProcess() {
      /* let req = {
        flag: this.hlflag,
      }; */
      let res = await queryHighlightProcess();
      // console.log(res,"定时程序在执行",this.storedIds);
      if (res.status === 10000) {
        this.hlProgress = res.data.successNum;
        this.hlTotal = res.data.total;
        this.higActiveCount = res.data.higActiveCount;
        this.hlPercent = res.data.total
          ? Math.floor((this.hlProgress / this.hlTotal) * 100)
          : 0;
        if (this.hlPercent >= 100) {
          this.hlPercent = 100;
        }
        //对某些短暂卡住的文件重新进行标记
        if (this.higActiveCount === 0) {
          if (this.hlProgress !== this.hlTotal) {
            await excuteHighlightProcess(this.storedIds);
            console.log("重新请求标记接口！！！");
          } else {
            this.hlDestroy();
          }
        }
      } else {
        console.log("获取进度失败");
      }
    },
    //标记定时器
    hlMount() { 
      this.hlTimer = setInterval(this.getHighlightProcess, 1000);
      // this.getHighlightProcess();
    },
    //标记摧毁器
    hlDestroy() {
      clearInterval(this.hlTimer);
    },
    //查看解析结果
    async openInfoTable(scope) {
      this.tableData=[];
      let res = await queryAnaResult(scope.row.id);
      console.log("res",res.data);
      this.tableData = res.data;
      if (this.tableData.length) {
        this.dialogVisible = true;
      } else {
        this.$message({
          type: 'info',
          message: '没有匹配的设备编码',
        });
      }  
    },
    // 电厂名格式化
    fileFac(row, column) {
      // console.log(row.fileFac,"sdwad",row);
      let option = sysOptions.find(function (option) {
        return option.value === row.fileFac;
      });
      // console.log(sysOptions,"option",option.label);
      return option ? option.label : '';
    },
    // 文件名格式化
    fileName(row, column) {
      if (row.fileName) {
        return row.fileName;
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
      if (row.fileSize < 1000000) {
        res = (row.fileSize / 1024).toFixed(0) + "KB";
      } else {
        res = (row.fileSize / 1024 / 1024).toFixed(2) + "MB";
      }
      return res;
    },
    // 下载标注文件
    async downloadFile(scope) {
      axios.get(`http://119.91.200.89:8081/equip/highlight/downLoad`, {
        responseType: 'blob', // 设置响应类型为 blob
        headers: {
          // 'Content-Type': 'application/x-www-form-urlencoded',application/octet-stream
          'Accept': '*/*'
        },
        params: {
          fileInfoId: scope.row.id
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
    // 选择不同操作类型的数据
    async handlePreAnalys() {
      console.log("标记");
      let data;
      try {
        if (this.hlflag === 0) {
          data = await reqAnalyseFiles(2);
        }
        if (this.hlflag === 1) {
          data = await reqAnalyseFiles(3);
        }
        if (this.hlflag === 2) {
          data = await reqAnalyseFiles(4);
        }
        if (data.status == 10000) {
          // 数组合并
          let list = [];
          for (let i = 0; i < data.data.length; i++) {
            list = list.concat(data.data[i]);
          }
          // console.log("表格数据", list);
          this.files = list;
          this.selectionAll = list.map((item) => item.fileName);
          this.count = list.length;
        } else {
          throw new Error("获取数据失败");
        }
      } catch (err) {
        console.log("获取数据失败", err);
      }
    }
  },
};
</script>

<style lang="less" scoped>
@import url("../../../../assets/css/main.less");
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
.box {
  position: relative;
  padding: 10px;
  margin-top: 10px;
  margin-bottom: 15px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;
  .header {
    align-content: center;
    font-size: 20px;
    padding: 10px;
    margin-bottom: 10px;
  }
  .select-box {
    padding: 10px;
    border: 1px solid #cccccc;
    border-radius: 4px;
    margin-bottom: 20px;
  }
  .progress-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }
}
</style>