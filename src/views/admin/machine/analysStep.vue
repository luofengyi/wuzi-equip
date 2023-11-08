<template>
  <div>
    <!-- 表头 上传文件 -->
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
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button
          type="primary"
          @click="confirmPassword"
        >确 定</el-button>
      </span>
    </el-dialog>
    <!--预解析-->
    <!--解析-->
    <!--标记-->
    <div>
      <el-carousel
        trigger="click"
        height="800px"
        :autoplay="false"
        :loop="false"
        @change="changeItem"
      >
      <el-carousel-item v-for="item in 3" :key="item">
          <preAnalyse ref="pre" v-if="item===1"/>
          <Analysing ref="analyse" v-if="item===2"/>
          <Marked ref="mark" v-if="item===3"/>

        </el-carousel-item>
      </el-carousel>
    </div>
  </div>
</template>

<script>
import FileUpload from "vue-upload-component";
import preAnalyse from "./analysPages/preAnalyse";
import Analysing from "./analysPages/Analysing.vue";
import Marked from "./analysPages/Marked.vue";
import {
  queryPreProcess,
  queryAnaProcess,
  queryHighlightProcess,
  excuteAnaProcess,
  excutePreProcess,
  excuteHighlightProcess,
  reqAnalyseFiles
} from "@/api/machine";
export default {
  components: { FileUpload, preAnalyse, Analysing, Marked },
  data() {
    return {
      activeName: 0,
      prePercent: 0,
      ispreAnalyse: true,
      isAnalysing: false,
      isMarked: false,
      // anaUse: false,
      passwordVisible: true,
      password: "WUZI@nuclear2022",
      uploadDisable: false,
      AnalysPages: [],
      PageStatus: 0,
    };
  },
  computed: {
    // 计算上传成功数
  },
  watch:{
    $route(newVal){
      if (newVal.fullPath==="/machine/analysStep") {
        this.$refs['pre'][0].handlePreAnalys(); 
      }
    }
  },
  methods: {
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
    changeItem(e) {
      // console.log(e)
      if (e === 0) {
        this.$refs['pre'][0].handlePreAnalys();
      }
      if (e === 1) {
        this.$refs['analyse'][0].handlePreAnalys();
      }
      if (e === 2) {
        this.$refs['mark'][0].handlePreAnalys();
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
