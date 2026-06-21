import { useState, useEffect } from "react"
import { loadDeaifyRules, saveDeaifyRules, generateId } from "../store/appStore"
import { ArrowLeft, Plus, Trash2, Edit3, ToggleLeft, ToggleRight, Check, X } from "lucide-react"
import type { DeaifyRule } from "../types"

export default function DeaifyRulesPage() {
  const [rules, setRules] = useState<DeaifyRule[]>([])
  const [editingRule, setEditingRule] = useState<DeaifyRule | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => { setRules(loadDeaifyRules()) }, [])

  const handleToggle = (id: string) => {
    const updated = rules.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r)
    setRules(updated)
    saveDeaifyRules(updated)
  }

  const addRule = () => {
    setEditingRule({ id: "", name: "", description: "", prompt: "", enabled: true })
  }

  const saveRule = () => {
    if (!editingRule || !editingRule.name.trim()) return
    let updated: DeaifyRule[]
    if (editingRule.id) {
      updated = rules.map(r => r.id === editingRule.id ? editingRule : r)
    } else {
      updated = [...rules, { ...editingRule, id: generateId() }]
    }
    setRules(updated)
    saveDeaifyRules(updated)
    setEditingRule(null)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const deleteRule = (id: string) => {
    const updated = rules.filter(r => r.id !== id)
    setRules(updated)
    saveDeaifyRules(updated)
  }

  const resetDefaults = () => {
    localStorage.removeItem("novel_deaify_rules")
    setRules(loadDeaifyRules())
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">去AI味规则配置</h1>
        <p className="text-gray-400">自定义AI痕迹检测和去AI味处理的检查清单</p>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          <button onClick={addRule} className="px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 text-gray-400 hover:text-white" style={{ background: "rgba(255,255,255,0.05)" }}>
            <Plus className="w-3 h-3" /> 添加规则
          </button>
          <button onClick={resetDefaults} className="px-3 py-1.5 rounded-lg text-xs text-gray-400 hover:text-white" style={{ background: "rgba(255,255,255,0.05)" }}>
            恢复默认
          </button>
        </div>
        {saved && <span className="text-xs text-green-400">已保存</span>}
      </div>

      <div className="space-y-3">
        {rules.map(rule => (
          <div key={rule.id} className="rounded-2xl p-4" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", opacity: rule.enabled ? 1 : 0.5 }}>
            <div className="flex items-start gap-3">
              <button onClick={() => handleToggle(rule.id)} className="mt-0.5 shrink-0">
                {rule.enabled
                  ? <ToggleRight className="w-5 h-5" style={{ color: "var(--accent)" }} />
                  : <ToggleLeft className="w-5 h-5 text-gray-500" />}
              </button>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm">{rule.name}</h4>
                <p className="text-xs text-gray-500 mt-0.5">{rule.description}</p>
                <p className="text-xs text-gray-600 mt-1 italic">{rule.prompt}</p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => setEditingRule({ ...rule })} className="p-1.5 rounded text-gray-400 hover:text-white"><Edit3 className="w-3.5 h-3.5" /></button>
                <button onClick={() => deleteRule(rule.id)} className="p-1.5 rounded text-gray-400 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {rules.length === 0 && (
        <div className="text-center text-gray-500 py-12">
          <p>暂无规则</p>
        </div>
      )}

      {/* Edit modal */}
      {editingRule && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-8" onClick={() => setEditingRule(null)}>
          <div className="rounded-2xl p-6 w-full max-w-lg" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }} onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold mb-4">{editingRule.id ? "编辑规则" : "新建规则"}</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">规则名称</label>
                <input value={editingRule.name} onChange={e => setEditingRule({ ...editingRule, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-gray-700 text-white text-sm focus:outline-none focus:border-red-500" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">简短描述</label>
                <input value={editingRule.description} onChange={e => setEditingRule({ ...editingRule, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-gray-700 text-white text-sm focus:outline-none focus:border-red-500" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">AI提示词（用于去AI味处理）</label>
                <textarea value={editingRule.prompt} onChange={e => setEditingRule({ ...editingRule, prompt: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-gray-700 text-white text-sm focus:outline-none focus:border-red-500" rows={4} />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-500">启用</label>
                <button onClick={() => setEditingRule({ ...editingRule, enabled: !editingRule.enabled })}>
                  {editingRule.enabled
                    ? <ToggleRight className="w-5 h-5" style={{ color: "var(--accent)" }} />
                    : <ToggleLeft className="w-5 h-5 text-gray-500" />}
                </button>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={saveRule} className="px-4 py-2 rounded-xl text-sm text-white" style={{ background: "var(--accent)" }}>保存</button>
              <button onClick={() => setEditingRule(null)} className="px-4 py-2 rounded-xl text-sm text-gray-400" style={{ background: "rgba(255,255,255,0.1)" }}>取消</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
