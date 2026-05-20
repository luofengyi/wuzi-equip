<template>
  <div>
    <!-- 表头 上传文件 -->
    <el-dialog
      title="请输入使用密码"
      v-model="passwordVisible"
      width="30%"
      center
    >
      <el-input
        v-model="password"
        placeholder="请输入使用密码"
        show-password
        autofocus
      ></el-input>
      <template #footer><span class="dialog-footer">
        <el-button type="primary" @click="confirmPassword">确 定</el-button>
      </span></template>
    </el-dialog>
    <!--预解析-->
    <div class="box">
      <!-- 选择工厂 -->
      <el-header class="header" height="40px">预解析</el-header>
      <div class="select-box">
        <el-radio-group v-model="preflag">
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
          :disabled = uploadDisable
          @click="onPreAna"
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
          <a v-text="preProgress"/>&nbsp;&nbsp; 个文件
        </div>
      </div>
    </div>

    <!--解析-->
    <div class="box">
      <!-- 选择工厂 -->
      <el-header class="header" height="40px">解析</el-header>
      <div class="select-box">
        <el-radio-group v-model="anaflag">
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
          :disabled = uploadDisable
          @click="onAna"
          :class="{btn_disabled:uploadDisable}" 
        >
          开始执行
        </el-button>
      </div>
      <div class="progress-box"> 
        <el-progress
          :text-inside="true"
          :stroke-width="15"
          :percentage="anaPercent"
          status="success"
          style="width: 70%;"
          color="#5fb878"
        >
        </el-progress>
        <div class="desc">
          共 <a v-text="anaTotal" /> 个文件 &nbsp;&nbsp;&nbsp;已执行
          <a v-text="anaProgress" /> 个文件
        </div>
      </div>
    </div>

    <!--标记-->
    <div class="box">
      <!-- 选择工厂 -->
      <el-header class="header" height="40px">文件标记</el-header>
      <div class="select-box">
        <el-radio-group v-model="hlflag">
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
          :disabled = uploadDisable
          @click="onHighlight"
          :class="{btn_disabled:uploadDisable}" 
        >
          开始执行
        </el-button>
      </div>
      <div class="progress-box">
        <el-progress
          :text-inside="true"
          :stroke-width="15"
          :percentage="hlPercent"
          status="success"
          style="width: 70%;border:1;"
          color="#5fb878"
        >
        </el-progress>
        <div class="desc">
          共 <a v-text="hlTotal" /> 个文件 &nbsp;&nbsp;&nbsp;已执行
          <a v-text="hlProgress" /> 个文件
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import FileUpload from "vue-upload-component";
import {
  queryPreProcess,
  queryAnaProcess,
  queryHighlightProcess,
  excuteAnaProcess,
  excutePreProcess,
  excuteHighlightProcess,
} from "@/api/wuzi";
export default {
  components: { FileUpload,},
  data() {
    return {
      preflags: [
        { name: "选择未预解析文件", value: 0 },
        { name: "选择已预解析文件", value: 1 },
        { name: "选择全部文件", value: 2 },
      ], // 可选择的操作类型
      anaflags: [
        { name: "选择未解析文件", value: 0 },
        { name: "选择已解析文件", value: 1 },
        { name: "选择全部文件", value: 2 },
      ], // 可选择的操作类型
      hlflags: [
        { name: "选择未标记文件", value: 0 },
        { name: "选择已标记文件", value: 1 },
        { name: "选择全部文件", value: 2 },
      ], // 可选择的操作类型
      preflag: 0, //操作类型
      anaflag: 0, //操作类型
      hlflag: 0, //操作类型
      preTotal: 0,
      anaTotal: 0,
      hlTotal: 0,
      preProgress: 0,
      anaProgress: 0,
      hlProgress: 0,
      prePercent: 0,
      preActiveCount: 0,
      anaActiveCount:0,
      higActiveCount:0,
      anaPercent: 0,
      hlPercent: 0,
      preTimer: "",
      anaTimer: "",
      hlTimer: "",
      // anaUse: false,
      passwordVisible: true,
      password: "WUZI@nuclear2022",
      uploadDisable: false,
    };
  },
  computed: {
    // 计算上传成功数
  },
  methods: {
    //执行预解析
    async onPreAna() {
      this.preProgress = 0;
      let req = {
        flag: this.preflag,
      };
      try {
        this.preMount();
        let res = await excutePreProcess(req);
        console.log("pre",res);
        if (res.status===10003) {
          this.$message({
            message:res.msg,
          })
        }
      } catch (err) {
        this.preDestroy();
        console.log("获取数据失败", err);
      }
    },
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
      if (res.status === 10000) {
        this.preProgress = res.data.successNum;
        this.preTotal = res.data.total;
        this.preActiveCount = res.data.preActiveCount;
        this.prePercent = res.data.total ? Math.floor((res.data.successNum / res.data.total) * 100) : 0;
        if(this.prePercent >= 100){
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

    //执行解析
    async onAna() {
      this.anaProgress = 0;
      let req = {
        flag: this.anaflag,
      };
      try {
        //禁止预解析重复点击
        // this.anaUse = true;
        this.anaMount();
        let res = await excuteAnaProcess(req);
      } catch (err) {
        this.anaDestroy();
        console.log("获取数据失败", err);
      }
    },
    //获取解析进度
    async getAnaProcess() {
      // console.log("定时程序在执行");
      let res = await queryAnaProcess();
      if (res.status === 10000) {
        this.anaProgress = res.data.successNum;
        this.anaTotal = res.data.total;
        this.anaActiveCount = res.data.anaActiveCount;
        this.anaPercent = res.data.total ? Math.floor(( this.anaProgress / this.anaTotal) * 100) : 0;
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

    //执行标记
    async onHighlight() {
      let req = {
        flag: this.hlflag,
      };
      try {
        this.hlMount();
        let res = await excuteHighlightProcess(req);
      } catch (err) {
        this.hlDestroy();
        console.log("获取数据失败", err);
      }
    },
    //获取标记进度
    async getHighlightProcess() {
      let req = {
        flag: this.hlflag,
      };
      // console.log("定时程序在执行");
      let res = await queryHighlightProcess();
      if (res.status === 10000) { 
        this.hlProgress = res.data.successNum;
        this.hlTotal = res.data.total;
        this.higActiveCount = res.data.higActiveCount;
        this.hlPercent = res.data.total ? Math.floor((this.hlProgress / this.hlTotal) * 100) : 0;
        if (this.hlPercent >= 100) {
          this.hlPercent = 100;
        }
        //对某些短暂卡住的文件重新进行标记
        if (this.higActiveCount === 0) {
          if (this.hlProgress !== this.hlTotal) {
            await excuteHighlightProcess(req);
            console.log("重新请求标记接口！！！");
          }else{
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
  },
};
</script>

<style lang="less" scoped>
.box {
  position: relative;
  padding: 10px;
  margin-top: 10px;
  margin-bottom: 15px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;
  height: 20vh;
  .header{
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
    margin-bottom:10px;
  }
}

.footer {
  position: fixed;
  right: 30px;
  bottom: 20px;
}
/* 表格单元格文本居中 */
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
