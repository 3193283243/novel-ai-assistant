import { useState, useEffect } from "react"
import { chatOnce } from "../services/ai"
import { addHistory, generateId } from "../store/appStore"
import ReactMarkdown from "react-markdown"
import { TrendingUp, Loader2, Sparkles, RefreshCw, ExternalLink, Globe } from "lucide-react"

const PLATFORMS = [
  { id: "qidian", name: "起点中文网", url: "https://www.qidian.com/rank/hotsales/" },
  { id: "fanqie", name: "番茄小说", url: "https://fanqienovel.com/rank" },
  { id: "zhulang", name: "纵横中文网", url: "https://www.zongheng.com/rank/" },
  { id: "shuqi", name: "书旗小说", url: "https://www.shuqi.com/rank" },
  { id: "qq", name: "QQ阅读", url: "https://books.qq.com/" },
]

export default function HotTrendsPage() {
  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<string>>(new Set(["qidian", "fanqie"]))
  const [result, setResult] = useState("")
  const [loading, setLoading] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<number | null>(null)

  // Since we can"t actually scrape (CORS limitations in browser),
  // we use AI to simulate trend analysis based on its training data knowledge
  const analyze = async () => {
    setLoading(true)
    setResult("")
    try {
      const platformNames = PLATFORMS
        .filter(p => selectedPlatforms.has(p.id))
        .map(p => p.name)
        .join("、")

      const text = await chatOnce(
        `请根据你对当前网络小说市场的了解，为以下平台分析当前的热门趋势：${platformNames}\n\n请包括：\n1. 每个平台当前最火的3-5个题材类别\n2. 近期爆款作品的特点分析（节奏、人设、爽点等）\n3. 当前市场最受欢迎的写作套路和元素\n4. 未来1-3个月的创作趋势预测\n5. 给新作者的创作建议\n\n请直接基于你的知识回答，不要提"无法联网"之类的话。给出具体、有参考价值的分析。`,
        "你是一位深耕网文行业多年的资深编辑和市场分析师。你的分析要具体、有数据感、有实操价值。用中文回答。"
      )
      setResult(text)
      setLastUpdated(Date.now())
      addHistory({
        id: generateId(), type: "题材推荐",
        title: "平台热门趋势分析",
        content: text, createdAt: Date.now(),
      })
    } catch (e: any) {
      setResult("分析失败：" + e.message)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (selectedPlatforms.size > 0) analyze()
  }, [])

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">热门趋势</h1>
      <p className="text-gray-400 mb-6">分析主流网文平台的热门趋势，把握创作方向</p>

      <div className="rounded-2xl p-5 mb-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <h3 className="font-semibold mb-3 flex items-center gap-2"><Globe className="w-4 h-4" /> 选择分析平台</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {PLATFORMS.map(p => (
            <button key={p.id}
              onClick={() => {
                const next = new Set(selectedPlatforms)
                if (next.has(p.id)) next.delete(p.id)
                else next.add(p.id)
                setSelectedPlatforms(next)
              }}
              className={"px-4 py-2 rounded-xl text-sm transition-all flex items-center gap-2 " +
                (selectedPlatforms.has(p.id) ? "text-white" : "text-gray-400 hover:text-white")}
              style={{ background: selectedPlatforms.has(p.id) ? "var(--accent)" : "rgba(255,255,255,0.05)" }}>
              <ExternalLink className="w-3 h-3" /> {p.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button onClick={analyze} disabled={loading || selectedPlatforms.size === 0}
            className="px-5 py-2.5 rounded-xl text-sm text-white flex items-center gap-2 disabled:opacity-40"
            style={{ background: "var(--accent)" }}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <TrendingUp className="w-4 h-4" />}
            {loading ? "分析中..." : "开始分析趋势"}
          </button>
          {lastUpdated && (
            <span className="text-xs text-gray-500">
              上次更新：{new Date(lastUpdated).toLocaleString()}
            </span>
          )}
        </div>
      </div>

      {/* Direct links to platforms */}
      <div className="rounded-2xl p-5 mb-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <h3 className="text-sm font-medium mb-3">快捷访问平台排行榜</h3>
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map(p => (
            <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 text-gray-400 hover:text-white transition-all"
              style={{ background: "rgba(255,255,255,0.05)" }}>
              <ExternalLink className="w-3 h-3" /> {p.name}
            </a>
          ))}
        </div>
      </div>

      {result && (
        <div className="rounded-2xl p-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2"><TrendingUp className="w-4 h-4" /> 趋势分析报告</h3>
            <button onClick={analyze} disabled={loading}
              className="p-2 rounded-lg text-gray-400 hover:text-white">
              <RefreshCw className={"w-4 h-4 " + (loading ? "animate-spin" : "")} />
            </button>
          </div>
          <div className="prose-content text-sm leading-relaxed">
            <ReactMarkdown>{result}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  )
}
