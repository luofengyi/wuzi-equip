export const download = (res, filename) => {
    const blob = new Blob([res]);
    // 创建a标签
    const a = document.createElement('a');
    const URL = window.URL || window.webkitURL;
    const href = URL.createObjectURL(blob);
    a.href = href;
    // 下载文件名
    a.download = `${filename}`;

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(href);
}