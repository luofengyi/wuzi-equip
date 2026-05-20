import { request } from '@/utils/request'
import { inquireUrl } from "@/config/config"

// 上传文件分析
export function analysis(data) {
    return request({
        url: '/analysis/analysis',
        method: 'post',
        data: data,
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}

export function upload(data) {
    return request({
        url: '/upload/MultiPartupload',
        method: 'post',
        data: data,
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}

// 获取查询到的文件列表
export function getResAnalysis(fileCode) {
    return request({
        url: '/equip/query/getResAnalysis',
        method: 'post',
        data: fileCode,
        headers: {
            "Content-Type": "text/plain"
        }
    });
}

// 获取查询到的文件列表
export function getDhpInfo(fileCode) {
    return request({
        url: '/query/getResultbyDHP',
        method: 'post',
        data: fileCode,
        headers: {
            "Content-Type": "text/plain"
        }
    });
}

// 获取表一数据
export function getOneFileResult(fileIdList) {
    return request({
        url: '/equip/query/getOneFileResult',
        method: 'post',
        data: fileIdList,
        headers: {
            "Content-Type": "application/json"
        }
    });
}

// 获取表二数据
export function getOneFileAnalysis(fileIdList) {
    return request({
        url: '/equip/query/getOneFileAnalysis',
        method: 'post',
        data: fileIdList,
        headers: {
            "Content-Type": "application/json"
        }
    });
}

// 获取表一数据
export function createTable1(fileIdList) {
    return request({
        url: '/equip/query/createTable1',
        method: 'post',
        data: fileIdList,
        headers: {
            "Content-Type": "application/json"
        }
    });
}

// 获取表二数据
export function createTable2(fileIdList) {
    return request({
        url: '/equip/query/createTable2',
        method: 'post',
        data: fileIdList,
        headers: {
            "Content-Type": "application/json"
        }
    });
}

// 获取标注文件下载路径
export function getHighlightUrl(fileIdList) {
    return request({
        url: '/equip/query/getHighlightUrl',
        method: 'post',
        data: fileIdList,
        headers: {
            "Content-Type": "application/json"
        }
    });
}

// 获取总表数据
export function getTotalResult(page) {
    return request({
        url: '/equip/query/getTotalResult',
        method: 'post',
        data: page,
        headers: {
            "Content-Type": "application/json"
        }
    });
}
// 获取文件分类目录
export function getClassifyCatalogue() {
    return request({
        url: '/equip/classify/getCatalogue',
        method: 'get'
    });
}

// 查询相似度值配置
export function getThresholdConfig() {
    return request({
        url: '/equipRule/getConfig',
        method: 'get'
    });
}

// 修改相似度阈值
export function ThreUpdateConfig(params) {
    return request({
        url: '/equipRule/updateConfig',
        method: 'post',
        data: params,
        headers: {
            "Content-Type": "application/json"
        }
    });
}

//根据文件编码获取总表数据
export function getTotalByFileNum(fileNum) {
    return request({
        url: '/equip/query/getTotalByFileNum',
        method: 'post',
        data: fileNum,
        headers: {
            "Content-Type": "application/json"
        }
    });
}

//根据文件名获取总表数据
export function getTotalByFileName(fileName) {
    return request({
        url: '/equip/query/getTotalByFileName',
        method: 'post',
        data: fileName,
        headers: {
            "Content-Type": "application/json"
        }
    });
}

// 设备全码查询
export function inquire(data) {
    return request({
        url: inquireUrl + '/inquire',
        method: 'post',
        params: data,

    });
}

// 启动进度条测试模拟程序
export function excuteTestProcess(data) {
    return request({
        url: '/upload/testProcess',
        method: 'post',
        params: data,
    });
}

// 获取逐步解析的文档
export function reqAnalyseFiles(status) {
    return request({
        url: '/equip/query/getFileListByStatus?status=' + status,
        method: 'get',
        data: status
    });
}

// 启动预解析
export function excutePreProcess(data) {
    return request({
        url: '/equip/analys/pre',
        method: 'post',
        data: data,
        headers: {
            "Content-Type": "application/json"
        }
    });
}

// 获取上传
export function queryPreProcess() {
    return request({
        url: '/equip/analys/pre/process',
        method: 'get',
    });
}

// 启动解析
export function excuteAnaProcess(data) {
    return request({
        url: '/equip/analys/accurate',
        method: 'post',
        data: data,
        headers: {
            "Content-Type": "application/json"
        }
    });
}

// 获取解析进度
export function queryAnaProcess() {
    return request({
        url: '/equip/analys/accurate/process',
        method: 'get',
    });
}

// 获取解析结果
export function queryAnaResult(fileInfoId) {
    return request({
        url: '/equip/query/getResultCodeList?fileInfoId=' + fileInfoId,
        method: 'get',
    });
}

// 启动标记
export function excuteHighlightProcess(data) {
    return request({
        url: '/equip/highlight/multi',
        method: 'post',
        data: data,
    });
}

// 获取标记进度
export function queryHighlightProcess() {
    return request({
        url: '/equip/highlight/process',
        method: 'get',
    });
}


// 获取上传
export function queryUploadProcess() {
    return request({
        url: '/upload/uploadProcess',
        method: 'get',
    });
}

// 管理员录入 上传文件
export function adminEntryFiles(data) {
    return request({
        url: inquireUrl + '/adminupload',
        method: 'post',
        data: data,
        timeout: 0, // 6小时超时
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}

// 流程图录入 上传文件
export function flowChartEntryFiles(data) {
    return request({
        url: inquireUrl + '/upload',
        method: 'post',
        data: data,
        timeout: 0, // 6小时超时
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}

// 初始化规则系统
export function initSystem() {
    return request({
        url: '/equipRule/init',
        method: 'post',
    });
}

// 重启规则系统并生效
export function restartSystem() {
    return request({
        url: '/equipRule/restart',
        method: 'post',
    });
}


// 筛选查询已有规则（不传参即为查所有）
export function getRules(params) {
    return request({
        url: '/equipRule/query',
        method: 'post',
        data: params,
        headers: {
            "Content-Type": "application/json"
        }
    });
}
// 筛选查询已有分类规则（不传参即为查所有）
export function getClassifyRules() {
    return request({
        url: '/equip/classify/getClassifyRule',
        method: 'get',
    });
}
//正则规则举例
export function getRuleExp(params) {
    return request({
        url: '/equipRule/generateExp',
        method: 'post',
        data: params,
        headers: {
            "Content-Type": "application/json"
        }
    });
}
//根据表达式解释正则
export function giveRuleAys(params) {
    return request({
        url: '/equipRule/generateInter',
        method: 'post',
        data: params,
        headers: {
            "Content-Type": "application/json"
        }
    });
}
// 添加新规则
export function addRule(ruleParams) {
    return request({
        url: '/equipRule/addOneRule',
        method: 'post',
        data: ruleParams,
        headers: {
            "Content-Type": "application/json"
        }
    });
}
// 添加新分类规则
export function addClassifyRule(ruleParams) {
    return request({
        url: '/equip/classify/addClassifyRule',
        method: 'post',
        data: ruleParams,
        headers: {
            "Content-Type": "application/json"
        }
    });
}
// 更新正则规则
export function regularConfig(ruleParams) {
    return request({
        url: '/equipRule/updateOneRule',
        method: 'post',
        data: ruleParams,
        headers: {
            "Content-Type": "application/json"
        }
    });
}

// 删除规则
export function deleteConfig(ruleParams) {
    return request({
        url: '/equipRule/delete',
        method: 'post',
        data: ruleParams,
        headers: {
            "Content-Type": "application/json"
        }
    });
}

export function deleteClassifyRule(ruleParams) {
    return request({
        url: '/equip/classify/deleteClassifyRule',
        method: 'post',
        data: ruleParams,
        headers: {
            "Content-Type": "application/json"
        }
    });
}
// 获取日志数据
export function getLogInfo(page) {
    return request({
        url: '/equip/query/getLogInfo',
        method: 'post',
        data: page,
        headers: {
            "Content-Type": "application/json"
        }
    });
}


export function exportDhpExcel(Params) {
    return request({
        url: '/query/exportDhpExcel',
        method: 'post',
        data: Params,
        responseType: 'blob',
        headers: {
            "Content-Type": "application/json"
        }
    });
}

// 获取升版数据
export function getAddInfo(page) {
    return request({
        url: '/query/getAddinfo',
        method: 'post',
        data: page,
        headers: {
            "Content-Type": "application/json"
        }
    });
}