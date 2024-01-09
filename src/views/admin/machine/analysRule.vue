<template>
<div>
  <!-- 输入密码使用 -->
  <el-dialog title="请输入使用密码" :visible.sync="passwordVisible" width="30%" center>
      <el-input v-model="password" placeholder="请输入使用密码" show-password autofocus style="width:100%"></el-input>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="confirmPassword">确 定</el-button>
      </span>
    </el-dialog>
     <!-- 搜索框和按钮 -->
     <div class="box">
       <el-form>
          <el-form-item label="正则规则表达式：">
            <el-input  placeholder="请输入正则规则表达式" v-model="ruleValue"></el-input>
            <el-button type="primary" @click="giveRuleExp">示例查询</el-button>
            
          </el-form-item>
          <el-form-item label="规则示例: ">
            <span  v-for="(example,index) in exampleList" :key="index">
              {{ example }}
            </span>
          </el-form-item>
      </el-form>
    </div>
</div>
</template>


<script>
import FileUpload from "vue-upload-component";
import axios from "axios";
import {
  getRuleExp
} from "@/api/machine";
import { sysOptions } from '@/constant/machine';
export default {
  components: {  },
  data() {
    return {
      password: "WUZI@nuclear2022",
      isAdmin: false,
      passwordVisible: true,
      ruleValue:"",
      exampleList:[]
    }
  },
  methods:{
    async giveRuleExp(){
      try{
        if (this.ruleValue == "") {
          this.$message.error("表达式不能为空")
        }else{
          let data = await getRuleExp(this.ruleValue)
          // console.log("data",data);
          if (data.status === 10000) {
            this.exampleList = data.data;
          } else {
            this.$message.error("请检查正则表达式是否正确输入！");
          }
        }
      }catch(err){
        console.log("获取数据失败", err);
      }
    },
    // 使用密码校验
    confirmPassword() {
      if (this.password === "WUZI@nuclear2022") {
        this.passwordVisible = false;
        this.isAdmin = true;
        this.$message.success('授权成功请使用！');
      } else {
        this.$message.error('密码错误请重试！');
      }
    },
  }
}
</script>


<style lang="less" scoped>
.box {
  padding: 0;
  margin-bottom: 20px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;
  .el-form-item {
    margin: 20px;
    
  }
  span{
      background-color:#FFF ;
      border: 5px solid #FFF;
      border-radius: 4px;
      margin: 0 10px;
  }
  // 输入框样式
  .el-input {
    width: 200px;
  }
  .el-button {
    margin: 0 20px;
  }
}
.box2{
  width: 200px;
  background-color: #FFF;
  border-radius: 4px;
  border: 1px solid #DCDFE6;
  height: 80px;
  box-sizing: border-box;

}
</style>