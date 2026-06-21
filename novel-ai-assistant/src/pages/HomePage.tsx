import { useNavigate } from "react-router-dom"
import {
  Lightbulb, TrendingUp, PenLine, FileEdit, Search,
  BookOpen, Wrench, Sliders, ArrowRight, Sparkles
} from "lucide-react"

const features = [
  { icon: Lightbulb, title: "热门题材", desc: "AI 分析市场趋势，推荐创作方向", path: "/ideas", color: "#fbbf24", gradient: "from-amber-400 to-orange-500" },
  { icon: TrendingUp, title: "热门趋势", desc: "起点/番茄等平台趋势分析", path: "/hot-trends", color: "#22d3ee", gradient: "from-cyan-400 to-sky-500" },
  { icon: PenLine, title: "从零创作", desc: "引导式生成，从题材到章节完整小说", path: "/create", color: "#60a5fa", gradient: "from-blue-400 to-indigo-500" },
  { icon: FileEdit, title: "智能续写", desc: "粘贴内容，AI 续写下一章", path: "/continue", color: "#a78bfa", gradient: "from-violet-400 to-purple-500" },
  { icon: Search, title: "AI 检测", desc: "检测 AI 率，一键去 AI 味", path: "/detect", color: "#f87171", gradient: "from-red-400 to-rose-500" },
  { icon: Sliders, title: "去AI味规则", desc: "自定义去 AI 味检查清单", path: "/deaify-rules", color: "#fb923c", gradient: "from-orange-400 to-red-500" },
  { icon: BookOpen, title: "我的项目", desc: "分卷管理，支持长篇连载", path: "/projects", color: "#34d399", gradient: "from-emerald-400 to-teal-500" },
  { icon: Wrench, title: "工具箱", desc: "润色、对话、文风、描写助手", path: "/tools", color: "#f472b6", gradient: "from-pink-400 to-rose-500" },
]

export default function HomePage() {
  const navigate = useNavigate()
  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-2xl">✨</span>
          <h1 className="text-2xl font-bold gradient-text">欢迎回来</h1>
        </div>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>选择一项功能开始你的创作之旅</p>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-stagger">
        {features.map((f) => {
          const Icon = f.icon
          return (
            <button key={f.title} onClick={() => navigate(f.path)}
              className="group relative overflow-hidden rounded-2xl p-5 text-left transition-all duration-300 hover:-translate-y-1"
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-card)",
              }}>
              {/* Hover glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                style={{ background: `radial-gradient(600px circle at 50% 0%, ${f.color}15, transparent 70%)` }} />
              {/* Icon */}
              <div className="relative w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-110"
                style={{ background: `${f.color}15` }}>
                <Icon className="w-5 h-5" style={{ color: f.color }} />
              </div>
              {/* Text */}
              <h3 className="relative text-sm font-semibold mb-1">{f.title}</h3>
              <p className="relative text-xs" style={{ color: "var(--text-muted)" }}>{f.desc}</p>
              {/* Arrow */}
              <div className="relative mt-3 flex items-center text-xs gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-1"
                style={{ color: f.color }}>
                开始使用 <ArrowRight className="w-3 h-3" />
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
