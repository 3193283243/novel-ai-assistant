import { useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import {
  Home, Lightbulb, TrendingUp, PenLine, FileEdit, Search,
  BookOpen, Wrench, Sliders, LogOut, ChevronLeft, Menu, Sparkles
} from "lucide-react"
import { clearApiConfig } from "./store/appStore"

const navItems = [
  { path: "/", icon: Home, label: "首页" },
  { path: "/ideas", icon: Lightbulb, label: "热门题材" },
  { path: "/hot-trends", icon: TrendingUp, label: "趋势分析" },
  { path: "/create", icon: PenLine, label: "从零创作" },
  { path: "/continue", icon: FileEdit, label: "智能续写" },
  { path: "/detect", icon: Search, label: "AI 检测" },
  { path: "/projects", icon: BookOpen, label: "我的项目" },
  { path: "/tools", icon: Wrench, label: "工具箱" },
  { path: "/deaify-rules", icon: Sliders, label: "去AI味规则" },
]

export default function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  const currentPage = navItems.find(n => n.path === location.pathname)

  return (
    <div className="flex h-full" style={{ background: "var(--bg-deep)" }}>
      {/* Background glow */}
      <div className="bg-glow" />

      {/* Sidebar */}
      <aside className="relative z-10 flex flex-col transition-all duration-300 shrink-0 border-r"
        style={{
          width: collapsed ? 60 : 200,
          background: "rgba(10,10,20,0.7)",
          backdropFilter: "blur(24px)",
          borderColor: "var(--border-subtle)",
        }}>
        {/* Logo */}
        <div className="drag-region flex items-center h-14 px-3 border-b shrink-0" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <span className="text-lg shrink-0">✨</span>
            {!collapsed && <span className="font-bold text-sm truncate gradient-text">小说 AI 助手</span>}
          </div>
          <button onClick={() => setCollapsed(!collapsed)}
            className="no-drag p-1 rounded-lg transition-colors hover:bg-white/5 text-[var(--text-muted)] hover:text-white">
            {collapsed ? <Menu className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = location.pathname === item.path
            return (
              <button key={item.path} onClick={() => navigate(item.path)}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 no-drag"
                style={{
                  background: active ? "rgba(244,114,182,0.12)" : "transparent",
                  color: active ? "var(--accent-light)" : "var(--text-secondary)",
                }}>
                <Icon className="w-4.5 h-4.5 shrink-0" />
                {!collapsed && <span className="truncate font-medium">{item.label}</span>}
                {active && !collapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: "var(--accent)" }} />
                )}
              </button>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="p-2 border-t shrink-0" style={{ borderColor: "var(--border-subtle)" }}>
          <button onClick={() => { clearApiConfig(); window.location.hash = "#/settings"; window.location.reload() }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 text-[var(--text-muted)] hover:text-red-400 hover:bg-white/5 no-drag">
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">切换账号</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="drag-region h-14 flex items-center px-5 border-b shrink-0" style={{ borderColor: "var(--border-subtle)", background: "rgba(10,10,20,0.4)" }}>
          {currentPage ? (
            <div className="flex items-center gap-2.5">
              <currentPage.icon className="w-4 h-4" style={{ color: "var(--accent-light)" }} />
              <h2 className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>{currentPage.label}</h2>
            </div>
          ) : (
            <span className="text-sm text-[var(--text-muted)]">小说 AI 助手</span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 page-scroll p-5">
          {children}
        </div>
      </main>
    </div>
  )
}

