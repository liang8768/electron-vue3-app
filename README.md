## electron-vue3-app

一个使用 Electron + Vue3 + TypeScript + electron-vite 的桌面应用模板，内置：

- **主线程服务化（Service）与装饰器自动注册**：用 `@IpcMainHandle` 装饰器声明 IPC Handle，无需手写 `ipcMain.handle`。
- **自动类型生成**：根据主线程 Service 自动生成 `src/preload/index.d.ts`，在渲染进程拥有完备的类型提示。
- **自动 Preload 桥接**：预加载进程根据主线程提供的服务方法，自动将它们安全地暴露到 `window.<serviceName>`。
- **自动扫描导入 Service**：主线程使用 `import.meta.glob` 自动导入 `*_service.ts` 文件。

### 目录结构（关键部分）

- `src/main/service/`：主线程 Service（如 `test_service.ts`、`user_service.ts`）
- `src/main/decorator/ipc_main_handle.ts`：装饰器与注册、类型生成逻辑
- `src/preload/index.ts`：自动桥接，暴露 `window.<serviceName>`
- `src/preload/index.d.ts`：自动生成的类型声明（无需手动维护）
- `src/main/index.ts`：自动导入 Service，并注册 IPC 处理器

---

## 快速开始

### 安装依赖

```bash
pnpm install
```

### 开发运行

```bash
pnpm dev
```

### 打包构建

```bash
# Windows
pnpm build:win

# macOS
pnpm build:mac

# Linux
pnpm build:linux
```

---

## UI 线程如何调用主线程 Service（完整链路）

整体调用链：

1) 在主线程创建 Service 并用装饰器声明 IPC 方法；
2) 主线程启动时自动导入所有 `*_service.ts` 并注册到 `ipcMain`；
3) 预加载进程向主线程索取所有已注册方法，自动把这些方法暴露到 `window.<serviceName>`；
4) 渲染进程直接调用 `window.<serviceName>.<method>(...)`，等价于 `ipcRenderer.invoke(...)`，并有类型提示。

### 1. 定义主线程 Service（使用装饰器）

在 `src/main/service/test_service.ts`：

```ts
import IpcMainHandle, { registerServiceInstance } from '../decorator/ipc_main_handle'
import BaseService from './base_service'

class TestService extends BaseService<TestService> {
  private constructor() { super() }

  @IpcMainHandle('testService-hello')
  async hello(name: string): Promise<{ success: boolean; message: string }> {
    return { success: true, message: `Hello, ${name}!` }
  }

  @IpcMainHandle('testService-getTime')
  async getTime(): Promise<{ success: boolean; time?: string; message?: string }> {
    return { success: true, time: new Date().toISOString() }
  }
}

// 创建并注册单例实例（关键）
const testServiceInstance = TestService.getInstance<TestService>()
registerServiceInstance('testService', testServiceInstance)
export default testServiceInstance
```

要点：

- `@IpcMainHandle('<serviceName>-<method>')` 约定 `serviceName` 将作为 `window.<serviceName>` 的暴露名。
- 文件名建议以 `*_service.ts` 结尾，便于主线程自动导入。
- 在文件末尾使用 `registerServiceInstance('testService', instance)` 完成实例注册。

### 2. 主线程自动导入与注册

在 `src/main/index.ts`：

```ts
// 通过 import.meta.glob 自动导入所有 *_service.ts 文件
const serviceModules = import.meta.glob('./service/*_service.ts', { eager: true })

// 稍后统一注册所有装饰过的方法到 ipcMain
registerAllServiceMethods()
```

这样所有带装饰器的方法会被自动绑定到 `ipcMain.handle(...)`，同时触发类型文件生成到 `src/preload/index.d.ts`。

### 3. 预加载进程自动桥接到 window

在 `src/preload/index.ts` 中：

```ts
// 从主进程拉取已注册的方法清单，然后为每个服务自动生成桥接
AutoPreloadGenerator.autoGenerate()
```

其内部逻辑（简述）：

- 通过 `ipcRenderer.invoke('get-service-methods')` 获取主线程收集的所有方法；
- 按 `className` 分组，使用 `contextBridge.exposeInMainWorld(className, exposedMethods)` 暴露到 `window.<className>`；
- 每个暴露的方法内部使用 `ipcRenderer.invoke('<serviceName>-<method>', ...args)` 与主线程通信。

### 4. 渲染进程直接调用（类型安全）

自动生成的类型会把服务声明到 `window`：

```ts
declare global {
  interface Window {
    testService: {
      hello(name: string): Promise<{ success: boolean; message: string }>
      getTime(): Promise<{ success: boolean; time?: string; message?: string }>
    }
  }
}
```

在任意 Vue 组件中直接调用：

```ts
const res = await window.testService.hello('World')
console.log(res.message)
```

---

## 装饰器 `@IpcMainHandle` 使用说明

- **签名**：`@IpcMainHandle('<serviceName>-<methodName>')`
- **命名约定**：
  - `<serviceName>`：最终暴露到 `window.<serviceName>` 的名称（如 `testService`）。
  - `<methodName>`：渲染进程调用的方法名（如 `hello`）。
- **参数/返回类型**：
  - 推荐为方法显式标注返回类型（如 `Promise<...>`），预生成类型会尽量从源码中推断。
  - 参数类型会通过签名与命名做基础推断，不确定时降级为 `any`。
- **错误处理**：方法内部抛出的异常会在主线程捕获并向渲染进程抛出，请在渲染端使用 `try/catch` 处理。

---

## 新增一个 Service 的标准步骤

1) 在 `src/main/service/` 下新增 `foo_service.ts`，并按如下结构编写：

```ts
import IpcMainHandle, { registerServiceInstance } from '../decorator/ipc_main_handle'
import BaseService from './base_service'

class FooService extends BaseService<FooService> {
  private constructor() { super() }

  @IpcMainHandle('fooService-doSomething')
  async doSomething(id: number): Promise<{ success: boolean }> {
    return { success: !!id }
  }
}

const foo = FooService.getInstance<FooService>()
registerServiceInstance('fooService', foo)
export default foo
```

2) 无需手动修改主线程或预加载代码，运行 `pnpm dev` 即可：

- 主线程会自动导入 `*_service.ts` 文件并注册装饰器方法；
- 预加载会自动桥接 `window.fooService.doSomething`；
- 类型文件 `src/preload/index.d.ts` 会包含 `FooServiceInterface` 的声明。

3) 在渲染进程直接调用：

```ts
await window.fooService.doSomething(123)
```

---

## 常见问题（FAQ）

- **`window.<service>` 为 `undefined`**：
  - 确认服务文件名以 `*_service.ts` 结尾；
  - 确认服务实例已通过 `registerServiceInstance('<service>', instance)` 注册；
  - 查看主进程日志是否打印了 “注册 IPC 处理器” 与 “自动生成类型定义文件”；
  - 确认 `BrowserWindow` 开启了 `preload` 且 `sandbox: false`；
  - 在渲染进程控制台查看是否执行了 `AutoPreloadGenerator.autoGenerate()` 且无报错。

- **类型提示不生效**：
  - 重新运行一次开发服务，或在 IDE 中重启 TS 语言服务；
  - 确认项目根路径下能看到更新后的 `src/preload/index.d.ts`。

---

## 项目脚本

- `pnpm dev`：开发调试（HMR）
- `pnpm build:win`：构建 Windows 安装包
- `pnpm build:mac`：构建 macOS 安装包
- `pnpm build:linux`：构建 Linux 安装包

---

## 推荐开发环境

- VSCode + ESLint + Prettier + Volar

---

## 许可证

MIT
