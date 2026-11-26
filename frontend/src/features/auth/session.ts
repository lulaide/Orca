import { clearToken } from "../../api/client";

// 导出登出函数供 IconRail 用
export function logout() {
  clearToken();
  window.location.reload();
}
