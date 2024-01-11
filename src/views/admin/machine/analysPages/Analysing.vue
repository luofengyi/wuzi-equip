<template>
  <div class="box">
    <!-- 选择工厂 -->
    <el-header
      class="header"
      height="40px"
    >解析</el-header>
    <div>
      <el-radio-group
        v-model="anaflag"
        @change="handlePreAnalys()"
      >
        <el-radio
          v-for="(flag, index) in anaflags"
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
        @click="onAna"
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
        :percentage="anaPercent"
        status="success"
        style="width: 70%"
        color="#5fb878"
      >
      </el-progress>
      <div class="desc">
        共 <a v-text="anaTotal" /> 个文件 &nbsp;&nbsp;&nbsp;已执行
        <a v-text="anaProgress" /> 个文件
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
    <!-- 查看执行解析后文件的解析结果 -->
    <el-dialog
      class="dialog"
      title="文件解析结果信息展示表"
      :visible.sync="anaResVisible"
       width="90%"
       append-to-body
    >
      <el-table
        :data="anaRes"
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
          label="正确编码数"
          min-width="10%"
          prop="rightNum"
          align="center"
        ></el-table-column>
        <el-table-column
          label="疑似编码数"
          min-width="10%"
          prop="faultNum"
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
        max-height="645"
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
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import {
  reqAnalyseFiles,
  excuteAnaProcess,
  queryAnaProcess,
  queryAnaResult
} from "@/api/machine";
import { sysOptions } from "@/constant/machine"
export default {
  data() {
    return {
      files: [],
      anaflags: [
        { name: "选择未解析文件", value: 0 },
        { name: "选择已解析文件", value: 1 },
        { name: "选择全部文件", value: 2 },
      ], // 可选择的操作类型
      anaflag: 0, //操作类型
      anaTotal: 0,
      anaProgress: 0,
      anaActiveCount: 0,
      higActiveCount: 0,
      anaPercent: 0,
      anaTimer: "",
      // anaUse: false,
      passwordVisible: true,
      password: "WUZI@nuclear2022",
      uploadDisable: false,
      selectedRowsId: [],
      selectedRows: [],
      dialogVisible: false,
      tableData:[],
      anaRes:[],
      anaResVisible:false
    };
  },
  created() {
    // 初始化表格
    this.handlePreAnalys();
  },
  methods: {
    //执行解析
    async onAna() {
      // console.log("sdsw",this.selectedRowsId);
      let req = {
        "fileInfoId": this.selectedRowsId,
      };
      // console.log(this.selectedRowsId,"req",req);
      try {
        //禁止预解析重复点击
        // this.anaUse = true;
        this.anaMount(); 
        let data = await excuteAnaProcess(req);
        console.log(data,"data");
        this.anaResVisible = true;
        this.anaRes = data.data;

        await this.handlePreAnalys();
        /* console.log("pre", res);
        if (res.status === 10003) {
          this.$message({
            message: res.msg,
          })
        } */
      } catch (err) {
        this.anaDestroy();
        console.log("获取数据失败", err);
      }
    },
    // 选中状态改变
    selectChange(selection) {
      this.selectedRows = selection;
      this.selectedRowsId = [];
      // console.log("选中的数据", this.selectedRows);
      for (let i = 0; i < this.selectedRows.length; i++) {
        if (this.selectedRows[i].id) {
          this.selectedRowsId.push(this.selectedRows[i].id);
        }
      }
      // console.log("sdw",this.selectedRowsId);
    },


    //获取解析进度
    async getAnaProcess() {
      // console.log("定时程序在执行");
      let res = await queryAnaProcess();
      if (res.status === 10000) {
        this.anaProgress = res.data.successNum;
        this.anaTotal = res.data.total;
        this.anaActiveCount = res.data.anaActiveCount;
        this.anaPercent = res.data.total
          ? Math.floor((this.anaProgress / this.anaTotal) * 100)
          : 0;
        if (this.anaPercent >= 100) {
          this.anaPercent = 100;
        }
        if (this.anaActiveCount === 0) {
          this.anaDestroy();
        }
      } else {
        console.log("获取进度失败");
      }
    },
    //解析定时器
    anaMount() {
      this.anaTimer = setInterval(this.getAnaProcess, 1000);
      // this.getAnaProcess();
    },
    //解析摧毁器
    anaDestroy() {
      clearInterval(this.anaTimer);
    },
    //查看解析结果
    async openInfoTable(scope) {
      this.tableData=[];
      this.dialogVisible = true;
      let res = await queryAnaResult(scope.row.id);
      // console.log(res,"res",res.data[0].code);
      this.tableData = res.data;     
    },
    // 电厂名格式化
    fileFac(row, column) {
      // console.log(row.fileFac,"sdwad",row);
      let option = sysOptions.find(function (option) {
        return option.value === row.fileFac;
      });
      // console.log(sysOptions,"adwd",option.label);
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
    // 选择不同操作类型的数据
    async handlePreAnalys() {
      console.log("解析");
      let data;
      try {
        if (this.anaflag === 0) {
          data = await reqAnalyseFiles(1);
        }
        if (this.anaflag === 1) {
          data = await reqAnalyseFiles(2);
        }
        if (this.anaflag === 2) {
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
  overflow: hidden;
  height:650px;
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
  height: 100%;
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