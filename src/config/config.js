const protocol = window.location.protocol;
// const host = window.location.host;
// const host = '47.116.131.48';
// const host = '10.30.94.9:8080';//云桌面服务器ip
//const host = '106.14.16.235:8081';//测试服务器ip

// const host = 'localhost:8081';
// const host = '47.96.156.152:8081';测试服务器
//const host = '10.169.146.103:8081';  //云桌面服务器ip
const host = '119.91.200.89:8081';
// const baseUrl = protocol + '//' + host;
const baseUrl = '';

// 旧版文件上传
const uploadUrl = baseUrl + '/jsp/upload/upload.jsp';

// python的前端页面路径
const inquireUrl = 'http://10.30.94.48:8888';

export { baseUrl, uploadUrl, inquireUrl }