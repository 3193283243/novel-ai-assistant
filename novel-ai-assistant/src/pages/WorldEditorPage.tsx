import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { getProject, saveProject, generateId } from "../store/appStore"
import { chatOnce } from "../services/ai"
import { ArrowLeft, Plus, Trash2, Edit3, Sparkles, Loader2, Globe, Mountain, BookOpen, Users, Shield, Hash, Sun, MapPin, ScrollText } from "lucide-react"

const SECTION_TEMPLATES = [
  { icon: Globe, label: "世界概况", key: "overview" },
  { icon: MapPin, label: "地理环境", key: "geography" },
  { icon: BookOpen, label: "历史背景", key: "history" },
  { icon: Users, label: "势力分布", key: "factions" },
  { icon: Shield, label: "力量体系", key: "powers" },
  { icon: Mountain, label: "种族/物种", key: "species" },
  { icon: Sun, label: "文化习俗", key: "culture" },
  { icon: ScrollText, label: "规则/法则", key: "rules" },
]

export default function WorldEditorPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState<any>(null)
  const [sections, setSections] = useState<{ id: string; title: string; content: string; order: number }[]>([])
  const [editingSection, setEditingSection] = useState<string | null>(null)
  const [editContent, setEditContent] = useState("")
  const [generating, setGenerating] = useState(false)
  const [selectedGenSections, setSelectedGenSections] = useState<Set<string>>(new Set(SECTION_TEMPLATES.map(s => s.key)))

  useEffect(() => {
    if (projectId) {
      const p = getProject(projectId)
      if (p) {
        setProject(p)
        // Parse existing worldSetting or setup sections
        if (p.worldSetting && p.worldSetting.startsWith("[")) {
          try { setSections(JSON.parse(p.worldSetting)) } catch { parseLegacy(p.worldSetting) }
        } else if (p.worldSetting) {
          parseLegacy(p.worldSetting)
        } else {
          setSections(SECTION_TEMPLATES.map((t, i) => ({ id: generateId(), title: t.label, content: "", order: i })))
        }
      }
    }
  }, [projectId])

  const parseLegacy = (text: string) => {
    const parts = text.split(/(?=#{1,3}\s)/)
    setSections(parts.map((p, i) => ({ id: generateId(), title: "设定 " + (i + 1), content: p, order: i })))
  }

  if (!project) return <div className="p-6 text-gray-400">项目未找到</div>

  const saveSections = (newSections: typeof sections) => {
    setSections(newSections)
    setProject({ ...project, worldSetting: JSON.stringify(newSections), updatedAt: Date.now() })
    saveProject({ ...project, worldSetting: JSON.stringify(newSections), updatedAt: Date.now() })
  }

  const updateSection = (id: string, content: string) => {
    const updated = sections.map(s => s.id === id ? { ...s, content } : s)
    saveSections(updated)
  }

  const addSection = () => {
    const newS = [...sections, { id: generateId(), title: "新设定", content: "", order: sections.length }]
    saveSections(newS)
    setEditingSection(newS[newS.length - 1].id)
    setEditContent("")
  }

  const deleteSection = (id: string) => {
    saveSections(sections.filter(s => s.id !== id))
  }

  const generateWorld = async () => {
    setGenerating(true)
    try {
      const selectedTitles = SECTION_TEMPLATES
        .filter(t => selectedGenSections.has(t.key))
        .map(t => t.label)
        .join("、")

      const prompt = `我正在创作一部${project.genre}小说《${project.title}》。\n\n故事大纲：\n${project.outline || "无"}\n\n请帮我构建以下世界观模块：\n${selectedTitles}\n\n每个模块请给出详细、具体的设定，要有网文特色，方便后续写作使用。\n请用Markdown格式，每个模块用二级标题分隔。`
      
      const text = await chatOnce(prompt, "你是一位顶级网文世界观架构师。设定要具体、有画面感、有内在逻辑。")
      
      // Parse sections from Markdown
      const parts = text.split(/^##\s+/m).filter(s => s.trim())
      if (parts.length > 0) {
        const newSections = parts.map((part, i) => {
          const lines = part.trim().split("\n")
          const title = lines[0].replace(/^[#\s]*/, "").trim()
          const content = lines.slice(1).join("\n").trim()
          return { id: generateId(), title: title || "设定 " + (i + 1), content: content || part.trim(), order: i }
        })
        saveSections(newSections)
      } else {
        const newS = [{ id: generateId(), title: "世界观设定", content: text, order: 0 }]
        saveSections(newS)
      }
    } catch (e: any) {
      alert("生成失败：" + e.message)
    }
    setGenerating(false)
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate("/project/" + projectId)} className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold">世界观设定 · {project.title}</h1>
      </div>

      {/* AI Generate */}
      <div className="rounded-2xl p-5 mb-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <h3 className="font-semibold mb-3 flex items-center gap-2"><Sparkles className="w-4 h-4" /> AI生成世界观</h3>
        <p className="text-xs text-gray-500 mb-3">选择需要生成的模块：</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {SECTION_TEMPLATES.map(t => {
            const Icon = t.icon
            const selected = selectedGenSections.has(t.key)
            return (
              <button key={t.key} onClick={() => {
                const next = new Set(selectedGenSections)
                if (next.has(t.key)) next.delete(t.key)
                else next.add(t.key)
                setSelectedGenSections(next)
              }}
                className={"px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 transition-all " + (selected ? "text-white" : "text-gray-400 hover:text-white")}
                style={{ background: selected ? "var(--accent)" : "rgba(255,255,255,0.05)" }}>
                <Icon className="w-3 h-3" /> {t.label}
              </button>
            )
          })}
        </div>
        <button onClick={generateWorld} disabled={generating || selectedGenSections.size === 0}
          className="px-4 py-2 rounded-xl text-sm text-white flex items-center gap-2 disabled:opacity-40"
          style={{ background: "var(--accent)" }}>
          {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {generating ? "生成中..." : "AI生成世界观"}
        </button>
      </div>

      {/* Sections */}
      <div className="rounded-2xl p-5" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2"><Globe className="w-4 h-4" /> 设定模块 ({sections.length})</h3>
          <button onClick={addSection} className="px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 text-gray-400 hover:text-white" style={{ background: "rgba(255,255,255,0.05)" }}>
            <Plus className="w-3 h-3" /> 添加模块
          </button>
        </div>

        <div className="space-y-3">
          {sections.map(s => (
            <div key={s.id} className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.05)" }}>
              <div className="flex items-center justify-between px-4 py-2.5" style={{ background: "rgba(255,255,255,0.03)" }}>
                <span className="text-sm font-medium">{s.title}</span>
                <div className="flex gap-1">
                  <button onClick={() => { setEditingSection(s.id); setEditContent(s.content) }}
                    className="p-1 rounded text-gray-400 hover:text-white"><Edit3 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => deleteSection(s.id)} className="p-1 rounded text-gray-400 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              {s.content && (
                <div className="px-4 py-3 text-xs text-gray-400 leading-relaxed max-h-32 overflow-y-auto">
                  {s.content}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Edit modal */}
      {editingSection && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-8" onClick={() => setEditingSection(null)}>
          <div className="rounded-2xl p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto" style={{ background: "var(--bg-secondary)" }} onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold mb-4">编辑设定</h3>
            <textarea value={editContent} onChange={e => setEditContent(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-gray-700 text-white focus:outline-none focus:border-red-500 mb-4" rows={15} />
            <div className="flex gap-2">
              <button onClick={() => { updateSection(editingSection, editContent); setEditingSection(null) }}
                className="px-4 py-2 rounded-xl text-sm text-white" style={{ background: "var(--accent)" }}>保存</button>
              <button onClick={() => setEditingSection(null)} className="px-4 py-2 rounded-xl text-sm text-gray-400" style={{ background: "rgba(255,255,255,0.1)" }}>取消</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
