<template>
    <div>
      <!-- 输入密码使用 -->
      <el-dialog title="请输入使用密码" v-model="passwordVisible" width="30%" center>
        <el-input v-model="password" placeholder="请输入使用密码" show-password autofocus style="width:100%"></el-input>
        <template #footer><span class="dialog-footer">
          <el-button type="primary" @click="confirmPassword">确 定</el-button>
        </span></template>
    </el-dialog>
      <div class="box">
      <div class="content">
          模糊识别的相似度匹配阈值配置
      </div>
      <!-- 文件表格 -->
      <div class="table-container">
        <el-table class="table" ref="table" :data="tableData"
          highlight-current-row @selection-change="selectChange"
          :row-class-name="getRowClass" @cell-click="cellClick">
          <el-table-column type="selection" max-width="80px" align="center"> </el-table-column>
          <el-table-column
            :formatter="fileFac"
            label="电厂"
            min-width="20%"
            align="center"
            show-overflow-tooltip
          ></el-table-column>
          <el-table-column label="阈值" min-width="20%" align="center">
            <template #default="scope">
                <span v-if="scope.row.index === dbClickIndex && dbClickLabel === '阈值' ">
                    <el-input
                    style="width: 80px;"
                        ref="threNumRef"
                        v-model="scope.row.similar"
                        placeholder="请输入"
                        @blur="inputBlur(scope.row)"
                    />
                </span>
                <div v-else>
                <div class="flex_between cursor_pointer">
                    <span
                    :style="{ color: !scope.row.similar ? '#333333' : '' }"
                    >{{ scope.row.similar  }} %</span>
                    <i class="el-icon-edit" style="color: #1989fe"></i>
                </div>
                </div> 
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            min-width="30%"
            align="center"
          >
            <template #default="scope">
             <el-button
                type="primary"
                size="small"
                @click.prevent="handleThreChange('upload',scope.row)"
              >保存</el-button>
              <el-button
                type="warning"
                size="small"
                @click.prevent="handleThreChange('cancel',scope.row)"
              >取消</el-button>
            </template>
          </el-table-column>
        </el-table>
        <!-- <div class="pagination">
          <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="currentPage"
            :page-size="pageSize" style="margin-top: 10px; float: right" layout="slot, prev, pager, next" :total="count">
            <span style="font-size:14px;color:#666666;margin-right:20px">总数{{ count }}条</span>
          </el-pagination>
        </div> -->
      </div>
    </div>
     <div class="box">
      <div class="content">
          以长度为10位的编码为例
      </div>
    <div class="table-container">
        <el-table class="table" ref="table" :data="analysData"   style="width: 100%" >
          <el-table-column v-for="(column, index) in tableColumns" :index="index" :key="index" :label="column.label"
            :property="column.prop" :min-width="column.minWidth"  
            align="center"></el-table-column>
        </el-table>
        </div>
      </div>
   </div>
  </template>
    
  <script>
  import FileUpload from "vue-upload-component";
  import axios from "axios";
  import {
    addClassifyRule,
    getClassifyRules,
    initSystem,
    restartSystem,
    regularConfig,
    deleteClassifyRule,
    getThresholdConfig,
    ThreUpdateConfig
  } from "@/api/machine";
  import { sysOptions } from '@/constant/machine';
  export default {
    components: { FileUpload, },
    data() {
      return {
        threNum: null,
        dbClickIndex: null, // 点击的单元格
        dbClickLabel: '', // 当前点击的列名
        // numberPattern: '[1-9]\\d*', // 正则表达式，限制只能输入正整数
        files: [],
        selection: [], // 选中的数据
        selectionAll: [], // 选中全部的数据
        sysTypeOptions: sysOptions,
        count: 0,
        currentPage: 1,
        tableData: [],
        password: "WUZI@nuclear2022",
        isAdmin: false,
        pageSize: 15, //分页器每页显示的数量
        selectedRows: [],  //选中的需要改变规则状态的数据
        passwordVisible: true,
        dialogVisible: false,
         tableColumns: [
        {
          label: '相似度',
          prop: 'similarity',
          minWidth: '20%',
        }, {
          label: '含义',
          prop: 'explain',
          minWidth: '80%',
        },
      ],
      analysData:[
      {
        similarity:'90%',
        explain:'编码写错一位，或者少写一位。'
      },{
        similarity:'90.91%',
        explain:'编码多写一位。'
      },{
        similarity:'83.33%',
        explain:'编码多写两位。'
      },{
        similarity:'80%',
        explain:'编码写错两位，或者少写两位。'
      },{
        similarity:'76.92%',
        explain:'编码多写三位。'
      },{
        similarity:'70%',
        explain:'编码写错三位，或者少写三位。'
      }],
      };
    },
    created() {
      // 初始化正则规则表格
      this.initRules();
    },
    watch: {
      files(newVal) {
        if (newVal.length) {
          this.$refs.upload.active = true;
        }
        //上传成功
        if (newVal[newVal.length - 1].success == true) {
          console.log(newVal[newVal.length - 1].response, "res");
          if (newVal[newVal.length - 1].response.status == 10000) {
            this.$message.success("上传成功的规则条数为：" + newVal[newVal.length - 1].response.count);
          } else {
            this.$message.error(newVal[newVal.length - 1].response.msg);
          }
        }
        this.initRules();
      }
    },
    methods: {
        async handleThreChange(type,row){ 
          try{
            let params=[{
              fac:row.fac,
              id:row.id,
              similar:row.similar
            }]
            const data = await ThreUpdateConfig(params);
            console.log("updata", data);
                if (data.status === 10000) {
                    this.$message.success(data.msg);
                } else {
                    this.$message.error(data.msg);
                }
            } catch (err) {
                console.log("获取数据失败", err);
            }  
        },
         // 把每一行的索引放进row
        getRowClass({ row, rowIndex }) {
            row.index = rowIndex
        },
        //  row 当前行 column 当前列
        cellClick(row, column, cell, event) {
        if (column.label === '阈值') {
            this.dbClickIndex = row.index
            this.dbClickLabel = column.label
            //聚焦input
            this.$nextTick(() => {
            this.$refs.threNumRef.focus()
            })
        }
        },
        handleChange(value) {
            console.log(value);
        },
        // 失去焦点初始化
        inputBlur(row, event, column) {
            // this.editThemeIndex(row)
            this.dbClickIndex = null
            this.dbClickLabel = ''
            this.threNum = null
        },
        // 电厂名格式化
        fileFac(row, column) {
        // console.log(row.fileFac,"sdwad",row);
        let option = sysOptions.find(function (option) {
            return option.value === row.fac;
        });
        // console.log(sysOptions,"option",option.label);
        return option ? option.label : '';
        },
      // 规则文字->状态码
      chChangeNum(data) {
        for (let index = 0; index < data.length; index++) {
          if (data[index].state == "生效") {
            data[index].state = 1;
          } else {
            data[index].state = 0;
          }
        }
        return data;
      },
      // 初始化规则配置 
      async initConfig() {
        const data = await initSystem();
        console.log("初始化系统配置信息：", data);
        if (data.msg === "SUCCESS") {
          this.$message.success("规则配置系统初始化成功！")
          this.queryRules();
        } else if (data.msg === "初始化错误") {
          this.$message.error("规则配置系统初始化失败！")
        }
      },
      // 页面初始话时显示当前数据库中所有规则，接口getRules()不传参
      async initRules() {
        try {
          const data = await getThresholdConfig();
        //   console.log("tableData", data);
          if (data.status === 10000) {
            // 数组合并
            let list = [];
            for (let i = 0; i < data.data.length; i++) {
              list = list.concat(data.data[i]);
            }
            // console.log("表格数据", list);
            this.tableData = list;
            this.selectionAll = list.map((item) => item.fileName);
            this.count = list.length;
            // console.log("num",this.count);
          } else {
            this.$message.error(data.msg);
          }
        } catch (err) {
          console.log("获取数据失败", err);
        }
      },
      // 查询当前规则
      async queryRules() {
        this.$refs['serachForm'].validate(async (valid) => {
          if (valid) {
            try {
              this.currentPage = 1;
              /* var params = {
                fac: this.searchForm.fac,
                state: this.searchForm.state,
                length: this.searchForm.length
              }; */
              const data = await getClassifyRules();
              // console.log("data", data);
              if (data.status === 10000) {
                // 数组合并
                let list = [];
                for (let i = 0; i < data.data.length; i++) {
                  list = list.concat(data.data[i]);
                  // console.log(list);
                }
                console.log("表格数据", list);
                this.tableData = list;
                this.selectionAll = list.map((item) => item.file_name);
                this.count = list.length;
              } else {
                this.$message.error(data.msg);
              }
            } catch (err) {
              console.log("获取数据失败", err);
            }
          }
        });
      },
      // 添加规则
      async getTurn() {
        try {
          console.log("规则总数", this.count);
          this.$refs['addForm'].validate(async (valid) => {
            if (valid) {
              var params = {
                ...this.addForm,
                // fac:this.addForm.fac,
                // rule:this.addForm.ruleValue,
                // length:this.addForm.ruleLength,
              }
              const data = await addClassifyRule(params);
              await this.initRules();
              console.log("添加规则返回结果:", data);
              // 重启规则系统生效
              // const restartIfo = await restartSystem();
              // console.log("重启信息：",restartIfo);
              if (data.data != null) {
                this.$message.success(data.data);
                this.queryRules();
              } else {
                this.$message.success(data.msg);
              }
            }
          });
        } catch (err) {
          console.log("获取数据失败", err);
        }
      },
      async restart() {
        const restartIfo = await restartSystem();
        console.log("重启信息：", restartIfo);
        if (restartIfo.status === 10000) {
          this.$message.success("重启系统成功，目前正使用的规则条数为：" + restartIfo.count);
        } else {
          this.$message.error(data.msg);
        }
      },
      lenOptions(start, end) {
        return Array.from({ length: end - start + 1 }, (_, i) => (start + i).toString());
      },
      // 选中状态改变
      selectChange(selection) {
        this.selectedRows = selection;
        // console.log("选中的数据", this.selectedRows);
      },
      // 删除规则
      async deleteRule() {
        if (this.selectedRows.length === 0) {
          this.$message.error("请勾选要删除的规则");
        } else {
          for (let index = 0; index < this.selectedRows.length; index++) {
            var selectData = this.selectedRows[index];
            let req = {
              id: selectData.id
            }
            if (selectData.state === '生效') selectData.state = 1
            else selectData.state = 0
            const data = await deleteClassifyRule(req);
            console.log("删除规则返回数据：", data);
            if (index == this.selectedRows.length - 1) {
              this.queryRules(); //更新规则列表数据
              if (data.data != null) {
                this.$message.success(data.data);
              } else {
                this.$message.success(data.msg);
              }
            }
          }
        }
        await this.initRules();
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
      // 正则规则写法提示
      reminder() {
        const h = this.$createElement;
        this.$notify({
          title: '正则规则配置说明',
          message: h('div', { style: 'font-size:14px' }, [
            h('p', '[]: 字符种类，匹配方括号内的任意字符'),
            h('p', '{}: 字符数量，限定字符出现的次数'),
            h('p', '(xy): 字符集,匹配与xy完全相等的字符串'),
            h('p', '(ab|bc|cd): 字符集,匹配ab/bc/cd其中之一'),
            h('p', '举例1: [A-Z]{5}[0-9]{3} 表示8位字符串'),
            h('p', '如: AAAAA000, CBDDE123'),
            h('p', '举例2: (22|25|30)[A-Z]{6} 表示8位字符串'),
            h('p', '如: 22AAAAAA, 30ASDFGH'),
          ]),
          duration: 0
        });
      },
      // 初始页currentPage、初始每页数据数pagesize和数据data
      handleSizeChange(size) {
        this.pageSize = size;
      },
      handleCurrentChange(currentPage) {
        this.currentPage = currentPage;
      },
    }
  };
  </script>
    
  <style lang="less" scoped>
  @import url("../../../assets/css/main.less");
  
  .box {
    position: relative;
    padding: 0;
    margin-bottom: 20px;
    border: 1px solid #cccccc;
    border-radius: 4px;
    background-color: #e5edf8;
    .content{
        font-size: 22px; 
        font-weight: bold; 
        text-align: center; 
        color: #65696d;
        margin: 10px;
        margin-right: 50px;
    }
    .el-form-item {
      margin: 10px 20px 10px 10px;
    }
  
    // 输入框样式
    .el-input {
      width: 200px;
    }
  
    .el-select {
      width: 150px;
    }
  
    .sysSelection {
      width: 120px;
      margin-right: 10px;
  
      :hover {
        color: #409EFF;
        border-color: #c6e2ff;
        background-color: #ecf5ff;
      }
    }
  
    // 控制多选tag宽度
    .el-select__tags-text {
      display: inline-block;
      width: 60px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  
    // 初始化按钮危险标记样式
    .danger_button:hover {
      border-color: red
    }
  }
  
  .search-box{
    .sysSelection {
      width: 120px;
      margin-right: 10px;
  
      :hover {
        color: #409EFF;
        border-color: #c6e2ff;
        background-color: #ecf5ff;
      }
    }
  
    .el-form-item {
      margin: 10px 20px 20px 10px;
    }
  }
  
.table-container {
  height:700px;
  padding: 10px;
  border-radius: 4px;
  background-color: #e5edf8;
  .table {
    border-radius: 4px;
  }
}
  
  // 提示图标样式
  .el-icon-s-opportunity {
    font-size: 25px;
    color: #347BBA;
    margin-left: 150px
  }
  
  .el-icon-s-opportunity:hover {
    color: #f9d474;
  }
  </style>