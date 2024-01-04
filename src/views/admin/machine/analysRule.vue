<template>
<div>
     <!-- 搜索框和按钮 -->
        <div class="box">
          <el-form>
            <el-form-item label="正则规则：">
              <el-input  placeholder="输入正则规则"></el-input>
            </el-form-item>
            <el-form-item style="margin-right:60px">
              <el-button type="primary" >解释查询</el-button>
            </el-form-item>
          </el-form>
</div>
</div>
</template>
<script>

</script>


<style lang="less" scoped>

.box {
     display: flex;
    flex-direction: row;
    padding: 10px;
    height: 15%;
    margin-bottom: 10px;
    border: 1px solid #cccccc;
    border-radius: 4px;
    background-color: #e5edf8; 
    .el-form-item {
        margin: 10px 20px;
    }
}
