import { app, shell, BrowserWindow } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'

import { DatabaseEngine } from './core/DatabaseEngine'
import { registerAuthIpc } from './modules/auth/auth.ipc'
import { PrismaAuthRepository } from './modules/auth/auth.repository'
import { SessionStore } from './modules/auth/auth.session-store'
import { AuthService } from './modules/auth/auth.service'
import { registerPermissionIpc } from './modules/permission/permission.ipc'
import { PrismaPermissionRepository } from './modules/permission/permission.repository'
import { PermissionService } from './modules/permission/permission.service'
import { registerRoleIpc } from './modules/role/role.ipc'
import { PrismaRoleRepository } from './modules/role/role.repository'
import { RoleService } from './modules/role/role.service'
import { registerUserIpc } from './modules/user/user.ipc'
import { PrismaUserRepository } from './modules/user/user.repository'
import { UserService } from './modules/user/user.service'
import { registerCategoryIpc } from './modules/category/category.ipc'
import { PrismaCategoryRepository } from './modules/category/category.repository'
import { CategoryService } from './modules/category/category.service'
import { registerProductIpc } from './modules/product/product.ipc'
import { PrismaProductRepository } from './modules/product/product.repository'
import { ProductService } from './modules/product/product.service'
import { registerSettingsIpc } from './modules/settings/settings.ipc'
import { PrismaSettingsRepository } from './modules/settings/settings.repository'
import { SettingsService } from './modules/settings/settings.service'
import { runSeeders } from './seed'

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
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

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

async function bootstrapBackend(): Promise<void> {
  await DatabaseEngine.getInstance().initialize()
  await runSeeders()

  const authService = new AuthService(new PrismaAuthRepository(), new SessionStore())
  registerAuthIpc(authService)

  const userService = new UserService(new PrismaUserRepository())
  registerUserIpc(userService)

  const categoryService = new CategoryService(new PrismaCategoryRepository())
  registerCategoryIpc(categoryService)

  const productService = new ProductService(new PrismaProductRepository())
  registerProductIpc(productService)

  const permissionRepository = new PrismaPermissionRepository()
  const roleService = new RoleService(new PrismaRoleRepository(), permissionRepository)
  const permissionService = new PermissionService(permissionRepository)
  registerRoleIpc(roleService)
  registerPermissionIpc(permissionService)

  const settingsService = new SettingsService(new PrismaSettingsRepository())
  registerSettingsIpc(settingsService)
}

app.whenReady().then(async () => {
  electronApp.setAppUserModelId('com.electron')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  await bootstrapBackend()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', async () => {
  await DatabaseEngine.getInstance().disconnect()
})
