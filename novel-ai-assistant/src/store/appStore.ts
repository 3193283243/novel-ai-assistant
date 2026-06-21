import type { ApiConfig, NovelProject, HistoryItem, DeaifyRule } from '../types'

const STORAGE_KEYS = {
  apiConfig: 'novel_api_config',
  projects: 'novel_projects',
  history: 'novel_history',
  currentProject: 'novel_current_project',
  deaifyRules: 'novel_deaify_rules',
}

export function loadApiConfig(): ApiConfig | null {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.apiConfig)
    return data ? JSON.parse(data) : null
  } catch { return null }
}

export function saveApiConfig(config: ApiConfig) {
  localStorage.setItem(STORAGE_KEYS.apiConfig, JSON.stringify(config))
}

export function clearApiConfig() {
  localStorage.removeItem(STORAGE_KEYS.apiConfig)
}

export function loadProjects(): NovelProject[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.projects)
    return data ? JSON.parse(data) : []
  } catch { return [] }
}

export function saveProject(project: NovelProject) {
  const projects = loadProjects().filter(p => p.id !== project.id)
  projects.unshift(project)
  localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects))
}

export function deleteProject(id: string) {
  const projects = loadProjects().filter(p => p.id !== id)
  localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects))
}

export function getProject(id: string): NovelProject | null {
  return loadProjects().find(p => p.id === id) ?? null
}

export function loadHistory(): HistoryItem[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.history)
    return data ? JSON.parse(data) : []
  } catch { return [] }
}

export function addHistory(item: HistoryItem) {
  const history = loadHistory()
  history.unshift(item)
  if (history.length > 200) history.length = 200
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history))
}

export function loadDeaifyRules(): DeaifyRule[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.deaifyRules)
    if (data) return JSON.parse(data)
  } catch {}
  // Default rules
  return [
    { id: 'r1', name: '去掉机械衔接', description: '"X，随后Y""X，然后Y"等机械动作衔接', prompt: '去掉"X，随后Y""X，然后Y"等机械动作衔接，改为更自然的连贯描写', enabled: true },
    { id: 'r2', name: '去掉模糊限定词', description: '"似乎""仿佛""某种""有点"等模糊词', prompt: '去掉"似乎""仿佛""某种""有点""几乎"等模糊限定词，直接描写', enabled: true },
    { id: 'r3', name: '去掉情绪标签', description: '"心中涌起一股暖流"等模板化情感描写', prompt: '去掉情绪标签式描写，改为通过行为、对话、生理反应来体现情感', enabled: true },
    { id: 'r4', name: '增加具体感官', description: '用具体感官细节代替抽象描述', prompt: '增加具体的视觉、听觉、触觉、嗅觉等感官细节，不要抽象描述', enabled: true },
    { id: 'r5', name: '自然对话', description: '让对话更自然，减少工整对白', prompt: '让对话更自然，减少过于工整的对白，加入口语化表达和停顿', enabled: true },
    { id: 'r6', name: '打破对称句式', description: '打破过于对称的句式结构', prompt: '打破过于对称的句式结构，让句子长短交错更富变化', enabled: true },
    { id: 'r7', name: '去掉AI高频意象', description: '"沉默在空气中蔓延"等AI高频表达', prompt: '去掉"沉默在空气中蔓延""空气凝固了"等AI高频意象，用更具体的描写替代', enabled: true },
    { id: 'r8', name: '减少独立短句段落', description: '减少刻意营造沉重感的独立短句段落', prompt: '减少为了营造沉重感而独立成段的短句，将短句融入段落中', enabled: true },
  ]
}

export function saveDeaifyRules(rules: DeaifyRule[]) {
  localStorage.setItem(STORAGE_KEYS.deaifyRules, JSON.stringify(rules))
}

export const EXPORT_PATH_KEY = 'novel_export_path'

export function loadExportPath(): string {
  try { return localStorage.getItem(EXPORT_PATH_KEY) || '' } catch { return '' }
}

export function saveExportPath(path: string) {
  try { localStorage.setItem(EXPORT_PATH_KEY, path) } catch {}
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}
