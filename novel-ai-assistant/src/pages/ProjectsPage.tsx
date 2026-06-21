import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { loadProjects, deleteProject } from "../store/appStore"
import { BookOpen, Trash2, Eye, FileText, Layers, Clock, Plus, MoreHorizontal } from "lucide-react"
import type { NovelProject } from "../types"

export default function ProjectsPage() {
  const [projects, setProjects] = useState<NovelProject[]>([])
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => { setProjects(loadProjects()) }, [])

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <BookOpen className="w-5 h-5" style={{ color: "#34d399" }} />
            <h1 className="text-xl font-bold">我的项目</h1>
          </div>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>管理所有小说项目，共 {projects.length} 个</p>
        </div>
        <button onClick={() => navigate("/create")}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium btn-primary">
          <Plus className="w-4 h-4" /> 新建项目
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center animate-fade-in">
          <div className="text-5xl mb-4">📝</div>
          <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>还没有创作项目</p>
          <button onClick={() => navigate("/create")} className="px-5 py-2.5 rounded-xl text-sm font-medium btn-primary">
            开始你的第一部小说
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-stagger">
          {projects.map(project => {
            const volCount = project.volumes?.length || 0
            return (
              <div key={project.id}
                className="glass rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer group"
                onClick={() => navigate("/project/" + project.id)}>
                {/* Title row */}
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-sm truncate">{project.title || "未命名"}</h3>
                    <span className="inline-block text-xs px-2 py-0.5 rounded-full mt-1"
                      style={{ background: "rgba(244,114,182,0.12)", color: "var(--accent-light)" }}>
                      {project.genre}
                    </span>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2"
                    onClick={e => e.stopPropagation()}>
                    <button onClick={() => setDeleteId(deleteId === project.id ? null : project.id)}
                      className="p-1.5 rounded-lg transition-colors" style={{ color: "var(--text-muted)" }}>
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-3 text-xs mb-3" style={{ color: "var(--text-muted)" }}>
                  <span className="flex items-center gap-1"><FileText className="w-3 h-3" />{project.chapters.length}章</span>
                  {volCount > 0 && <span className="flex items-center gap-1"><Layers className="w-3 h-3" />{volCount}卷</span>}
                  <span>{(project.wordCount / 10000).toFixed(1)}万字</span>
                  <span className="flex items-center gap-1 ml-auto"><Clock className="w-3 h-3" />{new Date(project.updatedAt).toLocaleDateString()}</span>
                </div>

                {/* Description */}
                {project.description && (
                  <p className="text-xs leading-relaxed mb-3 line-clamp-2" style={{ color: "var(--text-muted)" }}>
                    {project.description}
                  </p>
                )}

                {/* Action bar */}
                <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                  <button onClick={() => navigate("/project/" + project.id)}
                    className="flex-1 py-2 rounded-xl text-xs font-medium transition-all btn-ghost">
                    <Eye className="w-3.5 h-3.5 inline mr-1" />查看
                  </button>
                </div>

                {/* Delete confirmation */}
                {deleteId === project.id && (
                  <div className="mt-3 p-3 rounded-xl animate-fade-in"
                    style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)" }}
                    onClick={e => e.stopPropagation()}>
                    <p className="text-xs mb-2" style={{ color: "#fca5a5" }}>确定删除此项目？</p>
                    <div className="flex gap-2">
                      <button onClick={() => { deleteProject(project.id); setProjects(loadProjects()); setDeleteId(null) }}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-white" style={{ background: "#dc2626" }}>删除</button>
                      <button onClick={() => setDeleteId(null)}
                        className="px-3 py-1.5 rounded-lg text-xs transition-colors" style={{ background: "rgba(255,255,255,0.06)", color: "var(--text-secondary)" }}>取消</button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
