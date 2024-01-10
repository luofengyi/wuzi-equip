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
    <div class="table-container">
        <el-table class="table" ref="table" :data="tableData"   style="width: 100%" :row-style="{ height: '80px' }"
  :cell-style="{ padding: '0px' }">
          <el-table-column v-for="(column, index) in tableColumns" :index="index" :key="index" :label="column.label"
            :property="column.prop" :min-width="column.minWidth"  :formatter="handleFormatter"
            align="center"></el-table-column>
        </el-table>
        <div class="pagination">
          <el-pagination @current-change="handleCurrentChange" :current-page="currentPage" :page-size="50"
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
      exampleList:[],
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
      tableData: [{
        express: '\\',
        explain: '将下一个字符标记为一个特殊字符、或一个原义字符、或一个向后引用、或一个八进制转义符。例如，\\n匹配\\n。“\\n”匹配换行符。序列“\\\”匹配“\\”而“\\(”则匹配“(”。'
      }, {
          express: '^',
          explain: '匹配输入字符串的开始位置。如果设置了正则表达式对象的多行属性,^也匹配“\\n”或“\\r”之后的位置。'
        }, {
          express: '*',
          explain: '	匹配前面的子表达式零次或多次(大于等于0次)。例如,zo*能匹配“z”,“zo”以及“zoo”。*等价于{0,}。'
        }, {
          express: '{n}',
          explain: '		n是一个非负整数。匹配确定的n次。例如,“o{ 2}”不能匹配“Bob”中的“o”,但是能匹配“food”中的两个o。'
        }, {
          express: '{n,}',
          explain: '	n是一个非负整数。至少匹配n次。例如,“o{2,}”不能匹配“Bob”中的“o”,但能匹配“foooood”中的所有o。“o{1,}”等价于“o+”。“o{0,}”则等价于“o*”。'
        }, {
          express: '{n,m}',
          explain: '	m和n均为非负整数,其中n<=m。最少匹配n次且最多匹配m次。例如,“o{1,3}”将匹配“fooooood”中的前三个o。“o{0,1}”等价于“o?”。请注意在逗号和两个数之间不能有空格。'
        }, {
        express: 'x|y',
        explain: '	匹配x或y。例如“z| food”能匹配“z”或“food”。“(z | f)ood”则匹配“zood”或“food”。'
      }, {
        express: '[xyz]',
        explain: '字符集合。匹配所包含的任意一个字符。例如，“[abc]”可以匹配“plain”中的“a”。'
      },{
       express: '[^xyz]',
        explain: '负值字符集合。匹配未包含的任意字符。例如，“[^abc]”可以匹配“plain”中的“plin”。'  
      },{
        express: '[a-z]',
        explain: '字符范围。匹配指定范围内的任意字符。例如，“[a-z]”可以匹配“a”到“z”范围内的任意小写字母字符。注意: 只有连字符在字符组内部时, 并且出两个字符之间时, 才能表示字符的范围; 如果出字符组的开头, 则只能表示连字符本身.'
    },{
      express: '[^a-z]',
        explain: '	负值字符范围。匹配任何不在指定范围内的任意字符。例如，“[^a-z]”可以匹配任何不在“a”到“z”范围内的任意字符。'
    },{
        express: '|',
        explain: '	将两个匹配条件进行逻辑“或”(Or)运算。例如正则表达式(him|her) 匹配"it belongs to him"和"it belongs to her"，但是不能匹配"it belongs to them."。注意：这个元字符不是所有的软件都支持的。'
      }, {
        express: '+',
        explain: '	匹配1或多个正好在它之前的那个字符。例如正则表达式9+匹配9、99、999等。注意:这个元字符不是所有的软件都支持的。'
      }], 
      count:13,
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
    height: 70vh;
    overflow: scroll;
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