<template>
    <el-container>
     <el-header height="160px">
       <div>
        <!-- 表头 上传文件 -->
        <div class="box">
          <div tabindex="0" class="el-upload el-upload--text left-box" style="height: 30px">
            <file-upload
              class="el-upload__input" 
              ref="upload"
              :multiple="true" 
              :drop="true" 
              :add-index="false" 
              v-model="files"
              :thread="3" 
              :timeout="600 * 1000" 
              :directory="directory"
              :data="fileData"
              :postAction="postAction" 
              :custom-action="submitUpload"
            >
              <div :class="{
                  'el-upload-dragger': true,
                  'upload-box': true,
                  'is-dragover': $refs.upload && $refs.upload.dropActive,
              }">
                <i class="el-icon-upload" style="margin-top: 10px"></i>
                <div class="el-upload__text">将文件拖到此处</div>
              </div>
            </file-upload>
          </div>
          <div class="right-box">  
            <label class="el-button el-button--default" for="file">
              <span for="file">选择文件</span>
            </label>
            <el-button @click="onAddFolder">选择文件夹</el-button>
             </div>
        </div>
     </div>
     </el-header>
     <el-main>
        <!-- <el-tree :data="data" :props="defaultProps" @node-click="handleNodeClick"></el-tree> -->
        <div class="box2">
            <el-input
              placeholder="输入关键字进行过滤"
              v-model="filterText">
            </el-input>
            <el-tree
            class="tree"
            :data="data"
            :props="defaultProps"
            :filter-node-method="filterNode"
            ref="tree">
        </el-tree>
        </div>
     </el-main>
            
     </el-container>
</template>

<script>
import { getClassifyCatalogue, } from "@/api/machine";
import FileUpload from "vue-upload-component";
import {
    getOneFileAnalysis,
    getOneFileResult,
    createTable1,
    createTable2,
} from "@/api/machine";
export default {
    components: { FileUpload, },
    data() {
        return {
            filterText: '',
            files: [], //文件列表
            fileData: {}, // 携带单个文件对应的信息
            directory: false, // 是否支持上传文件夹
            postAction: "/equip/classify/classify",
            currentRow: null, //用以单个解析时存参
            formData: {
                isFactory: '1',
                isEquipmentCode: '1',
                otherWord: '1',
            },
            rules: {
                filePath: [
                    { required: true, message: '请输入文件上传路径', trigger: 'blur' },
                ],
                isFactory: [
                    { required: true, message: '请选择', trigger: 'blur' },
                ],
                isEquipmentCode: [
                    { required: true, message: '请选择', trigger: 'blur' },
                ],
                // otherWord:[],
            },
            selectInfoVisible: false,
            data: [],
             defaultProps: {
                children: 'children',
                label: 'name'
            },
        };
    },
    watch: {
      filterText(val) {
        this.$refs.tree.filter(val);
      }
    },
    created() {
        this.getFileCatalogue();
    },
    mounted() { },
    methods: {
        async getFileCatalogue() {
            // console.log("获取目录");
            try {
                let res = await getClassifyCatalogue()
                if (res.status == 10000) {
                    this.data = res.data;
                    // console.log(this.data);
                } else {
                    throw new Error("获取数据失败");
                }
            } catch (err) {
                console.log("获取数据失败", err);
            }
        },
        // 自定义文件上传操作
        async submitUpload(file, component) {
            let formData = new FormData();
            formData.append("file", file.file);
            formData.append("type", 0);
            formData.append("filePath", file.file.webkitRelativePath?.split('/').slice(0, -1).join('/'));
            formData.append("isFactory", this.formData.isFactory);
            formData.append("isEquipmentCode", this.formData.isEquipmentCode);
            formData.append("otherWord", this.formData.otherWord);

            let xhr = new XMLHttpRequest();
            xhr.open("POST", file.postAction);
            return await component.uploadXhr(xhr, file, formData);
        },
        // 上传文件夹
        onAddFolder() {
            if (!this.$refs.upload.features.directory) {
                alert("Your browser does not support");
                return;
            }
            let input = this.$refs.upload.$el.querySelector("input");
            input.directory = true;
            input.webkitdirectory = true;
            this.directory = true;
            input.onclick = null;
            input.click();
            input.onclick = (e) => {
                this.directory = false;
                input.directory = false;
                input.webkitdirectory = false;
            };
        },

      // 文件名格式化
        fileName(row, column) {
            if (row.response.fileName) {
                return row.response.fileName;
            }
            let name = row.name;
            let leftIndex = name.lastIndexOf("/");
            let rightIndex = name.lastIndexOf(".");
            name = name.substring(leftIndex + 1, rightIndex);
            return name;
        },
        // 文件大小格式化
        fileSize(row, column) {
            let res = "";
            if (row.size < 1000000) {
                res = (row.size / 1024).toFixed(0) + "KB";
            } else {
                res = (row.size / 1024 / 1024).toFixed(2) + "MB";
            }
            return res;
        },
         handleNodeClick(data) {
            console.log(data);
        },
        // 目录关键词过滤
        filterNode(value, data) {
            if (!value) return true;
            return data.name.indexOf(value) !== -1;
        },
    },
};  
</script>

<style lang="less" scoped>
@import url('../../assets/css/main.less');
::v-deep .el-tree-node {
    width: auto;
    margin-top: 12px;
    font-size: 14px;
    color: #555555;
    line-height: 25px;
    letter-spacing: 1px;//字符间距
}
.box {
    display: flex;
    flex-direction: row;
    padding: 10px;
    height: 15%;
    margin-bottom: 10px;
    border: 1px solid #cccccc;
    border-radius: 4px;
    background-color: #e5edf8; 
 .left-box {
        .upload-box {
            height: 120px;
        }
    }
    .right-box {
        flex: 1 0 0;
        flex-direction: row;
        margin: 40px 40px;
        font-size: 14px;
    }
}
.tree{
    border-radius: 4px;
    background-color: #e5edf8;
    margin: 20px 10px;
}

.box2 {
    // display: flex;
    flex-direction: row;
    padding: 10px;
    height: 630px;
    margin-top: 0px;
    border: 1px solid #cccccc;
    border-radius: 4px;
    background-color: #e5edf8; 
    overflow: auto;
}
.el-header{
    text-align: center;
    height:100%;
    padding:0;
}
.el-main{
    text-align: center;
    height:100%;
    padding:0;
}
.el-aside{
    background-color: #D3DCE6;
    color: #333;
    text-align: center;
    line-height: 200px;
    margin-bottom: 10px;
    border: 1px solid #cccccc;
    border-radius: 4px;
 }
 body > .el-container {
    margin-bottom: 40px;
  }
  
  .el-container:nth-child(5) .el-aside,
  .el-container:nth-child(6) .el-aside {
    line-height: 260px;
  }
  
  .el-container:nth-child(7) .el-aside {
    line-height: 320px;
  }
  
  
</style>
