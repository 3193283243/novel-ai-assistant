import { useState } from "react"
import { chat } from "../services/ai"
import { addHistory, generateId, loadDeaifyRules } from "../store/appStore"
import ReactMarkdown from "react-markdown"
import { Search, Loader2, Sparkles, AlertTriangle, Copy, Check, Sliders, Scan, Wand2 } from "lucide-react"

export default function DetectPage() {
  const [text, setText] = useState("")
  const [result, setResult] = useState("")
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [mode, setMode] = useState<"detect" | "deaify">("detect")

  const getCustomRules = () => {
    const rules = loadDeaifyRules().filter(r => r.enabled)
    return rules.length > 0 ? "\n\n用户自定义规则：\n" + rules.map(r => "- " + r.prompt).join("\n") : ""
  }

  const handleDetect = async () => {
    if (!text.trim()) return
    setLoading(true); setResult("")
    try {
      const sysPrompt = mode === "detect"
        ? "你是一位专业AI写作分析师。请分析给定文本的AI生成特征。\n\n格式：\n1. AI率评估：0-100%\n2. AI痕迹识别\n3. 具体问题段落\n4. 改进建议\n\n高AI率：句式套路化/模板化描写/过度使用模糊词\n低AI率：语言自然句式多变"
        : `你是一位资深文学编辑，专长去AI味。请重写文本使其像真实人类写的。\n\n核心原则：\n1. 去掉机械衔接\n2. 去掉模糊限定词\n3. 去掉情绪标签\n4. 增加具体感官\n5. 自然对话\n6. 打破对称句式\n7. 减少AI意象${getCustomRules()}\n\n先分析AI特征，再改写。`

      const text2 = await chat([{ role: "user", content: mode === "detect" ? "分析以下小说的AI率：\n\n" + text : "去AI味改写：\n\n" + text }], (s) => setResult(s), sysPrompt)
      addHistory({ id: generateId(), type: mode === "detect" ? "AI率检测" : "去AI味", title: mode === "detect" ? "AI率检测" : "去AI味处理", content: text, createdAt: Date.now() })
    } catch (e: any) { setResult("错误：" + e.message) }
    setLoading(false)
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in scroll-section">
      <div className="flex items-center gap-3 mb-2">
        <Scan className="w-5 h-5" style={{ color: "#f87171" }} />
        <h1 className="text-xl font-bold">AI 率检测 & 去 AI 味</h1>
      </div>
      <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>分析 AI 痕迹，或一键去 AI 味（自动应用自定义规则）</p>

      {/* Mode Tabs */}
      <div className="glass rounded-2xl p-1.5 mb-5 inline-flex">
        {[
          { id: "detect" as const, label: "AI 率检测", icon: Search },
          { id: "deaify" as const, label: "去 AI 味", icon: Wand2 },
        ].map(t => {
          const Icon = t.icon
          return (
            <button key={t.id} onClick={() => { setMode(t.id); setResult("") }}
              className={"flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 " +
                (mode === t.id ? "text-white" : "text-[var(--text-secondary)] hover:text-white")}
              style={{ background: mode === t.id ? "linear-gradient(135deg, var(--accent), var(--accent-dark))" : "transparent" }}>
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          )
        })}
        <a href="#/deaify-rules" className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs transition-colors"
          style={{ color: "var(--text-muted)" }}>
          <Sliders className="w-3.5 h-3.5" /> 自定义规则
        </a>
      </div>

      {/* Input */}
      <div className="glass rounded-2xl p-5 mb-5">
        <textarea value={text} onChange={e => setText(e.target.value)}
          placeholder={mode === "detect" ? "粘贴你的小说内容，检测 AI 率..." : "粘贴需要去 AI 味的文本..."}
          className="w-full p-4 rounded-xl text-sm leading-relaxed resize-none focus:outline-none"
          style={{ background: "rgba(255,255,255,0.03)", color: "var(--text-primary)", border: "1px solid var(--border-subtle)" }}
          rows={8} />
        <button onClick={handleDetect} disabled={loading || !text.trim()}
          className="mt-4 px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 btn-primary">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === "detect" ? <Sparkles className="w-4 h-4" /> : <Wand2 className="w-4 h-4" />}
          {loading ? "处理中..." : mode === "detect" ? "开始检测" : "开始去 AI 味"}
        </button>
      </div>

      {/* Result */}
      {result && (
        <div className="glass rounded-2xl p-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">{mode === "detect" ? "检测结果" : "去 AI 味结果"}</h3>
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

