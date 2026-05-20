import { createApp, configureCompat } from '@vue/compat'
import { createPinia } from 'pinia'
import ElementPlus, { ElMessage, ElNotification } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

import App from './App.vue'
import router from './router'
import './assets/css/common.less'
import './assets/css/upload-dragger.less'

configureCompat({
  MODE: 2,
  GLOBAL_MOUNT: false,
})

const app = createApp(App)
const pinia = createPinia()

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(pinia)
app.use(router)
app.use(ElementPlus, { locale: zhCn })
app.config.globalProperties.$message = ElMessage
app.config.globalProperties.$notify = ElNotification
app.mount('#app')
