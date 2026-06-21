import { useState } from "react"
import { chatOnce } from "../services/ai"
import { saveProject, generateId, addHistory } from "../store/appStore"
import ReactMarkdown from "react-markdown"
import { Sparkles, Loader2, ArrowRight, FileText, Users, Globe, BookOpen, Settings2, Check, AlertTriangle } from "lucide-react"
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
  const [wordCountPerChapter, setWordCountPerChapter] = useState(1500)
  const MIN_CHAPTERS = 3
  const [progressSteps, setProgressSteps] = useState<ProgressStep[]>([])
  const [showProgress, setShowProgress] = useState(false)
  const [progressError, setProgressError] = useState<string | null>(null)
  const [aiCheckResult, setAiCheckResult] = useState<string | null>(null)
  const [checkingAi, setCheckingAi] = useState(false)

  const generateOutline = async () => {
    setLoading(true)
    setShowProgress(true)
    setProgressError(null)
    setProgressSteps([
      { label: "AI 分析中", status: "running", detail: "正在生成大纲..." },
    ])
    try {
      const text = await chatOnce(
        `请为一部${genre}类网络小说设计完整的故事大纲。
用户提供的关键词/灵感：${keywords || "无"}

请包括：
1. 书名建议（3个）
2. 一句话梗概
3. 核心卖点（为什么读者会追读）
4. 主线剧情架构（起承转合）
5. 主要角色设定（3-5个角色，含姓名/性格/背景/作用）
6. 世界观设定
7. ${chapterCount}章章节细纲（每章一句话概括）

要求具体不空泛`,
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
    const totalChapters = Math.min(chapterCount, 20)
    const steps: ProgressStep[] = []
    steps.push({ label: "生成书名", status: "pending" })
    for (let i = 0; i < totalChapters; i++) {
      steps.push({ label: `第${i + 1}章`, status: "pending" })
    }
    setProgressSteps(steps)
    setResult({})

    const project: NovelProject = {
      id: generateId(), title: "", author: "", genre, description: keywords,
      outline, characters: [], chapters: [], volumes: [], worldSetting: "",
      createdAt: Date.now(), updatedAt: Date.now(), wordCount: 0,
    }

    try {
      // Step 1: Generate title
      setProgressSteps(prev => prev.map((s, idx) => idx === 0 ? { ...s, status: "running" as const } : s))
      const titleText = await chatOnce(
        `根据以下大纲为一篇${genre}小说生成一个吸引人的书名和作者名（格式：书名：xxx\n作者名：xxx）\n\n大纲：\n${outline}`,
        "你是一位网文取名大师，书名要抓眼球有网感。"
      )
      const lines = titleText.split("\n")
      project.title = lines.find((l: string) => l.includes("书名"))?.replace(/.*[：:]\s*/, "") || "未命名"
      project.author = lines.find((l: string) => l.includes("作者"))?.replace(/.*[：:]\s*/, "") || "匿名"
      setProgressSteps(prev => prev.map((s, idx) => idx === 0 ? { ...s, status: "done" as const } : s))

      // Step 2: Generate chapters
      for (let i = 0; i < totalChapters; i++) {
        const stepIdx = i + 1
        setProgressSteps(prev => prev.map((s, idx) => idx === stepIdx ? { ...s, status: "running" as const } : s))
        const chTitle = `第${i + 1}章`
        const chContent = await chatOnce(
          `请根据以下大纲写出${genre}小说《${project.title}》的${chTitle}，约${wordCountPerChapter}字。\n\n大纲：\n${outline}\n\n风格要求：网文风格，节奏明快，爽点密集，有代入感。`,
          "你是一位资深网文作者，擅长写爽文，文字要有感染力。"
        )
        project.chapters.push({
          id: generateId(), title: chTitle, content: chContent,
          order: i + 1, wordCount: chContent.length, createdAt: Date.now(),
        })
        setProgressSteps(prev => prev.map((s, idx) => idx === stepIdx ? { ...s, status: "done" as const } : s))
      }

      saveProject(project)
      addHistory({ id: generateId(), type: "章节写作" as any, title: project.title, content: outline, createdAt: Date.now(), projectId: project.id })
      setResult({ project, chapters: project.chapters })
    } catch (e: any) {
      setProgressSteps(prev => prev.map((s, idx) =>
        s.status === "running" ? { ...s, status: "error" as const, detail: e.message } : s
      ))
      setProgressError(e.message)
      setResult({ error: e.message })
    }
    setLoading(false)
  }


  // ── AI 自检 ──
  const checkAiQuality = async () => {
    if (!result?.chapters?.length) return
    setCheckingAi(true)
    setAiCheckResult(null)
    try {
      // Take the first chapter and last chapter for sampling
      const firstCh = result.chapters[0].content.slice(0, 800)
      const lastCh = result.chapters[result.chapters.length - 1].content.slice(0, 800)
      const sampleText = firstCh + "\n\n......\n\n" + lastCh

      const res = await chatOnce(
        `请分析以下小说片段的AI生成特征，给出评分和改进建议。

分析维度：
1. AI率评分：0-100%（给出具体百分比）
2. 主要AI痕迹：存在哪些明显的AI特征
3. 问题段落举例：指出具体问题
4. 改进建议：如何减少AI感

小说片段：
${sampleText}

请客观分析，给出真实评分。`,
        "你是一位严格的AI写作检测专家，擅长识别AI生成文本的特征。分析要具体、有参考价值。"
      )
      setAiCheckResult(res)
    } catch (e: any) {
      setAiCheckResult("检测失败：" + e.message)
    }
    setCheckingAi(false)
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Step indicator */}
      <div className="flex items-center gap-3 mb-6">
        {[{ n: 1, label: "选题材" }, { n: 2, label: "定大纲" }, { n: 3, label: "写成书" }].map((s, i) => (
          <div key={s.n} className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                step >= i ? "text-white shadow-lg" : "text-gray-500"
              }`} style={{ background: step >= i ? "linear-gradient(135deg, var(--accent), var(--accent-dark))" : "rgba(255,255,255,0.06)" }}>
                {step > i ? <Check className="w-4 h-4" /> : s.n}
              </div>
              <span className={`text-xs font-medium ${step >= i ? "text-white" : "text-gray-500"}`}>{s.label}</span>
            </div>
            {i < 2 && <div className="w-8 h-px" style={{ background: step > i ? "var(--accent)" : "rgba(255,255,255,0.1)" }} />}
          </div>
        ))}
      </div>

      {/* Step 0: Genre & Keywords */}
      {step === 0 && (
        <div className="glass rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2.5 mb-4">
            <FileText className="w-5 h-5" style={{ color: "var(--accent-light)" }} />
            <h3 className="font-semibold">选择题材</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {GENRES.map((g) => (
              <button key={g} onClick={() => setGenre(g)}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
                style={{
                  background: genre === g ? "linear-gradient(135deg, var(--accent), var(--accent-dark))" : "rgba(255,255,255,0.05)",
                  color: genre === g ? "white" : "var(--text-secondary)",
                  border: genre === g ? "none" : "1px solid rgba(255,255,255,0.06)",
                  transform: genre === g ? "scale(1.05)" : "scale(1)",
                }}>
                {g}
              </button>
            ))}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
              <h4 className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>创作灵感 / 关键词（可选）</h4>
            </div>
            <textarea value={keywords} onChange={(e) => setKeywords(e.target.value)}
              placeholder="输入你的创作灵感、关键词、想写的元素..."
              className="input-field" rows={3} />
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Settings2 className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
              <h4 className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>章节数量：{chapterCount} 章（最少 {MIN_CHAPTERS} 章）</h4>
            </div>
            <input type="range" min={MIN_CHAPTERS} max={20} value={chapterCount}
              onChange={(e) => setChapterCount(Number(e.target.value))}
              className="w-full accent-pink-500" />
            <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
              首先生成 {chapterCount} 章（后续可在项目中续写）
            </p>
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-2">
                <Settings2 className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
                <h4 className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>每章字数：{wordCountPerChapter} 字</h4>
              </div>
              <input type="range" min={500} max={5000} step={100} value={wordCountPerChapter}
                onChange={(e) => setWordCountPerChapter(Number(e.target.value))}
                className="w-full accent-pink-500" />
              <div className="flex justify-between text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                <span>500</span>
                <span>2500</span>
                <span>5000</span>
              </div>
            </div>
          </div>

          <button onClick={() => setStep(1)} disabled={!genre}
            className="btn-primary px-6 py-3 rounded-xl text-sm font-medium disabled:opacity-40">
            下一步：生成大纲 <ArrowRight className="w-4 h-4 inline ml-1" />
          </button>
        </div>
      )}

      {/* Step 1: Outline */}
      {step === 1 && (
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <Globe className="w-5 h-5" style={{ color: "var(--accent-light)" }} />
            <h3 className="font-semibold">故事大纲</h3>
          </div>
          {!outline ? (
            <button onClick={generateOutline} disabled={loading}
              className="btn-primary px-6 py-3 rounded-xl text-sm font-medium disabled:opacity-40 flex items-center gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? "AI 生成中..." : "AI 生成大纲"}
            </button>
          ) : (
            <>
              <div className="prose-content text-sm leading-relaxed mb-6 max-h-96 overflow-y-auto">
                <ReactMarkdown>{outline}</ReactMarkdown>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(2)}
                  className="btn-primary px-6 py-3 rounded-xl text-sm font-medium">
                  下一步：写作成书 <ArrowRight className="w-4 h-4 inline ml-1" />
                </button>
                <button onClick={() => { setOutline(""); generateOutline() }}
                  className="btn-ghost px-6 py-3 rounded-xl text-sm font-medium">
                  重新生成
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Step 2: Writing */}
      {step === 2 && (
        <div className="glass rounded-2xl p-6">
          {!result ? (
            <>
              <p className="mb-4" style={{ color: "var(--text-secondary)" }}>
                准备好开始写作了吗？AI 将根据大纲逐章生成内容。
                <br />首轮将生成 <strong>{Math.min(chapterCount, 20)}</strong> 章，每章约 <strong>{wordCountPerChapter}</strong> 字。
              </p>
              <button onClick={startWriting} disabled={loading}
                className="btn-primary px-6 py-3 rounded-xl text-sm font-medium disabled:opacity-40 flex items-center gap-2">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
                {loading ? "AI 写作中..." : "开始写作"}
              </button>
            </>
          ) : result.error ? (
            <p className="text-red-400">{result.error}</p>
          ) : result.chapters ? (
            <div>
              <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <Check className="w-5 h-5 text-emerald-400" />
                <div className="flex-1">
                  <h3 className="font-semibold text-emerald-300">生成完成!</h3>
                  <p className="text-sm text-emerald-400/70">已生成 {result.chapters.length} 章，已保存到"我的项目"</p>
                </div>
                <button onClick={checkAiQuality} disabled={checkingAi}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5"
                  style={{ background: "rgba(251,191,36,0.15)", color: "#fbbf24" }}>
                  {checkingAi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                  {checkingAi ? "检测中..." : "自检AI问题"}
                </button>
              </div>
              {aiCheckResult && (
                <div className="mb-4 p-4 rounded-xl animate-fade-in text-sm leading-relaxed"
                  style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.15)", color: "#fde68a" }}>
                  <h4 className="font-semibold mb-2">🔍 AI 自检结果</h4>
                  <ReactMarkdown>{aiCheckResult}</ReactMarkdown>
                </div>
              )}
              {result.chapters.map((ch: Chapter, i: number) => (
                <details key={ch.id} className="mb-2 rounded-xl overflow-hidden"
                  style={{ border: "1px solid var(--border-subtle)" }}>
                  <summary className="cursor-pointer text-sm font-medium p-3 hover:bg-white/5 transition-colors flex items-center gap-2">
                    <BookOpen className="w-4 h-4" style={{ color: "var(--accent-light)" }} />
                    {ch.title}
                    <span className="text-xs ml-auto" style={{ color: "var(--text-muted)" }}>{ch.wordCount} 字</span>
                  </summary>
                  <div className="prose-content text-sm leading-relaxed p-4 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                    <ReactMarkdown>{ch.content}</ReactMarkdown>
                  </div>
                </details>
              ))}
            </div>
          ) : (
            <p style={{ color: "var(--text-secondary)" }}>{result.progress}</p>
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