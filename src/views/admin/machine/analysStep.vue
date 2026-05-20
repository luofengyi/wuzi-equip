<template>
  <div class="analys-step-page">
    <el-dialog title="请输入使用密码" v-model="passwordVisible" width="30%" center>
      <el-input
        v-model="password"
        placeholder="请输入使用密码"
        show-password
        autofocus
      />
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="confirmPassword">确 定</el-button>
        </span>
      </template>
    </el-dialog>

    <div class="step-nav">
      <el-button :type="step === 0 ? 'primary' : 'default'" @click="goStep(0)">预解析</el-button>
      <el-button :type="step === 1 ? 'primary' : 'default'" @click="goStep(1)">解析</el-button>
      <el-button :type="step === 2 ? 'primary' : 'default'" @click="goStep(2)">文件标记</el-button>
    </div>

    <preAnalyse v-if="step === 0" ref="preRef" />
    <Analysing v-else-if="step === 1" ref="analyseRef" />
    <Marked v-else-if="step === 2" ref="markRef" />
  </div>
</template>

<script>
import preAnalyse from './analysPages/preAnalyse.vue'
import Analysing from './analysPages/Analysing.vue'
import Marked from './analysPages/Marked.vue'

export default {
  name: 'MachineAnalysStep',
  components: { preAnalyse, Analysing, Marked },
  data() {
    return {
      step: 0,
      passwordVisible: true,
      password: 'WUZI@nuclear2022',
      uploadDisable: false,
    }
  },
  watch: {
    $route(newVal) {
      if (newVal.fullPath === '/machine/analysStep') {
        this.refreshStep(this.step)
      }
    },
  },
  mounted() {
    this.$nextTick(() => this.refreshStep(0))
  },
  methods: {
    goStep(index) {
      this.step = index
      this.$nextTick(() => this.refreshStep(index))
    },
    confirmPassword() {
      if (this.password === 'WUZI@nuclear2022') {
        this.passwordVisible = false
        this.uploadDisable = false
        this.$message.success('授权成功请使用！')
      } else {
        this.$message.error('密码错误请重试！')
      }
    },
    refreshStep(index) {
      const refMap = ['preRef', 'analyseRef', 'markRef']
      const ref = this.$refs[refMap[index]]
      const comp = Array.isArray(ref) ? ref[0] : ref
      comp?.handlePreAnalys?.()
    },
  },
}
</script>

<style lang="less" scoped>
.analys-step-page {
  min-height: 400px;
}

.step-nav {
  margin-bottom: 16px;
  display: flex;
  gap: 12px;
}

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
