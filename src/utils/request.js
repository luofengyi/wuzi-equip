import axios from 'axios'
// import { Message } from 'element-ui';
const baseUrl = process.env.VUE_APP_BASE_API

const codeMessage = {
    201: "新建或修改数据成功",
    // 202: "一个请求已经进入后台排队",
    204: "删除数据错误",
    400: "发出的请求有错误，服务器没有及逆行新建或修改数据的操作",
    401: "用户没有权限（令牌、用户名、密码错误）",
    403: "用户得到授权，但访问禁止",
    404: "发出的请求针对的是不存在的记录，服务器没有进行操作",
    406: "请求格式不可得",
    410: "请求的资源呗永久删除，且不会再得到",
    422: "当创建一个对象时，发出一个验证错误",
    500: "服务器发生错误",
    502: "网关错误",
    // 503: "服务不可用，服务器过载或维护",
    504: "网关超时",
};

// 异常信息处理提醒
// const handleError = (status) => {
//     Message({
//         message: codeMessage[status] || "Error",
//         type: "error"
//     });
// };

// 封装网络请求，使用了 axios
export function request(config) {
    const instance = new axios.create({
        baseURL: baseUrl,
        timeout: 60000,
    });

    // 请求拦截器
    instance.interceptors.request.use(config => {
        // console.log("request headers", config.headers);
        //拦截后需要将拦截下来的请求数据返回发送
        config = {
            ...config,
            // 留作请求头整合用
        };
        return config;
    }, err => {
        return Promise.reject(err);
    })

    // 响应拦截器
    instance.interceptors.response.use(res => {
        // 拦截后需要将拦截下来处理成的结果返回
        return res.data
    }, err => {
        // 处理报错信息
        // console.log(err)
        return Promise.reject(err);
    })

    return instance(config)
};