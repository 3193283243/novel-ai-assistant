import { useState } from "react"
import { chatOnce } from "../services/ai"
import { addHistory, generateId } from "../store/appStore"
import { Sparkles, RefreshCw, Copy, Check, Loader2, ArrowRight, Lightbulb } from "lucide-react"
import ReactMarkdown from "react-markdown"

const TOPICS = [
  { label: "玄幻", icon: "🐉" }, { label: "仙侠", icon: "⚔️" }, { label: "都市", icon: "🏙️" },
  { label: "言情", icon: "💕" }, { label: "穿越", icon: "🔄" }, { label: "重生", icon: "♻️" },
  { label: "科幻", icon: "🚀" }, { label: "悬疑", icon: "🔍" }, { label: "恐怖", icon: "👻" },
  { label: "历史", icon: "📜" }, { label: "游戏", icon: "🎮" }, { label: "轻小说", icon: "📖" },
]

export default function IdeasPage() {
  const [selectedTopic, setSelectedTopic] = useState("")
  const [result, setResult] = useState("")
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const generate = async () => {
    if (!selectedTopic) return
    setLoading(true); setResult("")
    try {
      const text = await chatOnce(
        `我是网文作者，请推荐当前${selectedTopic}类最热门的5个创作方向和题材。\n\n每个题材要求：\n1. 题材名称\n2. 核心卖点和爽点\n3. 目标读者群\n4. 成功案例\n5. 创作建议\n\n要具体，不要空泛套话。`,
        "你是资深网文编辑，深谙市场趋势，分析要具体有数据感。"
      )
      setResult(text)
      addHistory({ id: generateId(), type: "题材推荐", title: `${selectedTopic}类题材推荐`, content: text, createdAt: Date.now() })
    } catch (e: any) { setResult("错误：" + e.message) }
    setLoading(false)
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-2">
        <Lightbulb className="w-5 h-5" style={{ color: "#fbbf24" }} />
        <h1 className="text-xl font-bold">热门题材推荐</h1>
      </div>
      <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>选择类别，AI 为你分析当前热门创作方向</p>

      <div className="glass rounded-2xl p-5 mb-5">
        <div className="flex flex-wrap gap-2">
          {TOPICS.map(t => (
            <button key={t.label} onClick={() => setSelectedTopic(t.label)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200"
              style={{
                background: selectedTopic === t.label ? "linear-gradient(135deg, var(--accent), var(--accent-dark))" : "rgba(255,255,255,0.04)",
                color: selectedTopic === t.label ? "white" : "var(--text-secondary)",
                border: "1px solid" + (selectedTopic === t.label ? "transparent" : "var(--border-subtle)"),
              }}>
              <span>{t.icon}</span> {t.label}
            </button>
          ))}
        </div>

        <button onClick={generate} disabled={!selectedTopic || loading}
          className="mt-4 px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 btn-primary">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {loading ? "分析中..." : selectedTopic ? `分析 ${selectedTopic} 类题材` : "请先选择题材类别"}
        </button>
      </div>

      {result && (
        <div className="glass rounded-2xl p-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">分析结果</h3>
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
