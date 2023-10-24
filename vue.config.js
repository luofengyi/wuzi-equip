const path = require('path')
const { config } = require('process')
const defaultSettings = require('./src/settings')

function resolve(dir) {
    return path.join(__dirname, dir)
}

const name = defaultSettings.title || 'nuclearpowerplant' // page title


const target = {
    'test': 'http://119.91.200.89:8081/',
    'local': 'http://localhost:8081/',
}

module.exports = {
    publicPath: process.env.NODE_ENV === 'production' ? './' : '/',
    // 输出文件目录
    outputDir: 'dist',
    // 是否生成map文件，map文件有利于定位错误，选false可减小打包体积
    productionSourceMap: false,
    devServer: {
        open: false,
        proxy: {
            '/': {
                target: target['test'],
                changeOrigin: true,
            },
        }
    },
    configureWebpack: {
        name: name,
        resolve: {
            alias: {
                '@': resolve('src')
            }
        },
    },
    chainWebpack: config => {
        //路径配置
        config.resolve.alias
            .set('assets', resolve('src/assets'))
            .set('styles', resolve('src/style'))
    },
}