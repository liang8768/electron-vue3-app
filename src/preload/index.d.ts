import { ElectronAPI } from '@electron-toolkit/preload'

// 用户信息接口
interface UserInfo {
  id: number
  username: string
  name: string
  avatar?: string
  role: string
  loginTime: string
}

// 登录结果接口
interface LoginResult {
  success: boolean
  message?: string
  token?: string
  userInfo?: UserInfo
}

// 通用响应接口
interface BaseResponse {
  success: boolean
  message?: string
}

// testService 接口
interface TestServiceInterface {
  hello(param0: any): Promise<{ success: boolean; message?: string }>
  getTime(): Promise<{ success: boolean; message?: string }>
}

// userService 接口
interface UserServiceInterface {
  login(username: string, password: string): Promise<LoginResult>
  logout(): Promise<{ success: boolean; message?: string }>
  checkAuth(token: string): Promise<{ success: boolean; message?: string; userInfo?: UserInfo }>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: unknown
    testService: TestServiceInterface
    userService: UserServiceInterface
  }
}
