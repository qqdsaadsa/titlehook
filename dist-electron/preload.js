"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    getApiKey: () => electron_1.ipcRenderer.invoke('get-api-key'),
    setApiKey: (key) => electron_1.ipcRenderer.invoke('set-api-key', key),
});
