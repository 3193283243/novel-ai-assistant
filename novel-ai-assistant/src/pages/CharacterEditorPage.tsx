import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { getProject, saveProject, generateId } from "../store/appStore"
import { chatOnce } from "../services/ai"
import { ArrowLeft, Plus, Trash2, Edit3, Sparkles, Loader2, User, Heart, Brain, BookOpen, Sword, Link2 } from "lucide-react"
import type { NovelProject, Character } from "../types"

export default function CharacterEditorPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState<NovelProject | null>(null)
  const [editingChar, setEditingChar] = useState<Character | null>(null)
  const [generating, setGenerating] = useState(false)
  const [charCount, setCharCount] = useState(3)

  useEffect(() => {
    if (projectId) {
      const p = getProject(projectId)
      if (p) setProject(p)
    }
  }, [projectId])

  if (!project) return <div className="p-6 text-gray-400">项目未找到</div>

  const updateProject = (updates: Partial<NovelProject>) => {
    const updated = { ...project, ...updates, updatedAt: Date.now() }
    setProject(updated)
    saveProject(updated)
  }

  const addCharacter = () => {
    const char: Character = {
      id: generateId(), name: "", role: "主角",
      age: "", personality: "", appearance: "", background: "",
      skills: "", arc: "", relations: "",
    }
    setEditingChar(char)
  }

  const saveCharacter = () => {
    if (!editingChar || !editingChar.name.trim()) return
    const exists = project.characters.findIndex(c => c.id === editingChar.id)
    let chars: Character[]
    if (exists >= 0) {
      chars = project.characters.map((c, i) => i === exists ? editingChar : c)
    } else {
      chars = [...project.characters, editingChar]
    }
    updateProject({ characters: chars })
    setEditingChar(null)
  }

  const deleteCharacter = (id: string) => {
    updateProject({ characters: project.characters.filter(c => c.id !== id) })
  }

  const generateCharacters = async () => {
    setGenerating(true)
    try {
      const prompt = `我正在创作一部${project.genre}小说《${project.title}》。\n\n故事大纲：\n${project.outline || "无"}\n\n世界观设定：\n${project.worldSetting || "无"}\n\n请帮我设计${charCount}个主要角色。对每个角色提供以下信息：\n姓名、角色定位（主角/重要配角/反派等）、年龄、性格特点、外貌特征、背景故事、能力特长、成长弧线、与其他角色的关系。\n\n格式用Markdown，每个角色用二级标题分隔。`
      
      const text = await chatOnce(prompt, "你是一位资深网文角色设计师。角色要立体、有记忆点、有成长空间。")
      
      // Parse the result into character objects
      const nameMatch = text.match(/姓名[：:]\s*([^\n]+)/g)
      if (nameMatch) {
        // Simple parsing - create character objects from the generated text
        const sections = text.split(/##\s+/).filter(s => s.trim())
        const chars: Character[] = sections.map(section => {
          const getName = (label: string) => {
            const m = section.match(new RegExp(label + "[：:文]\\s*([^\\n]+)"))
            return m ? m[1].trim() : ""
          }
          return {
            id: generateId(),
            name: getName("姓名") || getName("名字") || "未命名",
            role: getName("角色定位") || getName("定位") || "角色",
            age: getName("年龄"),
            personality: getName("性格特点") || getName("性格"),
            appearance: getName("外貌特征") || getName("外貌"),
            background: getName("背景故事") || getName("背景"),
            skills: getName("能力特长") || getName("能力"),
            arc: getName("成长弧线") || getName("弧线"),
            relations: getName("与其他角色关系") || getName("关系"),
          }
        }).filter(c => c.name !== "未命名")
        
        if (chars.length > 0) {
          updateProject({ characters: chars })
        }
      } else {
        // Fallback: save the raw text and let user manually extract
        alert("AI已生成角色信息，请手动从下方文本中提取。建议使用AI生成后手动编辑完善。")
        // Still save a basic entry
        const fallbackChar: Character = {
          id: generateId(), name: "AI建议的角色", role: "角色",
          age: "", personality: "", appearance: "", background: text,
          skills: "", arc: "", relations: "",
        }
        updateProject({ characters: [...project.characters, fallbackChar] })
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
        <h1 className="text-2xl font-bold">角色设定 · {project.title}</h1>
      </div>

      {/* AI Generate */}
      <div className="rounded-2xl p-5 mb-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <h3 className="font-semibold mb-3 flex items-center gap-2"><Sparkles className="w-4 h-4" /> AI生成角色</h3>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">生成</span>
          <input type="number" min={1} max={10} value={charCount} onChange={e => setCharCount(Number(e.target.value))}
            className="w-16 px-3 py-2 rounded-lg bg-white/5 border border-gray-700 text-white text-sm text-center" />
          <span className="text-sm text-gray-400">个角色</span>
          <button onClick={generateCharacters} disabled={generating}
            className="px-4 py-2 rounded-xl text-sm text-white flex items-center gap-2 disabled:opacity-40"
            style={{ background: "var(--accent)" }}>
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {generating ? "生成中..." : "开始生成"}
          </button>
        </div>
      </div>

      {/* Character list */}
      <div className="rounded-2xl p-5" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2"><User className="w-4 h-4" /> 角色列表 ({project.characters.length})</h3>
          <button onClick={addCharacter} className="px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 text-gray-400 hover:text-white" style={{ background: "rgba(255,255,255,0.05)" }}>
            <Plus className="w-3 h-3" /> 添加角色
          </button>
        </div>

        {project.characters.length === 0 && (
          <p className="text-center text-gray-500 py-8 text-sm">暂无角色，点击上方AI生成或手动添加</p>
        )}

        <div className="space-y-3">
          {project.characters.map(char => (
            <div key={char.id} className="p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-medium">{char.name || "未命名"}</h4>
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(233,69,96,0.15)", color: "var(--accent)" }}>{char.role || "角色"}</span>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setEditingChar({ ...char })} className="p-1.5 rounded text-gray-400 hover:text-white"><Edit3 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => deleteCharacter(char.id)} className="p-1.5 rounded text-gray-400 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-400">
                {char.age && <p><span className="text-gray-500">年龄：</span>{char.age}</p>}
                {char.personality && <p className="col-span-2"><span className="text-gray-500">性格：</span>{char.personality}</p>}
                {char.appearance && <p className="col-span-2"><span className="text-gray-500">外貌：</span>{char.appearance}</p>}
                {char.background && <p className="col-span-2"><span className="text-gray-500">背景：</span>{char.background}</p>}
                {char.skills && <p className="col-span-2"><span className="text-gray-500">能力：</span>{char.skills}</p>}
                {char.arc && <p className="col-span-2"><span className="text-gray-500">成长弧线：</span>{char.arc}</p>}
                {char.relations && <p className="col-span-2"><span className="text-gray-500">人际关系：</span>{char.relations}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit modal */}
      {editingChar && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-8" onClick={() => setEditingChar(null)}>
          <div className="rounded-2xl p-6 w-full max-w-2xl max-h-[85vh] overflow-y-auto" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }} onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold mb-4 flex items-center gap-2"><User className="w-4 h-4" /> {editingChar.id ? "编辑角色" : "新建角色"}</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div><label className="block text-xs text-gray-500 mb-1">姓名</label>
                  <input value={editingChar.name} onChange={e => setEditingChar({ ...editingChar, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-gray-700 text-white text-sm focus:outline-none focus:border-red-500" /></div>
                <div><label className="block text-xs text-gray-500 mb-1">角色定位</label>
                  <input value={editingChar.role} onChange={e => setEditingChar({ ...editingChar, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-gray-700 text-white text-sm focus:outline-none focus:border-red-500" /></div>
                <div><label className="block text-xs text-gray-500 mb-1">年龄</label>
                  <input value={editingChar.age} onChange={e => setEditingChar({ ...editingChar, age: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-gray-700 text-white text-sm focus:outline-none focus:border-red-500" /></div>
              </div>
              {[
                { key: "personality", label: "性格特点", icon: Heart, rows: 2 },
                { key: "appearance", label: "外貌特征", icon: Brain, rows: 2 },
                { key: "background", label: "背景故事", icon: BookOpen, rows: 3 },
                { key: "skills", label: "能力特长", icon: Sword, rows: 2 },
                { key: "arc", label: "成长弧线", icon: Sparkles, rows: 2 },
                { key: "relations", label: "人际关系", icon: Link2, rows: 2 },
              ].map(field => (
                <div key={field.key}>
                  <label className="block text-xs text-gray-500 mb-1 flex items-center gap-1">
                    <field.icon className="w-3 h-3" /> {field.label}
                  </label>
                  <textarea value={(editingChar as any)[field.key] || ""}
                    onChange={e => setEditingChar({ ...editingChar, [field.key]: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-gray-700 text-white text-sm focus:outline-none focus:border-red-500" rows={field.rows} />
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={saveCharacter} className="px-5 py-2 rounded-xl text-sm text-white" style={{ background: "var(--accent)" }}>保存角色</button>
              <button onClick={() => setEditingChar(null)} className="px-5 py-2 rounded-xl text-sm text-gray-400" style={{ background: "rgba(255,255,255,0.1)" }}>取消</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
