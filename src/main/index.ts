import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { getAllCollectedMethods, registerAllServiceMethods } from './decorator/ipc_main_handle'

/**
 * 自动导入service目录下的所有服务文件
 * 使用 Vite 的 glob 导入功能在构建时收集所有服务
 */
function autoImportServices() {
  try {
    console.log('🚀 开始自动导入所有服务文件...')
    
    // 使用 Vite 的 glob 导入功能自动导入所有服务文件
    // 这会在构建时扫描并导入匹配的文件
    const serviceModules = import.meta.glob('./service/*_service.ts', { eager: true })
    
    const serviceFiles = Object.keys(serviceModules)
    console.log(`📋 发现 ${serviceFiles.length} 个服务文件:`, serviceFiles)
    
    // 服务文件已经通过 glob 导入自动加载了
    serviceFiles.forEach(file => {
      console.log(`✅ 已导入服务: ${file}`)
    })
    
    console.log('✅ 所有服务文件自动导入完成')
  } catch (error) {
    console.error('❌ 自动导入服务失败:', error)
  }
}

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(async () => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // 🚀 自动导入所有服务文件
  autoImportServices()

  // 💡 注册所有服务方法到 ipcMain
  setTimeout(() => {
    console.log('🎯 开始注册所有服务方法...')
    registerAllServiceMethods()
    console.log('✅ 所有服务方法注册完成')
  }, 500)

  // 🔄 提供获取方法信息的接口给 preload
  ipcMain.handle('get-service-methods', () => {
    return getAllCollectedMethods()
  })

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
