<template>
<div>
  <!-- 输入密码使用 -->
  <el-dialog title="请输入使用密码" v-model="passwordVisible" width="30%" center>
      <el-input v-model="password" placeholder="请输入使用密码" show-password autofocus style="width:100%"></el-input>
      <template #footer><span class="dialog-footer">
        <el-button type="primary" @click="confirmPassword">确 定</el-button>
      </span></template>
    </el-dialog>
     <!-- 搜索框和按钮 -->
     <div class="box">
       <el-form>
          <el-form-item label="正则规则表达式：">
            <el-input  placeholder="请输入正则规则表达式" v-model="ruleValue" ></el-input>
             <el-button type="primary" @click="handleClick">示例查询</el-button>
          </el-form-item>
           <el-form-item label="规则释义: ">
            <el-input v-model="analysList" maxlength="200" :autosize="{ minRows: 1, maxRows: 2 }" type="textarea{ resize:none }" style="width: 80%" />               
                
            </el-form-item>
          <el-form-item label="规则示例: ">
            <el-input  v-model="examples" :autosize="{ minRows: 1, maxRows: 2 }" type="textarea{ resize:none }" style="width: 80%" />  
          </el-form-item>
      </el-form>
    </div>
    <div class="table-container">
        <el-table class="table" ref="table" :data="tableData.slice((currentPage-1)*pageSize,currentPage*pageSize)"   style="width: 100%" >
          <el-table-column v-for="(column, index) in tableColumns" :index="index" :key="index" :label="column.label"
            :property="column.prop" :min-width="column.minWidth"  
            align="center"></el-table-column>
        </el-table>
        <div class="pagination">
          <el-pagination @current-change="handleCurrentChange" :current-page="currentPage" :page-size="pageSize"
            style="margin-top: 10px; float: right" layout="slot, prev, pager, next" :total="count">
            <span style="font-size:14px;color:#666666;margin-right:20px">总数{{ count }}条
            </span>
          </el-pagination>
        </div>
      </div>
</div>
</template>


<script>
import FileUpload from "vue-upload-component";
import axios from "axios";
import {
  getRuleExp,
  giveRuleAys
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
      exampleList:[],
      examples:"",
      analysList:"",
      tableColumns: [
        {
          label: '正则规则表达式',
          prop: 'express',
          minWidth: '30%',
        }, {
          label: '正则规则表达式相关注释',
          prop: 'explain',
          minWidth: '70%',
        },
      ],
      tableData: [
        {
          express: '\\',
          explain: '将\\后面的字符匹配为一个特殊字符、或一个原义字符、或一个向后引用、或一个八进制转义符，例如，\\*匹配*'
        }, {
          express: '[xyz]',
          explain: '匹配[...]所包含的任意字符'
        },{
        express: '[^xyz]',
          explain: '匹配任何不在[...]范围内的任意字符'
        },{
          express: '[a-z]',
          explain: '匹配“a”到“z”范围内的任意小写字母字符'
        },{
          express: '[0-9]',
          explain: '匹配“0”到“9”范围内的任意数字'
        },{
            express: '{n}',
            explain: '匹配确定的n次,n是非负整数'
        },{
            express: '{n,}',
            explain: '匹配至少n次,n是非负整数'
        },{
            express: '{n,m}',
            explain: '最少匹配n次且最多匹配m次,其中m和n均为非负整数,n<=m。'
        },{
            express: '*',
            explain: '匹配前面的子表达式零次或多次(大于等于0次)'
        },{
          express: '+',
          explain: '匹配一次或多次(不包含0次)'
        },{
            express: '?',
            explain: '匹配零次或一次'
        },{
            express: '(pattern)',
            explain: '匹配括号中全部字符'
        },{
            express: '^',
            explain: '匹配输入字符串的开始位置；如果设置了正则表达式对象的多行属性,^也匹配“\\n”或“\\r”之后的位置。'
        },{
            express: '$',
            explain: '匹配输入字符串的结尾位置'
        },{
          express: 'x|y',
          explain: '	匹配x或y(两项中的一个)' 
        }], 
      currentPage: 1,
      pageSize:10,
  }
  },
  computed:{
    count(){
      return this.tableData.length;
    }
  },
  methods:{
     handleClick() {
      this.giveRuleExp()
      this.giveRuleAys()
    },
    async giveRuleExp(){
      try{
        if (this.ruleValue.trim() == "") {
          this.$message.error("表达式不能为空")
        }else{
          let data = await getRuleExp(this.ruleValue)
          // console.log("data",data);
          if (data.status === 10000) {
            this.exampleList = data.data;
            this.examples = this.exampleList.join(" , ");
          } else {
            this.$message.error(data.msg);
          }
        }
      }catch(err){
        console.log("获取数据失败", err);
      }
    },
    async giveRuleAys() {
      try {
        if (this.ruleValue.trim() == "") {
          this.analyList=""
        } else {
          let data = await giveRuleAys(this.ruleValue)
          // console.log("data",data);
          if (data.status === 10000) {
            this.analysList = data.msg;
          } else {
            this.$message.error(data.msg);
          }
        }
      } catch (err) {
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
    handleCurrentChange(currentPage) {
      this.currentPage = currentPage;
    },
  },
  }
</script>


<style lang="less" scoped>
@import url("../../../assets/css/main.less");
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
.table-container {
  padding: 10px;
  border: 1px solid #cccccc;
  border-radius: 4px;
  background-color: #e5edf8;

  .el-table {
    height: 60vh;
    overflow: scroll;
    white-space: normal;
  }
  .centerText {
  text-align: center !important;
}

  .pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 40px;
    margin-top: 0px;
    background-color: #FFFFFF;
  }
}
</style>