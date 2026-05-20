<template>
    <div class="fillcontain">
        <!-- 搜索框和按钮 -->
        <div class="box">
            <el-form :inline="true" :model="search" class="demo-form-inline">
                <el-form-item label="物资编码：" style="margin-right:0px">
                    <el-input v-model="search.code" placeholder="输入物资编码"></el-input>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="getData">查询</el-button>
                </el-form-item>
                <el-form-item>
                    <el-button type="success" @click="exportExcel()"> 导出 </el-button>
                </el-form-item>
            </el-form>
        </div>

        <!-- 文件表格 -->
        <div class="table_container box">
            <el-table
                    ref="table0"
                    :data="tableData.slice((currentPage-1)*pageSize,currentPage*pageSize)"
                    highlight-current-row
                    stripe
                    border
                    max-height="620"
                    height="587"
                    size="medium"
                    style="width: 100%"
                    @selection-change="handleSelectionChange"
                    :cell-style="cellStyle"
                    :header-cell-style="headerStyle"
            >
                <el-table-column
                        property="work_order_nbr"
                        label="工单号"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="work_order_task"
                        label="工单任务号"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="werks"
                        label="工厂"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="mmsta"
                        label="特定工厂物料状态"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="mstae"
                        label="跨工厂物料状态"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="common_stock"
                        label="普通库存数量"
                        min-width="120"
                ></el-table-column>
                <el-table-column
                        property="work_order_type"
                        label="工单类型"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="wo_status"
                        label="工单状态"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="wr_task_title"
                        label="工单任务标题"
                        min-width="200"
                ></el-table-column>
                <el-table-column
                        property="wo_tsk_status"
                        label="工单任务状态"
                        min-width="120"
                ></el-table-column>
                <el-table-column
                        property="job_type"
                        label="作业类型"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="equipment_number"
                        label="设备编码"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="equipment_name"
                        label="设备名称"
                        min-width="150"
                ></el-table-column>
                <el-table-column
                        property="critical_equipment"
                        label="设备分级"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="system_code"
                        label="系统"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="facility"
                        label="电厂代码"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="unit"
                        label="机组代码"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="work_item_number"
                        label="工作项编号"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="outage_ind"
                        label="大修标记"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="shutdown_nbr"
                        label="大修编号"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="act_start_date"
                        label="实际开工"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="completion_data"
                        label="实际完工"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="reference_sub_nbr"
                        label="任务号"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="material_request"
                        label="工单领料单号"
                        min-width="120"
                ></el-table-column>
                <el-table-column
                        property="mr_status"
                        label="工单领料状态"
                        min-width="120"
                ></el-table-column>
                <el-table-column
                        property="need_date_matl"
                        label="需求日期"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="catalog_id"
                        label="物资编码"
                        min-width="100"
                ></el-table-column>
                <el-table-column
                        property="qty_mtl_rqst"
                        label="物资申请数量"
                        min-width="120"
                ></el-table-column>
                <el-table-column
                        property="unit_of_issue"
                        label="物资数量单位"
                        min-width="120"
                ></el-table-column>
                <el-table-column
                        property="resp_id"
                        label="申请人编码"
                        min-width="100"
                ></el-table-column>
            </el-table>
            <div
                    class="Pagination"
                    style="height:40px;margin-top: 0px;display: flex;align-items: center;"
            >
                <el-pagination
                        @size-change="handleSizeChange"
                        @current-change="handleCurrentChange"
                        :current-page="currentPage"
                        :page-size="pageSize"
                        layout="slot, prev, pager, next"
                        :total="count"
                >
          <span style="font-size:14px;color:#666666;margin-right:20px"
          >总数{{ count }}条</span
          >
                </el-pagination>
            </div>
        </div>
    </div>
</template>

