import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App"

// Global error handler for uncaught errors
window.addEventListener("error", (e) => {
  const root = document.getElementById("root")
  if (root) {
    root.innerHTML = `<div style="padding:40px;color:#e94560;font-family:sans-serif;">
      <h2>加载出错</h2>
      <pre style="color:#aaa;margin-top:12px;font-size:13px;white-space:pre-wrap;">${e.error?.stack || e.message || "未知错误"}</pre>
      <button onclick="location.reload()" style="margin-top:16px;padding:8px 20px;background:#e94560;color:white;border:none;border-radius:8px;cursor:pointer;">重新加载</button>
    </div>`
  }
})

// Render app with try-catch
try {
  const root = document.getElementById("root")
  if (root) {
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>
    )
  }
} catch (err: any) {
  document.getElementById("root")!.innerHTML = `<div style="padding:40px;color:#e94560;">
    <h2>启动失败</h2>
    <pre style="color:#aaa;">${err?.stack || err?.message || err}</pre>
  </div>`
}
