export interface ApiConfig {
  endpoint: string
  apiKey: string
  model: string
  name: string
}

export interface Volume {
  id: string
  title: string
  description: string
  order: number
  chapterIds: string[]
}

export interface NovelProject {
  id: string
  title: string
  author: string
  genre: string
  description: string
  outline: string
  characters: Character[]
  chapters: Chapter[]
  volumes: Volume[]
  worldSetting: string
  createdAt: number
  updatedAt: number
  wordCount: number
}

export interface Character {
  id: string
  name: string
  role: string
  age: string
  personality: string
  appearance: string
  background: string
  skills: string
  arc: string
  relations: string
}

export interface Chapter {
  id: string
  title: string
  content: string
  order: number
  wordCount: number
  createdAt: number
  volumeId?: string
}

export interface HistoryItem {
  id: string
  type: '题材推荐' | '大纲生成' | '章节写作' | 'AI率检测' | '续写' | '去AI味' | '章节续写'
  title: string
  content: string
  createdAt: number
  projectId?: string
}

export interface Message {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface DeaifyRule {
  id: string
  name: string
  description: string
  prompt: string
  enabled: boolean
}

export interface HotTopic {
  platform: string
  title: string
  rank: number
  url: string
}

export interface WorldSettingSection {
  id: string
  title: string
  content: string
  order: number
}

export type PageType = 'settings' | 'home' | 'ideas' | 'create' | 'continue' | 'detect' | 'projects' | 'tools' | 'project-detail' | 'character-editor' | 'world-editor' | 'deaify-rules' | 'hot-trends'

export interface ProgressStep {
  label: string
  status: "pending" | "running" | "done" | "error"
  detail?: string
}


export interface ProgressStep {
  label: string
  status: "pending" | "running" | "done" | "error"
  detail?: string
}