<script>
    import {
        getDhpInfo,
        exportDhpExcel,
    } from "@/api/wuzi";

    export default {
        data() {
            return {
                search: {
                    code: "",
                },
                tableData: [],
                selection: [], // 选中的数据
                selectionAll: [], // 选中全部的数据
                count: 0,
                currentPage: 1,
                pageSize:15,
            };
        },
        components: {},
        created() {
            // this.initData();
        },
        methods: {
            exportExcel(){
                var dhpList = JSON.stringify(this.tableData)
                exportDhpExcel(dhpList)
                .then(res =>{
                    const fileName = this.search.code + '查询DHP数据表.xlsx'; //表格名字
                    if ('download' in document.createElement('a')) { // 非IE下载
                    const blob = new Blob([res], {type: 'application/ms-excel'}); // 解析后端返回的乱码
                    const elink = document.createElement('a');
                    elink.download = fileName; //定义下载名字
                    elink.style.display = 'none'; // 决定是否隐藏
                    elink.href = URL.createObjectURL(blob);
                    document.body.appendChild(elink);
                    elink.click();
                    URL.revokeObjectURL(elink.href); // 释放URL 对象
                    document.body.removeChild(elink);
                }
            }).catch(()=>{
        
            })
            },
            // 工单任务状态转换
            workStatusChange(data){
                for (let index = 0; index < data.length; index++) {
                    if (data[index].wo_tsk_status == 25) {
                        data[index].wo_tsk_status = "待审批";
                    }else if (data[index].wo_tsk_status == 49) {
                        data[index].wo_tsk_status = "待运行审核";
                    }else if (data[index].wo_tsk_status == 48) {
                        data[index].wo_tsk_status = "工作中";
                    }else if (data[index].wo_tsk_status == 92) {
                        data[index].wo_tsk_status = "拒绝取消";
                    }else if (data[index].wo_tsk_status == 90) {
                        data[index].wo_tsk_status = "申请取消";
                    }else if (data[index].wo_tsk_status == 45) {
                        data[index].wo_tsk_status = "完成准备";
                    }else if (data[index].wo_tsk_status == 99) {
                        data[index].wo_tsk_status = "已关闭";
                    }else if (data[index].wo_tsk_status == 23) {
                        data[index].wo_tsk_status = "已回退";
                    }else if (data[index].wo_tsk_status == 85) {
                        data[index].wo_tsk_status = "已结束";
                    }else if (data[index].wo_tsk_status == 30) {
                        data[index].wo_tsk_status = "已批准";
                    }else if (data[index].wo_tsk_status == 95) {
                        data[index].wo_tsk_status = "已取消";
                    }else if (data[index].wo_tsk_status == 50) {
                        data[index].wo_tsk_status = "已完工";
                    }else if (data[index].wo_tsk_status == 28) {
                        data[index].wo_tsk_status = "暂停";
                    }else if (data[index].wo_tsk_status == 22) {
                        data[index].wo_tsk_status = "准备";
                    }
                }
                return data;
            },
            // 获取表格数据
            async getData() {
                if (this.search.code) {
                    try {
                        const data = await getDhpInfo(this.search.code);

                        if (data.status == 10000) {
                            // 数组合并
                            let list = [];
                            for (let i = 0; i < data.data.length; i++) {
                                list = list.concat(data.data[i]);
                                // console.log(list);
                            }
                            // console.log("表格数据", list);
                            this.workStatusChange(list);
                            this.tableData = list;
                            this.selectionAll = list.map((item) => item.file_name);
                            this.count = list.length;
                        } else if(data.status == 10006){
                            let list = [];
                            this.tableData = list;
                            this.$message(data.msg);
                        }else{
                            throw new Error("获取数据失败");
                        }
                    } catch (err) {
                        console.log("获取数据失败", err);
                    }
                } else {
                    this.$message.error("请输入物资编码");
                }
            },
            // 选中状态改变
            handleSelectionChange(val) {
                console.log("选中的数据", val);
                this.selection = val.map((item) => item.file_name);
                console.log(this.selection);
            },
             // 初始页currentPage、初始每页数据数pagesize和数据data
            handleSizeChange: function (size) {
                    this.pageSize = size;
                    console.log(this.pageSize)  //每页下拉显示数据
            },
            handleCurrentChange: function(currentPage){
                    this.currentPage = currentPage;
                    console.log(this.currentPage)  //点击第几页
            },
            // 计算提取编码数
            codeNum(row, column) {
                return row.right_num + row.fault_num;
            },
            cellStyle({ row, column, rowIndex, columnIndex }) {
                if (rowIndex % 2 === 0) {
                    return "background-color:#d7dae1;color:#333333";
                }
                if (rowIndex % 2 === 1) {
                    return "background-color:#e3e3e3;;color:#333333";
                }
            },
            headerStyle({ row, column, rowIndex, columnIndex }) {
                return "background-color:#c7d2e3;;color:#333333";
            },
        },
    };
</script>

<style lang="less">
    // @import url("../style/mixin.less");
    @import url("../assets/css/main.less");
    .box {
        position: relative;
        padding: 0px;
        margin-bottom: 20px;
        border: 1px solid #cccccc;
        border-radius: 4px;
        background-color: #e5edf8;
        .el-form-item {
            margin: 28px 40px 30px 10px;
        }
    }
    /* 表格单元格文本居中 */
    .centerText {
        text-align: center !important;
    }
    //数据表格表头选框
    .el-checkbox__input.is-disabled .el-checkbox__inner {
        background-color: #ffffff;
    }
</style>
