import { useState } from "react"
import { chat } from "../services/ai"
import { saveProject, getProject, generateId, addHistory } from "../store/appStore"
import ReactMarkdown from "react-markdown"
import { FileEdit, Loader2, Sparkles, ChevronDown, ChevronRight } from "lucide-react"
import type { NovelProject, Chapter } from "../types"

export default function ContinuePage() {
  const [projectId, setProjectId] = useState("")
  const [projects, setProjects] = useState<NovelProject[]>([])
  const [context, setContext] = useState("")
  const [direction, setDirection] = useState("")
  const [result, setResult] = useState("")
  const [loading, setLoading] = useState(false)
  const [selectedProject, setSelectedProject] = useState<NovelProject | null>(null)

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">智能续写</h1>
      <p className="text-gray-400 mb-6">导入已有内容AI续写下一章或下一段</p>
      <div className="rounded-2xl p-6 mb-4" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <h3 className="font-semibold mb-4 flex items-center gap-2"><FileEdit className="w-5 h-5" />输入续写上下文</h3>
        <textarea value={context} onChange={(e) => setContext(e.target.value)}
          placeholder="粘贴你已有的小说内容、上一章结尾、或者故事设定..."
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors mb-4" rows={8} />
        <h3 className="font-semibold mb-2">续写方向（可选）</h3>
        <textarea value={direction} onChange={(e) => setDirection(e.target.value)}
          placeholder="例如：主角发现了一个惊天秘密 / 男女主角第一次相遇 / 展开一场激烈战斗..."
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors mb-4" rows={2} />
        <button onClick={async () => {
          if (!context) return
          setLoading(true)
          setResult("")
          try {
            const sysPrompt = "你是一位资深网文作者。请根据用户提供的上下文续写小说内容，保持风格一致、节奏流畅、爽点在线。续写约1000-1500字。"
            const prompt = "以下是我的小说内容：\n\n" + context + "\n\n续写方向：" + (direction || "自然地继续写下去") + "\n\n请直接给出续写内容。"
            const text = await chat([{ role: "user", content: prompt }], (s) => setResult(s), sysPrompt)
            addHistory({ id: generateId(), type: "续写", title: "智能续写", content: text, createdAt: Date.now() })
          } catch (e: any) {
            setResult("错误：" + e.message)
          }
          setLoading(false)
        }} disabled={loading || !context}
          className="px-6 py-3 rounded-xl font-medium text-white flex items-center gap-2 disabled:opacity-40"
          style={{ background: "var(--accent)" }}>
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {loading ? "AI续写中..." : "开始续写"}
        </button>
      </div>
      {result && (
        <div className="rounded-2xl p-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          <h3 className="font-semibold mb-4">续写结果</h3>
          <div className="prose-content text-sm leading-relaxed">
            <ReactMarkdown>{result}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  )
}
