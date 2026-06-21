import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { getProject, saveProject, generateId, addHistory, loadExportPath, saveExportPath } from "../store/appStore"
import { chat, chatOnce } from "../services/ai"
import ReactMarkdown from "react-markdown"
import {
  ArrowLeft, Plus, FileText, Trash2, Edit3, BookOpen, Layers, Users, Globe,
  Loader2, Sparkles, Download, ChevronDown, ChevronRight
} from "lucide-react"
import ProgressModal from "../components/ProgressModal"
import type { NovelProject, Volume, Chapter, ProgressStep } from "../types"

// Electron API 类型（通过 preload.cjs 暴露）
// Runtime check: typeof window.electronAPI?.saveFile === "function"

export default function ProjectDetailPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState<NovelProject | null>(null)
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set())
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState("")
  const [writing, setWriting] = useState(false)
  const [writeDirection, setWriteDirection] = useState("")
  const [showNewVolume, setShowNewVolume] = useState(false)
  const [newVolumeTitle, setNewVolumeTitle] = useState("")
  const [showExport, setShowExport] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [showDeleteChapter, setShowDeleteChapter] = useState<string | null>(null)
  const [progressSteps, setProgressSteps] = useState<ProgressStep[]>([])
  const [showProgress, setShowProgress] = useState(false)
  const [progressError, setProgressError] = useState<string | null>(null)
  const [projectTitle, setProjectTitle] = useState("")
  const [editingTitle, setEditingTitle] = useState(false)

  useEffect(() => {
    if (projectId) {
      const p = getProject(projectId)
      if (p) {
        setProject(p)
        setProjectTitle(p.title)
      }
    }
  }, [projectId])

  if (!project) {
    return <div className="p-6 text-gray-400">项目未找到</div>
  }

  const toggleChapter = (id: string) => {
    const next = new Set(expandedChapters)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setExpandedChapters(next)
  }

  const updateProject = (updates: Partial<NovelProject>) => {
    const updated = { ...project, ...updates, updatedAt: Date.now() }
    setProject(updated)
    saveProject(updated)
  }

  const saveChapterContent = (chId: string, content: string) => {
    const chapters = project.chapters.map(ch =>
      ch.id === chId ? { ...ch, content, wordCount: content.length } : ch
    )
    const wc = chapters.reduce((s, c) => s + c.wordCount, 0)
    updateProject({ chapters, wordCount: wc })
    setEditingChapterId(null)
  }

  const removeChapter = (id: string) => {
    const chapters = project.chapters.filter(ch => ch.id !== id)
    const volumes = project.volumes.map(v => ({
      ...v, chapterIds: v.chapterIds.filter(cid => cid !== id)
    }))
    const wc = chapters.reduce((s, c) => s + c.wordCount, 0)
    updateProject({ chapters, volumes, wordCount: wc })
    setShowDeleteChapter(null)
  }

  const writeNewChapter = async () => {
    if (!writeDirection && project.chapters.length > 0) return
    setWriting(true)
    try {
      const lastChapter = project.chapters[project.chapters.length - 1]
      const context = lastChapter ? lastChapter.content.slice(-500) : `题材：${project.genre}
大纲：${project.outline}`
      const chTitle = `第${project.chapters.length + 1}章`
      const content = await chatOnce(
        `我正在写一部${project.genre}小说《${project.title}》。

前情概要：
${context}

续写方向：${writeDirection || "自然地继续故事"}

请写出第${project.chapters.length + 1}章的内容，约2000字。保持网文风格，节奏明快。`,
        "你是一位资深网文作者，擅长写爽文，文字要有感染力，情节要吸引人。"
      )
      const newChapter: Chapter = {
        id: generateId(), title: chTitle, content,
        order: project.chapters.length + 1,
        wordCount: content.length, createdAt: Date.now(),
      }
      if (project.volumes.length > 0) {
        const lastVol = project.volumes[project.volumes.length - 1]
        newChapter.volumeId = lastVol.id
        lastVol.chapterIds.push(newChapter.id)
      }
      const chapters = [...project.chapters, newChapter]
      const wc = chapters.reduce((s, c) => s + c.wordCount, 0)
      updateProject({ chapters, wordCount: wc })
      setWriteDirection("")
      addHistory({ id: generateId(), type: "章节续写", title: `${project.title} - ${chTitle}`, content: `已续写${chTitle}，约${content.length}字`, createdAt: Date.now(), projectId: project.id })
    } catch (e: any) { alert("写作失败：" + e.message) }
    setWriting(false)
  }

  const addVolume = () => {
    if (!newVolumeTitle.trim()) return
    const vol: Volume = { id: generateId(), title: newVolumeTitle, description: "", order: project.volumes.length + 1, chapterIds: [] }
    updateProject({ volumes: [...project.volumes, vol] })
    setNewVolumeTitle(""); setShowNewVolume(false)
  }

  // ── 构建完整文本 ──
  const buildFullText = () => {
    let text = `${project.title}
作者：${project.author}
题材：${project.genre}

`
    if (project.outline) text += `【故事大纲】
${project.outline}

`
    if (project.worldSetting) text += `【世界观】
${project.worldSetting}

`
    for (const vol of project.volumes) {
      text += `【${vol.title}】

`
      for (const chId of vol.chapterIds) {
        const ch = project.chapters.find(c => c.id === chId)
        if (ch) text += `${ch.title}

${ch.content}

`
      }
    }
    const volChIds = new Set(project.volumes.flatMap(v => v.chapterIds))
    for (const ch of project.chapters) {
      if (!volChIds.has(ch.id)) {
        text += `${ch.title}

${ch.content}

`
      }
    }
    return text
  }

  // ── 浏览器下载 ──
  const exportTxt = () => {
    const text = buildFullText()
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url; a.download = project.title + ".txt"
    a.click(); URL.revokeObjectURL(url)
  }

  const exportDocx = async () => {
    setExporting(true)
    try {
      const { Document, Packer, Paragraph, TextRun, AlignmentType } = await import("docx")
      const children: any[] = []
      children.push(
        new Paragraph({ children: [new TextRun({ text: project.title, bold: true, size: 36 })], alignment: AlignmentType.CENTER, spacing: { after: 200 } }),
        new Paragraph({ children: [new TextRun({ text: `作者：${project.author}    题材：${project.genre}`, size: 20 })], alignment: AlignmentType.CENTER, spacing: { after: 400 } }),
      )
      if (project.outline) {
        children.push(new Paragraph({ children: [new TextRun({ text: "故事大纲", bold: true, size: 28 })], spacing: { before: 400, after: 200 } }))
        for (const line of project.outline.split('\n')) {
          children.push(new Paragraph({ children: [new TextRun({ text: line, size: 20 })], spacing: { after: 60 } }))
        }
      }
      for (const vol of project.volumes) {
        children.push(new Paragraph({ children: [new TextRun({ text: vol.title, bold: true, size: 30 })], spacing: { before: 400, after: 200 }, alignment: AlignmentType.CENTER }))
        for (const chId of vol.chapterIds) {
          const ch = project.chapters.find(c => c.id === chId)
          if (ch) {
            children.push(new Paragraph({ children: [new TextRun({ text: ch.title, bold: true, size: 24 })], spacing: { before: 300, after: 100 } }))
            for (const line of ch.content.split('\n')) {
              children.push(new Paragraph({ children: [new TextRun({ text: line, size: 20 })], spacing: { after: 40 } }))
            }
          }
        }
      }
      const volChIds = new Set(project.volumes.flatMap(v => v.chapterIds))
      for (const ch of project.chapters) {
        if (!volChIds.has(ch.id)) {
          children.push(new Paragraph({ children: [new TextRun({ text: ch.title, bold: true, size: 24 })], spacing: { before: 300, after: 100 } }))
          for (const line of ch.content.split('\n')) {
            children.push(new Paragraph({ children: [new TextRun({ text: line, size: 20 })], spacing: { after: 40 } }))
          }
        }
      }
      const doc = new Document({ sections: [{ children }] })
      const blob = await Packer.toBlob(doc)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url; a.download = project.title + ".docx"
      a.click(); URL.revokeObjectURL(url)
    } catch (e: any) { alert("导出失败：" + e.message) }
    setExporting(false)
  }

  const exportEpub = async () => {
    setExporting(true)
    try {
      const epub = await import("epub-gen-memory")
      let content: any[] = []
      if (project.outline) {
        content.push({ title: "故事大纲", data: "<pre>" + project.outline.replace(/\n/g, "<br/>") + "</pre>" })
      }
      for (const vol of project.volumes) {
        const volChapters = project.chapters.filter(c => vol.chapterIds.includes(c.id))
        if (volChapters.length > 0) {
          content.push({
            title: vol.title,
            data: volChapters.map(ch => `<h3>${ch.title}</h3><p>${ch.content.replace(/\n/g, "</p><p>")}</p>`).join(""),
          })
        }
      }
      const volChIds = new Set(project.volumes.flatMap(v => v.chapterIds))
      for (const ch of project.chapters) {
        if (!volChIds.has(ch.id)) {
          content.push({
            title: ch.title,
            data: `<h3>${ch.title}</h3><p>${ch.content.replace(/\n/g, "</p><p>")}</p>`,
          })
        }
      }
      const book = new (epub as any)({
        title: project.title, author: project.author,
        publisher: "小说AI助手",
      }, content)
      const buf = await book.generate()
      const blob = new Blob([buf], { type: "application/epub+zip" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url; a.download = project.title + ".epub"
      a.click(); URL.revokeObjectURL(url)
    } catch (e: any) { alert("导出失败：" + e.message) }
    setExporting(false)
  }

  const localExportTxt = async () => {
    if (!project) return
    const text = buildFullText()
    if (typeof (window as any).electronAPI?.saveFile === "function") {
      const result = await (window as any).electronAPI.saveFile({
        title: "导出小说为 TXT",
        defaultPath: project.title + ".txt",
        content: text,
        filters: [{ name: "文本文件", extensions: ["txt"] }],
      })
      if (result.success) {
        saveExportPath(result.filePath!.substring(0, result.filePath!.lastIndexOf("\\")))
        alert("已保存到：\n" + result.filePath)
      }
    } else {
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url; a.download = project.title + ".txt"
      a.click(); URL.revokeObjectURL(url)
    }
  }

  const localExportDocx = async () => {
    if (!project) return
    setExporting(true)
    try {
      const { Document, Packer, Paragraph, TextRun, AlignmentType } = await import("docx")
      const children: any[] = []
      children.push(
        new Paragraph({ children: [new TextRun({ text: project.title, bold: true, size: 36 })], alignment: AlignmentType.CENTER, spacing: { after: 200 } }),
        new Paragraph({ children: [new TextRun({ text: `作者：${project.author}    题材：${project.genre}`, size: 20 })], alignment: AlignmentType.CENTER, spacing: { after: 400 } }),
      )
      if (project.outline) {
        children.push(new Paragraph({ children: [new TextRun({ text: "故事大纲", bold: true, size: 28 })], spacing: { before: 400, after: 200 } }))
        for (const line of project.outline.split("\n")) {
          children.push(new Paragraph({ children: [new TextRun({ text: line, size: 20 })], spacing: { after: 60 } }))
        }
      }
      for (const vol of project.volumes) {
        children.push(new Paragraph({ children: [new TextRun({ text: vol.title, bold: true, size: 30 })], spacing: { before: 400, after: 200 }, alignment: AlignmentType.CENTER }))
        for (const chId of vol.chapterIds) {
          const ch = project.chapters.find(c => c.id === chId)
          if (ch) {
            children.push(new Paragraph({ children: [new TextRun({ text: ch.title, bold: true, size: 24 })], spacing: { before: 300, after: 100 } }))
            for (const line of ch.content.split("\n")) {
              children.push(new Paragraph({ children: [new TextRun({ text: line, size: 20 })], spacing: { after: 40 } }))
            }
          }
        }
      }
      const volChIds = new Set(project.volumes.flatMap(v => v.chapterIds))
      for (const ch of project.chapters) {
        if (!volChIds.has(ch.id)) {
          children.push(new Paragraph({ children: [new TextRun({ text: ch.title, bold: true, size: 24 })], spacing: { before: 300, after: 100 } }))
          for (const line of ch.content.split("\n")) {
            children.push(new Paragraph({ children: [new TextRun({ text: line, size: 20 })], spacing: { after: 40 } }))
          }
        }
      }
      const doc = new Document({ sections: [{ children }] })
      const blob = await Packer.toBlob(doc)
      if (typeof (window as any).electronAPI?.saveDocx === "function") {
        const buf = await blob.arrayBuffer()
        const result = await (window as any).electronAPI.saveDocx({
          title: "导出小说为 DOCX",
          defaultPath: project.title + ".docx",
          buffer: Array.from(new Uint8Array(buf)),
        })
        if (result.success) {
          saveExportPath(result.filePath!.substring(0, result.filePath!.lastIndexOf("\\")))
          alert("已保存到：\n" + result.filePath)
        }
      } else {
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url; a.download = project.title + ".docx"
        a.click(); URL.revokeObjectURL(url)
      }
    } catch (e: any) { alert("导出失败：" + e.message) }
    setExporting(false)
  }

  const localExportEpub = async () => {
    if (!project) return
    setExporting(true)
    try {
      const epub = await import("epub-gen-memory")
      let content: any[] = []
      if (project.outline) {
        content.push({ title: "故事大纲", data: "<pre>" + project.outline.replace(/\n/g, "<br/>") + "</pre>" })
      }
      for (const vol of project.volumes) {
        const volChapters = project.chapters.filter(c => vol.chapterIds.includes(c.id))
        if (volChapters.length > 0) {
          content.push({
            title: vol.title,
            data: volChapters.map(ch => `<h3>${ch.title}</h3><p>${ch.content.replace(/\n/g, "</p><p>")}</p>`).join(""),
          })
        }
      }
      const volChIds = new Set(project.volumes.flatMap(v => v.chapterIds))
      for (const ch of project.chapters) {
        if (!volChIds.has(ch.id)) {
          content.push({
            title: ch.title,
            data: `<h3>${ch.title}</h3><p>${ch.content.replace(/\n/g, "</p><p>")}</p>`,
          })
        }
      }
      const book = new (epub as any)({ title: project.title, author: project.author, publisher: "小说AI助手" }, content)
      const buf = await book.generate()
      if (typeof (window as any).electronAPI?.saveEpub === "function") {
        const result = await (window as any).electronAPI.saveEpub({
          title: "导出小说为 EPUB",
          defaultPath: project.title + ".epub",
          buffer: Array.from(new Uint8Array(buf)),
        })
        if (result.success) {
          saveExportPath(result.filePath!.substring(0, result.filePath!.lastIndexOf("\\")))
          alert("已保存到：\n" + result.filePath)
        }
      } else {
        const blob = new Blob([buf], { type: "application/epub+zip" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url; a.download = project.title + ".epub"
        a.click(); URL.revokeObjectURL(url)
      }
    } catch (e: any) { alert("导出失败：" + e.message) }
    setExporting(false)
  }

  // ── 渲染 ──
  return (
    <div className="max-w-4xl mx-auto animate-fade-in page-scroll" style={{ height: "100%" }}>
      {/* 标题栏 */}
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => navigate("/projects")} className="p-2 rounded-lg transition-colors hover:bg-white/5" style={{ color: "var(--text-muted)" }}>
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          {editingTitle ? (
            <input type="text" value={projectTitle} autoFocus
              onChange={e => setProjectTitle(e.target.value)}
              onBlur={() => { updateProject({ title: projectTitle }); setEditingTitle(false) }}
              onKeyDown={e => { if (e.key === "Enter") { updateProject({ title: projectTitle }); setEditingTitle(false) } }}
              className="text-xl font-bold bg-transparent border-b border-red-500 focus:outline-none w-full" />
          ) : (
            <h1 className="text-xl font-bold cursor-pointer hover:opacity-80" onClick={() => setEditingTitle(true)}>{project.title}</h1>
          )}
          <div className="text-xs" style={{ color: "var(--text-muted)" }}>
            {project.genre} · {project.author} · {project.wordCount} 字 · {project.chapters.length} 章
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowExport(!showExport)}
            className="px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5"
            style={{ background: "rgba(255,255,255,0.05)", color: "var(--text-secondary)" }}>
            <Download className="w-3.5 h-3.5" /> 导出
          </button>
        </div>
      </div>

      {/* 导出面板 */}
      {showExport && (
        <div className="glass rounded-2xl p-4 mb-4 animate-fade-in">
          <p className="text-xs font-medium mb-3" style={{ color: "var(--text-secondary)" }}>导出格式</p>
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <button onClick={exportTxt} className="flex-1 px-3 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 text-gray-400 hover:text-white" style={{ background: "rgba(255,255,255,0.04)" }}><Download className="w-3.5 h-3.5" /> TXT 下载</button>
              <button onClick={exportDocx} disabled={exporting} className="flex-1 px-3 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 text-gray-400 hover:text-white" style={{ background: "rgba(255,255,255,0.04)" }}><Download className="w-3.5 h-3.5" /> DOCX 下载</button>
              <button onClick={exportEpub} disabled={exporting} className="flex-1 px-3 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 text-gray-400 hover:text-white" style={{ background: "rgba(255,255,255,0.04)" }}><Download className="w-3.5 h-3.5" /> EPUB 下载</button>
            </div>
            <div className="border-t pt-3" style={{ borderColor: "var(--border-subtle)" }}>
              <p className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>▼ 另存为到本地（选择保存位置）</p>
              <div className="flex gap-2">
                <button onClick={localExportTxt} disabled={exporting} className="flex-1 px-3 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 text-emerald-400 hover:text-emerald-300" style={{ background: "rgba(52,211,153,0.1)" }}><Download className="w-3.5 h-3.5" /> TXT</button>
                <button onClick={localExportDocx} disabled={exporting} className="flex-1 px-3 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 text-emerald-400 hover:text-emerald-300" style={{ background: "rgba(52,211,153,0.1)" }}><Download className="w-3.5 h-3.5" /> DOCX</button>
                <button onClick={localExportEpub} disabled={exporting} className="flex-1 px-3 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 text-emerald-400 hover:text-emerald-300" style={{ background: "rgba(52,211,153,0.1)" }}><Download className="w-3.5 h-3.5" /> EPUB</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 分卷管理 */}
      <div className="flex items-center gap-2 mb-4">
        <Layers className="w-4 h-4" style={{ color: "var(--accent-light)" }} />
        <span className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>分卷管理</span>
        {!showNewVolume && (
          <button onClick={() => setShowNewVolume(true)} className="text-xs flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors hover:bg-white/5" style={{ color: "var(--accent-light)" }}>
            <Plus className="w-3 h-3" /> 新增分卷
          </button>
        )}
      </div>

      {showNewVolume && (
        <div className="flex gap-2 mb-3">
          <input type="text" value={newVolumeTitle} autoFocus
            onChange={e => setNewVolumeTitle(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") addVolume() }}
            placeholder="分卷名称" className="input-field flex-1 text-sm py-2" />
          <button onClick={addVolume} className="btn-primary px-4 py-2 rounded-xl text-xs">确定</button>
          <button onClick={() => { setShowNewVolume(false); setNewVolumeTitle("") }} className="btn-ghost px-4 py-2 rounded-xl text-xs">取消</button>
        </div>
      )}

      {/* 章节列表 */}
      <div className="glass rounded-2xl overflow-hidden mb-4">
        {/* 续写区域 */}
        <div className="p-4 border-b" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex gap-2 mb-3">
            <input type="text" value={writeDirection}
              onChange={e => setWriteDirection(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !writing) writeNewChapter() }}
              placeholder="输入续写方向（如：主角遇到新的对手），留空则自然延续"
              className="input-field flex-1 text-sm py-2" />
            <button onClick={writeNewChapter} disabled={writing}
              className="btn-primary px-4 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 disabled:opacity-40">
              {writing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {writing ? "生成中..." : "续写新章"}
            </button>
          </div>
        </div>

        {/* 分卷结构 */}
        {project.volumes.map(vol => (
          <div key={vol.id}>
            <div className="flex items-center gap-2 py-2 px-3 rounded-lg mx-2 mt-2" style={{ background: "rgba(255,255,255,0.03)" }}>
              <BookOpen className="w-4 h-4 shrink-0" style={{ color: "var(--accent-light)" }} />
              <span className="font-medium text-sm" style={{ color: "var(--accent-light)" }}>{vol.title}</span>
              <span className="text-xs ml-auto" style={{ color: "var(--text-muted)" }}>{vol.chapterIds.length}章</span>
            </div>
            {vol.chapterIds.map(chId => {
              const ch = project.chapters.find(c => c.id === chId)
              if (!ch) return null
              return <ChapterRow key={ch.id} chapter={ch} expanded={expandedChapters.has(ch.id)} onToggle={() => toggleChapter(ch.id)} onEdit={() => { setEditingChapterId(ch.id); setEditContent(ch.content) }} onDelete={() => setShowDeleteChapter(ch.id)} />
            })}
          </div>
        ))}

        {/* 未归档章节 */}
        {(() => {
          const volChIds = new Set(project.volumes.flatMap(v => v.chapterIds))
          const unassigned = project.chapters.filter(c => !volChIds.has(c.id))
          if (unassigned.length === 0 && project.volumes.length === 0) {
            return <p className="text-center py-8 text-sm" style={{ color: "var(--text-muted)" }}>暂无章节，在上方续写新章节</p>
          }
          if (unassigned.length === 0) return null
          return (
            <div>
              <div className="flex items-center gap-2 py-2 px-3 mx-2 mt-2 rounded-lg" style={{ background: "rgba(255,255,255,0.03)" }}>
                <BookOpen className="w-4 h-4 shrink-0 text-gray-500" />
                <span className="font-medium text-sm text-gray-400">未归档</span>
                <span className="text-xs text-gray-500 ml-auto">{unassigned.length}章</span>
              </div>
              {unassigned.map(ch => (
                <ChapterRow key={ch.id} chapter={ch} expanded={expandedChapters.has(ch.id)} onToggle={() => toggleChapter(ch.id)} onEdit={() => { setEditingChapterId(ch.id); setEditContent(ch.content) }} onDelete={() => setShowDeleteChapter(ch.id)} />
              ))}
            </div>
          )
        })()}
      </div>

      {/* Delete confirmation */}
      {showDeleteChapter && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center" onClick={() => setShowDeleteChapter(null)}>
          <div className="rounded-2xl p-6" style={{ background: "var(--bg-deep)" }} onClick={e => e.stopPropagation()}>
            <p className="mb-4 text-sm">确定删除此章节？此操作不可撤销。</p>
            <div className="flex gap-2">
              <button onClick={() => removeChapter(showDeleteChapter)} className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-red-600">删除</button>
              <button onClick={() => setShowDeleteChapter(null)} className="px-4 py-2 rounded-xl text-sm font-medium btn-ghost">取消</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editingChapterId && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 md:p-8" onClick={() => setEditingChapterId(null)}>
          <div className="glass rounded-2xl p-6 w-full max-w-3xl max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold mb-4 text-sm">编辑章节内容</h3>
            <textarea value={editContent} onChange={e => setEditContent(e.target.value)}
              className="input-field flex-1 min-h-[300px] resize-none mb-4" />
            <div className="flex gap-2">
              <button onClick={() => saveChapterContent(editingChapterId, editContent)} className="btn-primary px-4 py-2 rounded-xl text-sm font-medium">保存</button>
              <button onClick={() => setEditingChapterId(null)} className="btn-ghost px-4 py-2 rounded-xl text-sm font-medium">取消</button>
            </div>
          </div>
        </div>
      )}

      {/* Progress modal */}
      {showProgress && (
        <ProgressModal title="处理中" steps={progressSteps} error={progressError} onClose={() => setShowProgress(false)} />
      )}
    </div>
  )
}

// ── Chapter row sub-component ──
function ChapterRow({ chapter, expanded, onToggle, onEdit, onDelete }: {
  chapter: Chapter; expanded: boolean; onToggle: () => void; onEdit: () => void; onDelete: () => void
}) {
  return (
    <div className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
      <div className="flex items-center gap-2 py-2 px-4 hover:bg-white/5 cursor-pointer group transition-colors" onClick={onToggle}>
        {expanded ? <ChevronDown className="w-3 h-3 shrink-0" style={{ color: "var(--text-muted)" }} /> : <ChevronRight className="w-3 h-3 shrink-0" style={{ color: "var(--text-muted)" }} />}
        <span className="text-sm flex-1">{chapter.title}</span>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>{Math.round(chapter.wordCount / 100)}百字</span>
        <div className="hidden group-hover:flex gap-1">
          <button onClick={e => { e.stopPropagation(); onEdit() }} className="p-1 rounded" style={{ color: "var(--text-muted)" }}><Edit3 className="w-3 h-3" /></button>
          <button onClick={e => { e.stopPropagation(); onDelete() }} className="p-1 rounded hover:text-red-400" style={{ color: "var(--text-muted)" }}><Trash2 className="w-3 h-3" /></button>
        </div>
      </div>
      {expanded && (
        <div className="px-8 pb-3 text-sm leading-relaxed prose-content max-h-60 overflow-y-auto" style={{ color: "var(--text-secondary)" }}>
          <ReactMarkdown>{chapter.content.slice(0, 500) + (chapter.content.length > 500 ? "..." : "")}</ReactMarkdown>
        </div>
      )}
    </div>
  )
}

