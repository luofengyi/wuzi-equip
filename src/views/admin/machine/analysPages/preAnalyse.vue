<template>
  <div>
    <!--预解析-->
    <div class="box">
      <!-- 选择工厂 -->
      <p
        class="header"
        height="40px"
      >预解析</p>
      <div>
        <el-radio-group
          v-model="preflag"
          @change="handlePreAnalys()"
        >
          <el-radio
            v-for="(flag, index) in preflags"
            :label="flag.value"
            :key="index"
          >
            {{ flag.name }}
          </el-radio>
        </el-radio-group>
        <el-button
          type="primary"
          size="small"
          style="margin-left: 20px"
          :disabled=uploadDisable
          @click="onPreAna()"
          :class="{btn_disabled:uploadDisable}"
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
          :percentage="prePercent"
          status="success"
          style="width: 70%;"
          color="#5fb878"
        >
        </el-progress>
        <div class="desc">
          共 <a v-text="preTotal" /> 个文件 &nbsp;&nbsp;&nbsp;已执行&nbsp;&nbsp;
          <a v-text="preProgress" />&nbsp;&nbsp; 个文件
        </div>
      </div>
      <!-- 表格 展示数据-->
      <div class="table-container">
        <el-table
          class="table"
          :data="files"
          highlight-current-row
          max-height="660"
          size="medium"
          empty-text="暂无文件解析"
          @selection-change="selectChange"
        >
          <el-table-column
            type="selection"
            max-width="50px"
            align="center">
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
            <!-- <template slot-scope="scope">
              <el-button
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
              >移除</el-button>
              <el-button
                v-show="scope.row.response.success"
                type="success"
                size="mini"
                @click="openInfoTable(scope.row.response.fileName)"
              >查看</el-button>
            </template> -->
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script>
import {
  reqAnalyseFiles,
  excutePreProcess,
  queryPreProcess,
} from "@/api/machine";
export default {
  data() {
    return {
      files: [], //文件列表
      preflags: [
        { name: "选择未预解析文件", value: 0 },
        { name: "选择已预解析文件", value: 1 },
        { name: "选择全部文件", value: 2 },
      ], // 可选择的操作类型
      preflag: 0, //操作类型
      preTotal: 0,
      preProgress: 0,
      prePercent: 0,
      preActiveCount: 0,
      preTimer: "",
      // anaUse: false,
      passwordVisible: true,
      password: "WUZI@nuclear2022",
      uploadDisable: false,
      selectedRowsId: [],
      sysOptions: [
        {
          value: "Q1",
          label: "秦一厂"
        },
        {
          value: "Q2",
          label: "秦二厂"
        }, {
          value: "Q3",
          label: "秦三厂"
        }, {
          value: "FJS",
          label: "方家山厂"
        }],

    }
  },
  created() {
    // 初始化预编码表格
    this.handlePreAnalys();
  },
  methods: {
    //执行预解析
    async onPreAna() {
      let req = {
        "fileInfoId": this.selectedRowsId,
      };
      // console.log(this.selectedRowsId,"req",req);
      try {
        this.preMount();
        await excutePreProcess(req);
        await this.handlePreAnalys();
        /* console.log("pre", res);
        if (res.status === 10003) {
          this.$message({
            message: res.msg,
          })
        } */
      } catch (err) {
        this.preDestroy();
        console.log("获取数据失败", err);
      }
    },
    /* async onPreAna() {
      this.preProgress = 0;
      let req = {
        flag: this.preflag,
      };
      try {
        // this.preMount();
        let res = await excutePreProcess(req);
        console.log("pre", res);
        if (res.status === 10003) {
          this.$message({
            message: res.msg,
          })
        }
      } catch (err) {
        // this.preDestroy();
        console.log("获取数据失败", err);
      }
    }, */
    //预解析定时器
    preMount() {
      this.preTimer = setInterval(this.getPreAnaProcess, 100);
      // this.getPreAnaProcess();
    },
    //预解析摧毁器
    preDestroy() {
      clearInterval(this.preTimer);
    },
    //获取预解析进度
    async getPreAnaProcess() {
      // console.log("定时程序在执行");
      let res = await queryPreProcess();
      // console.log("res",res);
      if (res.status === 10000) {
        this.preProgress = res.data.successNum;
        this.preTotal = res.data.total;
        this.preActiveCount = res.data.preActiveCount;
        this.prePercent = res.data.total ? Math.floor((res.data.successNum / res.data.total) * 100) : 0;
        if (this.prePercent >= 100) {
          // this.anaUse = true;
          this.prePercent = 100;
        }
        if (this.preActiveCount === 0) {
          this.preDestroy();
        }
      } else {
        console.log("获取进度失败");
      }
    },
     // 选中状态改变
     selectChange(selection) {
      this.selectedRowsId = [];
      // console.log("选中的数据", selection);
      for (let i = 0; i < selection.length; i++) {
        if (selection[i].id) {
          this.selectedRowsId.push(selection[i].id);
        }
      }
      // console.log("选中的数据", this.selectedRows);    
      // console.log("选中的数据的id",this.selectedRowsId);
    },
    // 电厂名格式化
    fileFac(row, column) {
      // console.log(row.fileFac,"sdwad",row);
      let option = this.sysOptions.find(function (option) {
        return option.value === row.fileFac;
      });
      // console.log(this.sysOptions,"adwd",option.label);
      return option ? option.label : '';
    },
    // 文件名格式化
    fileName(row, column) {
      // console.log(row,"row",row.fileName);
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
      console.log("预解析");
      let data;
      try {
        if (this.preflag === 0) {
          data = await reqAnalyseFiles(0);
        }
        if (this.preflag === 1) {
          data = await reqAnalyseFiles(1);
        }
        if (this.preflag === 2) {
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
  }
}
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