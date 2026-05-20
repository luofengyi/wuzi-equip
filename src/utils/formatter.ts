//时间戳转标准时间
export const formatTime = (date1, type) => {
    let date = new Date(date1);
    let year = date.getFullYear()
    let month = date.getMonth() + 1
    let day = date.getDate()

    let hour = date.getHours()
    let minute = date.getMinutes()
    let second = date.getSeconds()

    if (type == 'yyyy-mm-dd') {
        return [year, month, day].map(formatNumber).join('-')
    } else {
        return [year, month, day].map(formatNumber).join('-') + ' ' + [hour, minute, second].map(formatNumber).join(':')
    }
};

function formatNumber(n) {
    n = n.toString()
    return n[1] ? n : '0' + n
};

// 分割文件名
export const splitFileName = (text) => {
    let pattern = /\.{1}[a-z]{1,}$/;
    if (pattern.exec(text) !== null) {
        return (text.slice(0, pattern.exec(text).index));
    } else {
        return text;
    }
};

//获取url后面的参数
export const GetQueryString = (name) => {
    let reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)");
    let r = window.location.search.substr(1).match(reg);
    if (r != null) {
        return decodeURI(r[2]);
    }
    return null;
};

// 文件大小转换
export const fileSize = (size) => {
    let res = "";
    if (size < 1000000) {
        res = (size / 1024).toFixed(0) + "KB";
    } else {
        res = (size / 1024 / 1024).toFixed(2) + "MB";
    }
    return res;
};

export const cellStyle = ({ row, column, rowIndex, columnIndex }) => {
    if (rowIndex % 2 === 0) {
        return "background-color:#d7dae1;color:#333333";
    }
    if (rowIndex % 2 === 1) {
        return "background-color:#e3e3e3;;color:#333333";
    }
};
export const headerStyle = ({ row, column, rowIndex, columnIndex }) => {
    return "background-color:#c7d2e3;;color:#333333";
};