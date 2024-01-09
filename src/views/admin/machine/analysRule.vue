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
        <el-table class="table" ref="table" :data="tableData"  height="250" style="width: 100%">
          <el-table-column v-for="(column, index) in tableColumns" :index="index" :key="index" :label="column.label"
            :property="column.prop" :min-width="column.minWidth" :show-overflow-tooltip="true" :formatter="handleFormatter"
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
          explain: '匹配输入字符串的开始位置。如果设置了RegExp对象的Multiline属性,^也匹配“\\n”或“\\r”之后的位置。'
        }, {
          express: '$',
          explain: '	匹配输入字符串的结束位置。如果设置了RegExp对象的Multiline属性,$也匹配“\\n”或“\\r”之前的位置。'
        }, {
          express: '*',
          explain: '	匹配前面的子表达式零次或多次(大于等于0次)。例如,zo*能匹配“z”,“zo”以及“zoo”。*等价于{0,}。'
        }, {
          express: '+',
          explain: '	匹配前面的子表达式一次或多次(大于等于1次)。例如,“zo+”能匹配“zo”以及“zoo”,但不能匹配“z”。+等价于{1,}。'
        }, {
          express: '?',
          explain: '	匹配前面的子表达式零次或一次。例如,“do(es)?”可以匹配“does”或“does”中的“do”。?等价于{0,1}。'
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
          express: '?',
          explain: '	当该字符紧跟在任何一个其他限制符（*,+,?,{n},{n,},{n,m}）后面时，匹配模式是非贪婪的。非贪婪模式尽可能少的匹配所搜索的字符串，而默认的贪婪模式则尽可能多的匹配所搜索的字符串。例如,对于字符串“oooo”,“o+?”将匹配单个“o”,而“o+”将匹配所有“o”。'
        }, {
          express: '.点',
          explain: '	匹配除“\\n”之外的任何单个字符。要匹配包括“\\n”在内的任何字符,请使用像“[\\s\\S]”的模式。'
        }, {
        express: '(pattern)',
        explain: '	匹配pattern并获取这一匹配。所获取的匹配可以从产生的Matches集合得到,在VBScript中使用SubMatches集合,在JScript中则使用$0…$9属性。要匹配圆括号字符,请使用“”或“”。'
      }, {
        express: '(?: pattern)',
        explain: '	匹配pattern但不获取匹配结果,也就是说这是一个非获取匹配,不进行存储供以后使用。这在使用或字符“(|)”来组合一个模式的各个部分是很有用。例如“industr(?:y|ies)”就是一个比“industry|industries”更简略的表达式。'
      }, {
        express: '(?=pattern)',
        explain: '	正向肯定预查,在任何匹配pattern的字符串开始处匹配查找字符串。这是一个非获取匹配,也就是说,该匹配不需要获取供以后使用。例如,“Windows(?=95|98|NT|2000)”能匹配“Windows2000”中的“Windows”,但不能匹配“Windows3.1”中的“Windows”。预查不消耗字符,也就是说,在一个匹配发生后,在最后一次匹配之后立即开始下一次匹配的搜索,而不是从包含预查的字符之后开始。'
      }, {
        express: '(?!pattern)',
        explain: '	正向否定预查,在任何不匹配pattern的字符串开始处匹配查找字符串。这是一个非获取匹配,也就是说,该匹配不需要获取供以后使用。例如“Windows(?!95|98|NT|2000)”能匹配“Windows3.1”中的“Windows”,但不能匹配“Windows2000”中的“Windows”。'
      }, {
        express: '(?<=pattern)',
        explain:'	反向肯定预查，与正向肯定预查类似，只是方向相反。例如，“(?<=95|98|NT|2000)Windows”能匹配“2000Windows”中的“Windows”但不能匹配“3.1Windows”中的“Windows”。'
      }, {
        express: '(?<!pattern)',
        explain: '	反向否定预查，与正向否定预查类似，只是方向相反。例如“(?<!95|98|NT|2000)Windows”能匹配“3.1Windows”中的“Windows”,但不能匹配“2000Windows”中的“Windows”。'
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
      express: ' \\b ',
        explain: '匹配一个单词边界,也就是指单词和空格间的位置。例如“er\\b”可以匹配“never”中的“er”,但不能匹配“verb”中的“er”。'
    },{
      express: '\\B',
        explain: '匹配非单词边界。“er\\B”能匹配“verb”中的“er”,但不能匹配“never”中的“er”。'
    },{
      express: '\\cx',
        explain: '	匹配由x指明的控制字符。例如,\\cM匹配一个Control-M或回车符。x的值必须为A-Z或a-z之一。否则,将c视为一个原义的“c”字符。'
    },{
      express: '\\d',
        explain: '	匹配一个数字字符。等价于[0-9]。'
    }, {
       express: '\\D',
        explain: '	匹配一个非数字字符。等价于[^ 0 - 9]。'
      }, {
        express: '\\f',
        explain: '	匹配一个换页符。等价于\\x0c和\\cL。'
      }, {
        express: '\\n',
        explain: '	配一个换行符。等价于\\x0a和\\cJ。'
      }, {
        express: '\\r',
        explain: '	匹配一个回车符。等价于\\x0d和\\cM。'
      }, {
        express: '\\s',
        explain: '	匹配任何空白字符，包括空格、制表符、换页符等等。等价于[ \\f\\n\\r\\t\\v]。'
      }, {
        express: '\\S',
        explain: '	匹配任何非空白字符。等价于[^ \\f\\n\\r\\t\\v]。'
      }, {
        express: '\\t',
        explain: '	匹配一个制表符。等价于\\x09和\\cI。'
      }, {
        express: '\\v',
        explain: '	匹配一个垂直制表符。等价于\\x0b和\\cK。'
      }, {
        express: '\\W',
        explain: '	匹配包括下划线的任何单词字符。等价于“[A - Za - z0 -9_]”。'
      }, {
        express: '\\W',
        explain: '	匹配任何非单词字符。等价于“[^ A - Za - z0 -9_]”。'
      }, {
        express: '\\xn',
        explain: '	匹配n,其中n为十六进制转义值。十六进制转义值必须为确定的两个数字长。例如,“\\x41”匹配“A”。“\\x041”则等价于“\\x04& 1”。正则表达式中可以使用ASCII编码。'
      }, {
        express: '\\num',
        explain: '	匹配num,其中num是一个正整数。对所获取的匹配的引用。例如,“(.)\\1”匹配两个连续的相同字符。'
      }, {
        express: '\\n',
        explain: '	标识一个八进制转义值或一个向后引用。如果\\n之前至少n个获取的子表达式,则n为向后引用。否则,如果n为八进制数字(0-7),则n为一个八进制转义值。'
      }, {
        express: '\\nm',
        explain: '	标识一个八进制转义值或一个向后引用。如果\\nm之前至少有nm个获得子表达式,则nm为向后引用。如果\\nm之前至少有n个获取,则n为一个后跟文字m的向后引用.如果前面的条件都不满足,若n和m均为八进制数字(0-7),则\\nm将匹配八进制转义值nm。'
      }, {
        express: '\\nml',
        explain: '	如果n为八进制数字(0-7),且m和l均为八进制数字(0-7),则匹配八进制转义值nml。'
      }, {
        express: '\\un',
        explain: '		匹配n,其中n是一个用四个十六进制数字表示的Unicode字符。例如,\\u00A9匹配版权符号(& copy;）。'
      }, {
        express: '\\< \>',
        explain: '	匹配词(word)的开始（\\<）和结束（\\>）。例如正则表达式\\<the\\>能够匹配字符串"for the wise"中的"the"，但是不能匹配字符串"otherwise"中的"the"。注意：这个元字符不是所有的软件都支持的。。'
      }, {
        express: '|',
        explain: '	将两个匹配条件进行逻辑“或”(Or)运算。例如正则表达式(him|her) 匹配"it belongs to him"和"it belongs to her"，但是不能匹配"it belongs to them."。注意：这个元字符不是所有的软件都支持的。'
      }, {
        express: '+',
        explain: '	匹配1或多个正好在它之前的那个字符。例如正则表达式9+匹配9、99、999等。注意:这个元字符不是所有的软件都支持的。'
      }, {
        express: '?',
        explain: '	匹配0或1个正好在它之前的那个字符。注意:这个元字符不是所有的软件都支持的。'
      }, {
        express: '{i} {i,j}',
        explain: '	匹配指定数目的字符,这些字符是在它之前的表达式定义的。例如正则表达式A[0-9]{3} 能够匹配字符"A"后面跟着正好3个数字字符的串,例如A123、A348等,但是不匹配A1234。而正则表达式[0-9]{4,6} 匹配连续的任意4个、5个或者6个数字'
      }], 
      count:47,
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