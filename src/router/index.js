import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

import Layout from '@/layout'

export const WuziRoutes = {
    path: '/',
    redirect: '/wuzi/analysFile',
    component: Layout,
    meta: {
        title: '物资编码',
    },
    children: [{
        path: '/wuzi/analysFile',
        name: '/wuzi/analysFile',
        component: () =>
            import('../views/wuzi/analysFile.vue'),
        meta: {
            keepAlive: true,
            title: '文档解析',
        }
    }, {
        path: '/wuzi/fileQuery',
        name: '/wuzi/fileQuery',
        component: () =>
            import('../views/wuzi/fileQuery.vue'),
        meta: {
            keepAlive: true,
            title: '文件查询',
        }
    },
    {
        path: '/wuzi/totalQuery',
        name: '/wuzi/totalQuery',
        component: () =>
            import('../views/wuzi/totalQuery.vue'),
        meta: {
            keepAlive: true,
            title: '查看总表',
        }
    }, {
        path: '/wuzi/logManage',
        name: '/wuzi/logManage',
        component: () =>
            import('../views/wuzi/logManage.vue'),
        meta: {
            keepAlive: false,
            title: '日志管理',
        }
    }, {
        path: '/wuzi/adminUpload',
        name: '/wuzi/adminUpload',
        component: () =>
            import('../views/admin/wuzi/adminUpload.vue'),
        meta: {
            keepAlive: true,
            title: '单独上传(管理员)',
            icon: 'el-icon-s-tools',
        }
    }, {
        path: '/wuzi/analysStep',
        name: '/wuzi/analysStep',
        component: () =>
            import('../views/admin/wuzi/analysStep.vue'),
        meta: {
            keepAlive: true,
            title: '逐步解析(管理员)',
            icon: 'el-icon-s-tools',
        }
    }, {
        path: '/wuzi/regConfig',
        name: '/wuzi/regConfig',
        component: () =>
            import('../views/admin/wuzi/regConfig.vue'),
        meta: {
            keepAlive: true,
            title: '正则规则配置(管理员)',
            icon: 'el-icon-s-tools',
        }
    },
        // {
        //     path: 'dhpQuery',
        //     name: 'dhpQuery',
        //     component: () =>
        //         import ('../views/dhpQuery.vue'),
        //     meta: {
        //         keepAlive: true,
        //         title: 'DHP信息查询',
        //     }
        // },
        // {
        //     path: 'updateManage',
        //     name: 'updateManage',
        //     component: () =>
        //         import ('../views/updateManage.vue'),
        //     meta: {
        //         keepAlive: false,
        //         title: '升版管理',
        //     }
        // }
    ],
};

export const MachineRoutes = {
    path: '/machine',
    redirect: '/machine/analysFile',
    component: Layout,
    meta: {
        title: '设备编码',
    },
    children: [{
        path: '/machine/analysFile',
        name: '/machine/analysFile',
        component: () =>
            import('../views/machine/analysFile.vue'),
        meta: {
            keepAlive: true,
            title: '文档解析',
        }
    }, {
        path: '/machine/classifyFile',
        name: '/machine/classifyFile',
        component: () =>
            import('../views/machine/classifyFile.vue'),
        meta: {
            keepAlive: true,
            title: '文档分类',
        }
    }, {
        path: '/machine/directoryFile',
        name: '/machine/directoryFile',
        component: () =>
            import('../views/machine/directoryFile.vue'),
        meta: {
            keepAlive: true,
            title: '文档目录',
        }
    }, {
        path: '/machine/fileQuery',
        name: '/machine/fileQuery',
        component: () =>
            import('../views/machine/fileQuery.vue'),
        meta: {
            keepAlive: true,
            title: '文件查询',
        }
    },
    {
        path: '/machine/totalQuery',
        name: '/machine/totalQuery',
        component: () =>
            import('../views/machine/totalQuery.vue'),
        meta: {
            keepAlive: true,
            title: '查看总表',
        }
    }, {
        path: '/machine/logManage',
        name: '/machine/logManage',
        component: () =>
            import('../views/machine/logManage.vue'),
        meta: {
            keepAlive: false,
            title: '日志管理',
        }
    }, {
        path: '/machine/adminUpload',
        name: '/machine/adminUpload',
        component: () =>
            import('../views/admin/machine/adminUpload.vue'),
        meta: {
            keepAlive: true,
            title: '单独上传(管理员)',
            icon: 'el-icon-s-tools',
        }
    }, {
        path: '/machine/analysStep',
        name: '/machine/analysStep',
        component: () =>
            import('../views/admin/machine/analysStep.vue'),
        meta: {
            keepAlive: true,
            title: '逐步解析(管理员)',
            icon: 'el-icon-s-tools',
        }
    }, {
        path: '/machine/regConfig',
        name: '/machine/regConfig',
        component: () =>
            import('../views/admin/machine/regConfig.vue'),
        meta: {
            keepAlive: true,
            title: '正则规则配置(管理员)',
            icon: 'el-icon-s-tools',
        }
    }, {
        path: '/machine/analysRule',
        name: '/machine/analysRule',
        component: () =>
            import('../views/admin/machine/analysRule.vue'),
        meta: {
            keepAlive: true,
            title: '正则规则解释(管理员)',
            icon: 'el-icon-s-tools',
        }
    }, {
        path: '/machine/classifyConfig',
        name: '/machine/classifyConfig',
        component: () =>
            import('../views/admin/machine/classifyConfig.vue'),
        meta: {
            keepAlive: true,
            title: '分类规则配置(管理员)',
            icon: 'el-icon-s-tools',
        }
    },{
        path: '/machine/thresholdConfig',
        name: '/machine/thresholdConfig',
        component: () =>
            import('../views/admin/machine/thresholdConfig.vue'),
        meta: {
            keepAlive: true,
            title: '阈值配置(管理员)',
            icon: 'el-icon-s-tools',
        }
    },
    ],
};

const routes = [{
    path: '/404',
    component: () =>
        import('../views/error/404.vue'),
    hidden: true
},
    WuziRoutes,
    MachineRoutes,
{
    path: '*',
    redirect: '/404',
    hidden: true
},
]

const router = new VueRouter({
    routes
})

export default router