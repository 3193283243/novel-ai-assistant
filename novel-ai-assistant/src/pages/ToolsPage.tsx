import { useState } from "react"
import { chat } from "../services/ai"
import { addHistory, generateId } from "../store/appStore"
import ReactMarkdown from "react-markdown"
import { Wrench, Loader2, Sparkles, Copy, Check, FileEdit, MessageSquare, RefreshCw, Palette } from "lucide-react"

const TOOLS = [
  { id: "polish", icon: FileEdit, label: "文字润色", desc: "让表达更流畅自然", color: "#60a5fa" },
  { id: "dialogue", icon: MessageSquare, label: "对话优化", desc: "让对话更生动", color: "#a78bfa" },
  { id: "style", icon: RefreshCw, label: "文风转换", desc: "切换不同风格", color: "#34d399" },
  { id: "describe", icon: Palette, label: "描写助手", desc: "场景/外貌/动作描写", color: "#f472b6" },
]

const PROMPTS: Record<string, string> = {
  polish: "请润色以下小说段落，让表达更流畅自然、更有文学质感。保持原意不变：\n\n",
  dialogue: "请优化以下角色对话，使其更符合人物性格、更自然生动、减少书面感：\n\n",
  style: "请将以下文字改写为不同的文风（用户指定风格）。保持核心内容不变：\n\n",
  describe: "请根据以下需求，写一段生动的场景/外貌/动作/心理描写（200-400字）：\n\n",
}

export default function ToolsPage() {
  const [activeTool, setActiveTool] = useState("polish")
  const [input, setInput] = useState("")
  const [extra, setExtra] = useState("")
  const [result, setResult] = useState("")
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleRun = async () => {
    if (!input.trim()) return
    setLoading(true); setResult("")
    try {
      const text = await chat([{ role: "user", content: PROMPTS[activeTool] + input + (extra ? "\n\n额外要求：" + extra : "") }],
        (s) => setResult(s), "你是资深文学编辑和写作教练。建议要具体可操作。用中文回答。")
      addHistory({ id: generateId(), type: "去AI味", title: "工具箱:" + activeTool, content: text, createdAt: Date.now() })
    } catch (e: any) { setResult("错误：" + e.message) }
    setLoading(false)
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-2">
        <Wrench className="w-5 h-5" style={{ color: "#f472b6" }} />
        <h1 className="text-xl font-bold">写作工具箱</h1>
      </div>
      <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>辅助写作的各类小工具</p>

      {/* Tool tabs */}
      <div className="flex gap-2 mb-5 overflow-x-auto">
        {TOOLS.map(t => {
          const Icon = t.icon
          return (
            <button key={t.id} onClick={() => { setActiveTool(t.id); setResult("") }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 shrink-0"
              style={{
                background: activeTool === t.id ? `${t.color}15` : "rgba(255,255,255,0.03)",
                color: activeTool === t.id ? t.color : "var(--text-secondary)",
                border: "1px solid" + (activeTool === t.id ? `${t.color}30` : "var(--border-subtle)"),
              }}>
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          )
        })}
      </div>

      <div className="glass rounded-2xl p-5 mb-5">
        <textarea value={input} onChange={e => setInput(e.target.value)}
          placeholder={activeTool === "describe" ? "描述你想要描写的场景..." : "粘贴需要处理的文字..."}
          className="w-full p-4 rounded-xl text-sm leading-relaxed resize-none focus:outline-none mb-3"
          style={{ background: "rgba(255,255,255,0.03)", color: "var(--text-primary)", border: "1px solid var(--border-subtle)" }}
          rows={6} />
        <input value={extra} onChange={e => setExtra(e.target.value)}
          placeholder="额外要求（可选）：如'更幽默'、'模仿古龙风格'"
          className="w-full p-3 rounded-xl text-sm focus:outline-none mb-4"
          style={{ background: "rgba(255,255,255,0.03)", color: "var(--text-primary)", border: "1px solid var(--border-subtle)" }} />
        <button onClick={handleRun} disabled={loading || !input.trim()}
          className="px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 btn-primary">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {loading ? "处理中..." : "开始处理"}
        </button>
      </div>

      {result && (
        <div className="glass rounded-2xl p-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">处理结果</h3>
            <button onClick={() => { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
              className="p-2 rounded-lg transition-colors" style={{ color: "var(--text-muted)" }}>
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <div className="prose-content text-sm">
            <ReactMarkdown>{result}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  )
}
