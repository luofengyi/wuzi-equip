import Vue from 'vue'
import App from './App.vue'
import router from './router'
import './plugins/element.js'
import store from './store'
Vue.config.productionTip = false
Vue.config.devtools = true;

// 因为所需存储的全局数据不多，所以暂时不用Vuex，用全局变量代替

new Vue({
    router,
    store,
    render: h => h(App)
}).$mount('#app')