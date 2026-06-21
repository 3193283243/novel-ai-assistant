import OpenAI from "openai"
import type { ApiConfig, Message } from "../types"

function loadConfig(): ApiConfig | null {
  try {
    const data = localStorage.getItem("novel_api_config")
    return data ? JSON.parse(data) : null
  } catch { return null }
}

// Clean apiKey - trim whitespace, remove invisible chars, ensure ASCII-only
function cleanApiKey(key: string): string {
  return key.replace(/[\s\u200B-\u200D\uFEFF\u00A0]+/g, "").trim()
}

// Clean endpoint URL
function cleanEndpoint(url: string): string {
  return url.replace(/[\s\u200B-\u200D\uFEFF\u00A0]+/g, "").replace(/\/+$/, "").trim()
}

function createClient(config: ApiConfig): OpenAI {
  const cleanedKey = cleanApiKey(config.apiKey)
  const cleanedURL = cleanEndpoint(config.endpoint)
  
  // Validate - apiKey must be ASCII-only for HTTP headers
  if (/[^\x00-\x7F]/.test(cleanedKey)) {
    throw new Error("API Key 包含非英文字符，请检查是否复制了多余空格或特殊字符")
  }

  return new OpenAI({
    apiKey: cleanedKey,
    baseURL: cleanedURL,
    dangerouslyAllowBrowser: true,
    timeout: 30000,
    maxRetries: 1,
  })
}

export async function testConnection(config: ApiConfig): Promise<{ success: boolean; message: string }> {
  try {
    const cleanedKey = cleanApiKey(config.apiKey)
    if (/[^\x00-\x7F]/.test(cleanedKey)) {
      return { success: false, message: "API Key 包含非英文字符，请检查是否有多余空格" }
    }
    const c = createClient(config)
    await c.models.list({ timeout: 8000 })
    return { success: true, message: "连接成功！" }
  } catch {
    try {
      const c = createClient(config)
      await c.chat.completions.create({
        model: config.model || "gpt-3.5-turbo",
        messages: [{ role: "user", content: "hi" }],
        max_tokens: 2,
      })
      return { success: true, message: "连接成功！" }
    } catch (err2: any) {
      const msg = err2.message || ""
      if (msg.includes("401") || msg.includes("Unauthorized") || msg.includes("Authentication"))
        return { success: false, message: "API Key 无效或已过期" }
      if (msg.includes("404"))
        return { success: false, message: "API 地址或模型名不正确" }
      if (msg.includes("timeout") || msg.includes("ETIMEDOUT"))
        return { success: false, message: "连接超时，检查网络" }
      if (msg.includes("400"))
        return { success: false, message: "模型名称不正确，或 API Key 中有非法字符" }
      // Catch non-ISO-8859-1 header errors
      if (msg.includes("append") || msg.includes("Headers") || msg.includes("ISO-8859"))
        return { success: false, message: "API Key 或地址包含非法字符（中文、空格等），请检查" }
      return { success: false, message: msg.slice(0, 200) || "连接失败" }
    }
  }
}

export async function chatOnce(prompt: string, systemPrompt?: string): Promise<string> {
  const config = loadConfig()
  if (!config) throw new Error("请先在设置中配置 API")
  const client = createClient(config)
  const res = await client.chat.completions.create({
    model: config.model || "deepseek-chat",
    messages: [
      ...(systemPrompt ? [{ role: "system" as const, content: systemPrompt }] : []),
      { role: "user", content: prompt },
    ],
    max_tokens: 4096,
  })
  return res.choices[0]?.message?.content || ""
}

export async function chat(
  messages: Message[],
  onStream?: (text: string) => void,
  systemPrompt?: string,
): Promise<string> {
  const config = loadConfig()
  if (!config) throw new Error("请先在设置中配置 API")
  const client = createClient(config)
  const allMessages: any[] = []
  if (systemPrompt) allMessages.push({ role: "system", content: systemPrompt })
  allMessages.push(...messages.map(m => ({ role: m.role, content: m.content })))

  const stream = await client.chat.completions.create({
    model: config.model || "deepseek-chat",
    messages: allMessages,
    stream: true,
    temperature: 0.8,
    max_tokens: 4096,
  })

  let full = ""
  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content || ""
    if (text) {
      full += text
      if (onStream) onStream(full)
    }
  }
  return full
}

// Legacy compatibility
export function initClient(_config: ApiConfig): OpenAI {
  const config = loadConfig()
  if (!config) throw new Error("请先在设置中配置 API")
  return createClient(config)
}

export function getClient(): OpenAI {
  const config = loadConfig()
  if (!config) throw new Error("请先在设置中配置 API")
  return createClient(config)
}

export function getModel(): string {
  const config = loadConfig()
  return config?.model || "deepseek-chat"
}
