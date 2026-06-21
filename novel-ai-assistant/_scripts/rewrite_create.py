import os

content = r'''import { useState } from "react"
import { chat, chatOnce } from "../services/ai"
import { saveProject, generateId, addHistory } from "../store/appStore"
import ReactMarkdown from "react-markdown"
import { Sparkles, Loader2, ArrowLeft, ArrowRight, Check, FileText, Users, Globe, BookOpen } from "lucide-react"
import ProgressModal from "../components/ProgressModal"
import type { NovelProject, Character, Chapter, ProgressStep } from "../types"

const GENRES = ["玄幻", "仙侠", "都市", "言情", "穿越", "重生", "科幻", "悬疑", "恐怖", "历史", "游戏", "轻小说"]

export default function CreatePage() {
  const [step, setStep] = useState(0)
  const [genre, setGenre] = useState("")
  const [keywords, setKeywords] = useState("")
  const [outline, setOutline] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [chapterCount, setChapterCount] = useState(10)
  const [progressSteps, setProgressSteps] = useState<ProgressStep[]>([])
  const [showProgress, setShowProgress] = useState(false)
  const [progressError, setProgressError] = useState<string | null>(null)

  const generateOutline = async () => {
    setLoading(true)
    setShowProgress(true)
    setProgressError(null)
    setProgressSteps([
      { label: "AI 分析中", status: "running", detail: "正在生成大纲..." },
    ])
    try {
      const text = await chatOnce(
        "请为一部" + genre + "类网络小说设计完整的故事大纲。\\n用户提供的关键词/灵感：" + (keywords || "无") + "\\n\\n请包括：\\n1. 书名建议（3个）\\n2. 一句话梗概\\n3. 核心卖点（为什么读者会追读）\\n4. 主线剧情架构（起承转合）\\n5. 主要角色设定（3-5个角色，含姓名/性格/背景/作用）\\n6. 世界观设定\\n7. " + chapterCount + "章章节细纲（每章一句话概括）\\n\\n要求具体不空泛",
        "你是一位顶级网文作家和编辑。你的大纲要结构清晰、爽点明确、角色立体。"
      )
      setProgressSteps(prev => prev.map(s => ({ ...s, status: "done" as const })))
      setOutline(text)
    } catch (e: any) {
      setProgressSteps(prev => prev.map(s => ({ ...s, status: "error" as const, detail: e.message })))
      setProgressError(e.message)
      setOutline("错误：" + e.message)
    }
    setLoading(false)
  }

  const startWriting = async () => {
    setLoading(true)
    setShowProgress(true)
    setProgressError(null)
    const steps: ProgressStep[] = []
    for (let i = 0; i < Math.min(chapterCount, 10); i++) {
      steps.push({ label: "第" + (i + 1) + "章", status: "pending" })
    }
    setProgressSteps(steps)
    setResult({})

    const project: NovelProject = {
      id: generateId(), title: "", author: "", genre, description: keywords,
      outline, characters: [], chapters: [], volumes: [], worldSetting: "",
      createdAt: Date.now(), updatedAt: Date.now(), wordCount: 0,
    }
    try {
      const titleText = await chatOnce(
        "根据以下大纲为一篇" + genre + "小说生成一个吸引人的书名和作者名（格式：书名：xxx\\n作者名：xxx）\\n\\n大纲：\\n" + outline,
        "你是一位网文取名大师，书名要抓眼球有网感"
      )
      const lines = titleText.split("\\n")
      project.title = lines.find((l: string) => l.includes("书名"))?.replace(/.*[：:]\\s*/, "") || "未命名"
      project.author = lines.find((l: string) => l.includes("作者"))?.replace(/.*[：:]\\s*/, "") || "匿名"

      const totalChapters = Math.min(chapterCount, 10)
      for (let i = 0; i < totalChapters; i++) {
        setProgressSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: "running" as const } : s))
        const chTitle = "第" + (i + 1) + "章"
        const chContent = await chatOnce(
          "请根据以下大纲写出" + genre + "小说" + project.title + "的" + chTitle + "，约1500-2000字。\\n\\n大纲：\\n" + outline + "\\n\\n风格要求：网文风格，节奏明快，爽点密集，有代入感。",
          "你是一位资深网文作者，擅长写爽文，文字要有感染力。"
        )
        project.chapters.push({
          id: generateId(), title: chTitle, content: chContent,
          order: i + 1, wordCount: chContent.length, createdAt: Date.now(),
        })
        setProgressSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: "done" as const, detail: chContent.length + "字" } : s))
        setResult((prev: any) => ({ ...prev, chapters: project.chapters }))
      }
      saveProject(project)
      setResult(project)
      addHistory({ id: generateId(), type: "章节写作", title: project.title + "生成完成", content: project.title + "共" + totalChapters + "章", createdAt: Date.now() })
    } catch (e: any) {
      setProgressSteps(prev => prev.map(s => s.status === "running" ? { ...s, status: "error" as const, detail: e.message } : s))
      setProgressError(e.message)
      setResult({ error: e.message })
    }
    setLoading(false)
  }

  return (
    <div className="p-6 max-w-4xl mx-auto scroll-section">
      <h1 className="text-2xl font-bold mb-2">从零创作小说</h1>
      <p className="text-gray-400 mb-6">AI引导你一步步完成一部小说的创作</p>
      <div className="flex gap-2 mb-6">
        {["设定题材", "生成大纲", "写作成书"].map((s, i) => (
          <button key={s} onClick={() => setStep(i)}
            className={"px-4 py-2 rounded-xl text-sm font-medium transition-all " + (step === i ? "text-white" : "text-gray-400")}
            style={{ background: step === i ? "var(--accent)" : "rgba(255,255,255,0.05)" }}>
            {s}
          </button>
        ))}
      </div>
      {step === 0 && (
        <div className="rounded-2xl p-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          <h3 className="font-semibold mb-4 flex items-center gap-2"><FileText className="w-5 h-5" />选择题材类型</h3>
          <div className="flex flex-wrap gap-2 mb-6">
            {GENRES.map((g) => (
              <button key={g} onClick={() => setGenre(g)}
                className={"px-4 py-2 rounded-xl text-sm transition-all " + (genre === g ? "text-white" : "text-gray-400 hover:text-white")}
                style={{ background: genre === g ? "var(--accent)" : "rgba(255,255,255,0.05)" }}>
                {g}
              </button>
            ))}
          </div>
          <h3 className="font-semibold mb-2">创作灵感 / 关键词（可选）</h3>
          <textarea value={keywords} onChange={(e) => setKeywords(e.target.value)}
            placeholder="输入你的创作灵感、关键词、想写的元素..."
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors mb-4" rows={3} />
          <h3 className="font-semibold mb-2">章节数量</h3>
          <input type="range" min={3} max={20} value={chapterCount} onChange={(e) => setChapterCount(Number(e.target.value))}
            className="w-full mb-2" />
          <p className="text-sm text-gray-400 mb-4">首先生成 {chapterCount} 章（后续可在项目中续写）</p>
          <button onClick={() => setStep(1)} disabled={!genre}
            className="px-6 py-3 rounded-xl font-medium text-white disabled:opacity-40"
            style={{ background: "var(--accent)" }}>
            下一步：生成大纲 <ArrowRight className="w-4 h-4 inline ml-1" />
          </button>
        </div>
      )}
      {step === 1 && (
        <div className="rounded-2xl p-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          <h3 className="font-semibold mb-4 flex items-center gap-2"><Globe className="w-5 h-5" />故事大纲</h3>
          {!outline ? (
            <button onClick={generateOutline} disabled={loading}
              className="px-6 py-3 rounded-xl font-medium text-white flex items-center gap-2 disabled:opacity-40"
              style={{ background: "var(--accent)" }}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? "AI生成中..." : "AI生成大纲"}
            </button>
          ) : (
            <>
              <div className="prose-content text-sm leading-relaxed mb-6">
                <ReactMarkdown>{outline}</ReactMarkdown>
              </div>
              <button onClick={() => setStep(2)}
                className="px-6 py-3 rounded-xl font-medium text-white"
                style={{ background: "var(--accent)" }}>
                下一步：写作成书 <ArrowRight className="w-4 h-4 inline ml-1" />
              </button>
            </>
          )}
        </div>
      )}
      {step === 2 && (
        <div className="rounded-2xl p-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          {!result ? (
            <>
              <p className="text-gray-400 mb-4">准备好开始写作了吗？AI将根据大纲逐章生成内容。</p>
              <button onClick={startWriting} disabled={loading}
                className="px-6 py-3 rounded-xl font-medium text-white flex items-center gap-2 disabled:opacity-40"
                style={{ background: "var(--accent)" }}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
                {loading ? "AI写作中..." : "开始写作"}
              </button>
            </>
          ) : result.error ? (
            <p className="text-red-400">{result.error}</p>
          ) : result.chapters ? (
            <div>
              <h3 className="font-semibold mb-2">生成完成!</h3>
              <p className="text-green-400 mb-4">已生成 {result.chapters.length} 章，已保存到"我的项目"</p>
              {result.chapters.map((ch: Chapter, i: number) => (
                <details key={ch.id} className="mb-2">
                  <summary className="cursor-pointer text-sm font-medium p-2 rounded-lg hover:bg-white/5">
                    {ch.title} ({ch.wordCount}字)
                  </summary>
                  <div className="prose-content text-sm leading-relaxed p-4">
                    <ReactMarkdown>{ch.content}</ReactMarkdown>
                  </div>
                </details>
              ))}
            </div>
          ) : (
            <p className="text-yellow-400">{result.progress}</p>
          )}
        </div>
      )}

      {showProgress && (
        <ProgressModal
          title="AI 创作中"
          steps={progressSteps}
          error={progressError}
          onClose={() => setShowProgress(false)}
        />
      )}
    </div>
  )
}
'''

with open(r'E:\小说ai助手\novel-ai-assistant\src\pages\CreatePage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print('CreatePage.tsx fully rewritten')
