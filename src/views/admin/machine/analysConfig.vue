<template>
    <div>
      <!-- 输入密码使用 -->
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
          style="width:100%"
        ></el-input>
        <span slot="footer" class="dialog-footer">
          <el-button type="primary" @click="confirmPassword">确 定</el-button>
        </span>
      </el-dialog>
      <!-- 搜索框和按钮 -->
      <div class="box">
        <el-form ref="addForm" :model="addForm" :inline="true" :rules="addRules">         
            <el-form-item prop="level" label="规则级别：">
             <el-select v-model="addForm.level" 
                clearable 
                filterable
                allow-create
                default-first-option 
                placeholder="请选择规则级别(必填)"
              >
                  <el-option
                    v-for="item in lenOptions(1, 8)"
                    :key="item"
                    :label="item"
                    :value="item"
                  >
                  </el-option>
              </el-select>
          </el-form-item>
          <el-form-item prop="rule" label="规则名称：">
          <el-input v-model="addForm.rule" placeholder="请输入规则名称"></el-input>
        </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="getTurn()" :disabled="!isAdmin">添加</el-button>
          </el-form-item>
        </el-form>
      </div>
      <div class="box search-box">
        <el-form ref="serachForm" :inline="true" :model="searchForm" :rules="searchRules">
            <el-form-item prop="id" label="规则id：">
          <el-input v-model="searchForm.id" placeholder="请输入规则id"></el-input>
        </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="deleteRule()" :disabled="!isAdmin">删除选中规则</el-button>
          </el-form-item>
        </el-form>
      </div>
      <!-- 文件表格 -->
      <div class="table-container">
        <el-table
          class="table"
          ref="table"
          :data="tableData.slice((currentPage-1)*pageSize,currentPage*pageSize)"
          highlight-current-row
          @selection-change="selectChange"
        >
          <el-table-column type="selection" max-width="50px" align="center"> </el-table-column>
          <el-table-column
            type="index"
            label="序号"
            width="80px"
            align="center"
          ></el-table-column>
          <el-table-column
            v-for="(item,index) in tableColumns"
            :index="index"
            :key="index"
            :property="item.prop"
            :label="item.label"
            :min-width="item.minWidth"
            align="center"
          ></el-table-column>
        </el-table>
        <div class="pagination">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="currentPage"
            :page-size="pageSize"
            style="margin-top: 10px; float: right"
            layout="slot, prev, pager, next"
            :total="count"
          >
            <span style="font-size:14px;color:#666666;margin-right:20px">总数{{ count }}条</span>
          </el-pagination>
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
  } from "@/api/machine";
  import { sysOptions } from '@/constant/machine';
  export default {
    components: { FileUpload, },
    data() {
      return {
        files:[],
        // 添加规则表单
        addForm: {
          level:"",
          rule:"",
          status:"1"
        },
        addRules:{
          level:[
            { required: true, message:'请选择规则级别', trigger:'blur'},
          ],
          rule:[
            { required: true, message:'请输入规则名称', trigger:'blur'},
          ],
        },
        // 查询规则表单
        searchForm: {
          id:"",
        },
        searchRules:{
          id:[
            { required: true, message:'请输入规则id', trigger:'blur'},
          ],
        },
        selection: [], // 选中的数据
        selectionAll: [], // 选中全部的数据
        sysTypeOptions:sysOptions,
        count: 0,
        currentPage: 1,
        tableData: [],
        password: "WUZI@nuclear2022",
        isAdmin: false,
        tableColumns:[{
          label:'规则名称',
          prop:'rule',
          minWidth:'30%',
        },{
          label:'规则级别',
          prop:'level',
          minWidth:'15%',
        }],
        // 当前所有规则
        allRules:'',
        pageSize:15, //分页器每页显示的数量
        selectedRows: [],  //选中的需要改变规则状态的数据
        passwordVisible: true,
        dialogVisible:false,
      };
    },
    created() {
      // 初始化正则规则表格
      this.initRules();
    },
    watch:{
      files(newVal){
        if(newVal.length){
          this.$refs.upload.active = true;
        }
        //上传成功
        if(newVal[newVal.length-1].success == true){
          console.log(newVal[newVal.length-1].response,"res");
          if(newVal[newVal.length-1].response.status==10000){
            this.$message.success("上传成功的规则条数为："+newVal[newVal.length-1].response.count);
          }else{
            this.$message.error(newVal[newVal.length-1].response.msg);
          }
        }
        this.initRules();
      }
    },
    methods: {
      // 规则文字->状态码
      chChangeNum(data){
        for (let index = 0; index < data.length; index++) {
            if (data[index].state == "生效") {
              data[index].state = 1;
            }else{
              data[index].state = 0;
            }
          }
          return data;
      },
      // 初始化规则配置 
      async initConfig(){
        const data = await initSystem();
        console.log("初始化系统配置信息：",data);
        if (data.msg === "SUCCESS") {
          this.$message.success("规则配置系统初始化成功！")
            this.queryRules();
        }else if (data.msg === "初始化错误") {
          this.$message.error("规则配置系统初始化失败！")
        }
      },
      // 页面初始话时显示当前数据库中所有规则，接口getRules()不传参
      async initRules(){
        try {
          const data =  await getClassifyRules();
          console.log("allrules",this.allRules);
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
        this.$refs['serachForm'].validate(async(valid)=>{
          if (valid) {
            try {
              this.currentPage = 1;
              var params = {
                fac:this.searchForm.fac,
                state : this.searchForm.state,
                length : this.searchForm.length
              };
              const data = await getRules(params);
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
      async getTurn(){
        try {
          console.log("规则总数",this.count);
          this.$refs['addForm'].validate(async(valid)=>{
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
              }else{
                this.$message.error(data.msg);
              } 
            }
          });      
        } catch (err) {
          console.log("获取数据失败", err);
        }
      },
      async restart(){
          const restartIfo = await restartSystem();
          console.log("重启信息：",restartIfo);
          if(restartIfo.status===10000){
              this.$message.success("重启系统成功，目前正使用的规则条数为："+restartIfo.count);
          }else {
              this.$message.error(data.msg);
          }
      },
      lenOptions(start, end){
        return Array.from({length:end-start+1}, (_, i)=>(start+i).toString());
      },
      // 选中状态改变
      selectChange(selection) {
        this.selectedRows = selection;
        // console.log("选中的数据", this.selectedRows);
      },
      // 删除规则
      async deleteRule(){
        if (this.selectedRows.length===0) {
          this.$message.error("请勾选要删除的规则");
        } else {
          for (let index = 0; index < this.selectedRows.length; index++) {
            var selectData = this.selectedRows[index];
            let req ={
              id:selectData.id
            }
            if(selectData.state==='生效') selectData.state = 1
              else selectData.state = 0
            const data = await deleteClassifyRule(req);
            console.log("删除规则返回数据：",data);
            if (index == this.selectedRows.length-1) {
              this.queryRules(); //更新规则列表数据
              if (data.data != null) {
                  this.$message.success(data.data);
                }else{
                  this.$message.error(data.msg);
                }
            }
          }
        }
        await this.initRules();
      },
      
      // 使用密码校验
      confirmPassword(){
        if(this.password === "WUZI@nuclear2022"){
          this.passwordVisible = false;
          this.isAdmin = true;
          this.$message.success('授权成功请使用！');
        }else{
          this.$message.error('密码错误请重试！');
        }
      },
      // 正则规则写法提示
      reminder(){
        const h = this.$createElement;
        this.$notify({
            title: '正则规则配置说明',
            message:h('div', { style: 'font-size:14px'}, [
              h('p','[]: 字符种类，匹配方括号内的任意字符'),
              h('p','{}: 字符数量，限定字符出现的次数'),
              h('p','(xy): 字符集，匹配与xy完全相等的字符串'),
              h('p','(ab|bc|cd): 字符集，匹配ab/bc/cd其中之一'),
              h('p','举例1: [A-Z]{5}[0-9]{3} 表示8位字符串'),
              h('p','如: AAAAA000, CBDDE123'),
              h('p','举例2: (22|25|30)[A-Z]{6} 表示8位字符串'),
              h('p','如: 22AAAAAA, 30ASDFGH'),
            ]),
            duration: 0
          });
      },
      // 初始页currentPage、初始每页数据数pagesize和数据data
      handleSizeChange(size) {
        this.pageSize = size;
      },
      handleCurrentChange(currentPage){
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
    .el-form-item {
        margin: 10px 20px 10px 10px;
    }
    // 输入框样式
    .el-input {
      width: 200px;
    }
    .el-select{
        width: 150px;
    }
    .sysSelection{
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
          text-overflow:ellipsis;
          white-space: nowrap; 
    }
    // 初始化按钮危险标记样式
    .danger_button:hover{
      border-color:red
    }
  }
  .search-box{
    .sysSelection{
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
    .el-table{
      height: 65vh;
      overflow:scroll;
    }
    .pagination{
      display: flex; 
      justify-content: center;
      align-items: center;
      height:40px;
      margin-top: 0px;
      background-color: #FFFFFF;
    }
  }
  // 提示图标样式
  .el-icon-s-opportunity{
    font-size:25px; 
    color:#347BBA; 
    margin-left:150px
  }
  .el-icon-s-opportunity:hover{
    color:#f9d474; 
  }
  </style>