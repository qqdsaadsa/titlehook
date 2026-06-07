"use strict";
const electron = require('electron');
const path = require('path');
const fs = require('fs');
// 检测是否在正确的 Electron 浏览器进程模式
// 如果 ELECTRON_RUN_AS_NODE=1，Electron 会以纯 Node.js 模式运行，无法使用 app/BrowserWindow
if (typeof electron === 'string') {
    console.error('错误：Electron 在 Node.js 模式下运行，无法启动窗口。');
    console.error('请确保运行前清除了 ELECTRON_RUN_AS_NODE 环境变量。');
    console.error('使用 npm start（通过 start-electron.js）可以自动处理此问题。');
    process.exit(1);
}
let mainWindow = null;
electron.app.whenReady().then(() => {
    const { ipcMain, BrowserWindow, Menu } = electron;
    const app = electron.app;
    // 去掉顶部英文菜单栏
    Menu.setApplicationMenu(null);
    let configPath = path.join(app.getPath('userData'), 'config.json');
    function readConfig() {
        try {
            if (fs.existsSync(configPath)) {
                return JSON.parse(fs.readFileSync(configPath, 'utf-8'));
            }
        }
        catch { /* ignore */ }
        return {};
    }
    function writeConfig(config) {
        fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
    }
    ipcMain.handle('get-api-key', () => {
        const config = readConfig();
        return config.apiKey || '';
    });
    ipcMain.handle('set-api-key', (_event, key) => {
        const config = readConfig();
        config.apiKey = key;
        writeConfig(config);
    });
    mainWindow = new BrowserWindow({
        width: 1000,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        icon: path.join(__dirname, '../icon.png'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadURL('http://localhost:5173');
    }
    else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
    mainWindow.on('closed', () => { mainWindow = null; });
});
electron.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin')
        electron.app.quit();
});
electron.app.on('activate', () => {
    if (mainWindow === null) {
        // recreate window
    }
});
