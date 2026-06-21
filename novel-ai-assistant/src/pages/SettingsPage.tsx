import { useState, useEffect } from "react"
import { testConnection } from "../services/ai"
import { saveApiConfig, loadApiConfig } from "../store/appStore"
import type { ApiConfig } from "../types"
import { CheckCircle, XCircle, Loader2, Eye, EyeOff, ChevronRight, Sparkles, Shield, Zap, Globe, ArrowLeft, Check } from "lucide-react"

const PROVIDERS = [
  { name: "DeepSeek", endpoint: "https://api.deepseek.com", model: "deepseek-chat", icon: "🧠", desc: "性价比之选，速度快" },
  { name: "通义千问", endpoint: "https://dashscope.aliyuncs.com/compatible-mode/v1", model: "qwen-turbo", icon: "🌐", desc: "阿里云出品，稳定可靠" },
  { name: "月之暗面 Kimi", endpoint: "https://api.moonshot.cn", model: "moonshot-v1-8k", icon: "🌙", desc: "长文本理解能力强" },
  { name: "智谱 GLM", endpoint: "https://open.bigmodel.cn/api/paas/v4", model: "glm-4-flash", icon: "⚡", desc: "清华系，免费额度多" },
  { name: "百度千帆", endpoint: "https://aip.baidubce.com", model: "ernie-4.0-turbo-8k", icon: "📘", desc: "文心一言大模型" },
  { name: "讯飞星火", endpoint: "https://spark-api-open.xf-yun.com", model: "generalv3.5", icon: "🔥", desc: "讯飞星火认知大模型" },
  { name: "OpenAI", endpoint: "https://api.openai.com", model: "gpt-4o-mini", icon: "🤖", desc: "国外首选，需科学上网" },
  { name: "自定义", endpoint: "", model: "", icon: "🔧", desc: "手动填写地址和模型" },
]

export default function SettingsPage({ onConnected }: { onConnected: () => void }) {
  const [step, setStep] = useState(0) // 0=选服务商, 1=配Key
  const [config, setConfig] = useState<ApiConfig>({ endpoint: "", apiKey: "", model: "", name: "" })
  const [selectedProvider, setSelectedProvider] = useState("")
  const [showKey, setShowKey] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const saved = loadApiConfig()
    if (saved) {
      setConfig(saved)
      const found = PROVIDERS.find(p => p.endpoint === saved.endpoint)
      if (found) { setSelectedProvider(found.name); setStep(1) }
      else setSelectedProvider("自定义")
    }
  }, [])

  const selectProvider = (name: string) => {
    setSelectedProvider(name)
    if (name === "自定义") {
      setConfig(prev => ({ ...prev, name: "自定义", endpoint: "", model: "" }))
    } else {
      const p = PROVIDERS.find(x => x.name === name)
      if (p) setConfig(prev => ({ ...prev, endpoint: p.endpoint, model: p.model, name: p.name }))
    }
    setTestResult(null)
    setStep(1)
  }

  const handleTest = async () => {
    if (!config.endpoint || !config.apiKey) return
    setTesting(true)
    setTestResult(null)
    setTestResult(await testConnection(config))
    setTesting(false)
  }

  const handleSaveAndEnter = () => {
    if (!config.endpoint || !config.apiKey) return
    setSaving(true)
    saveApiConfig(config)
    onConnected()
  }

  return (
    <div className="min-h-full p-6 page-scroll">
      <div className="bg-glow" />
      <div className="relative z-10 w-full max-w-lg py-8 min-h-full flex flex-col justify-center mx-auto">
        <div className="text-center mb-8 animate-fade-in">
          <div className="text-5xl mb-3">✨</div>
          <h1 className="text-2xl font-bold gradient-text">小说 AI 助手</h1>
          <p className="text-sm mt-2" style={{ color: "var(--text-muted)" }}>先选模型，再填 Key，一步进入</p>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[{ n: 1, label: "选模型" }, { n: 2, label: "填 Key" }, { n: 3, label: "开始" }].map((s, i) => (
            <div key={s.n} className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
                  style={{
                    background: step >= i ? "linear-gradient(135deg, var(--accent), var(--accent-dark))" : "rgba(255,255,255,0.06)",
                    color: step >= i ? "white" : "var(--text-muted)",
                  }}>
                  {step > i ? <Check className="w-3.5 h-3.5" /> : s.n}
                </div>
                <span className="text-xs font-medium" style={{ color: step >= i ? "var(--text-primary)" : "var(--text-muted)" }}>{s.label}</span>
              </div>
              {i < 2 && <div className="w-6 h-px" style={{ background: step > i ? "var(--accent)" : "var(--border-subtle)" }} />}
            </div>
          ))}
        </div>

        {/* Step 0: Select provider */}
        {step === 0 && (
          <div className="animate-scale-in">
            <h2 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4" style={{ color: "var(--accent-light)" }} /> 选择你的 AI 模型
            </h2>
            <div className="grid grid-cols-1 gap-2.5">
              {PROVIDERS.map(p => (
                <button key={p.name} onClick={() => selectProvider(p.name)}
                  className="flex items-center gap-4 p-4 rounded-xl text-left transition-all duration-200 hover:-translate-y-0.5 group"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid var(--border-subtle)",
                  }}>
                  <span className="text-2xl shrink-0">{p.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold">{p.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{p.desc}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "var(--text-muted)" }} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Configure key */}
        {step === 1 && (
          <div className="animate-fade-in">
            <button onClick={() => { setStep(0); setTestResult(null) }}
              className="flex items-center gap-1.5 text-xs mb-5 transition-colors" style={{ color: "var(--text-muted)" }}>
              <ArrowLeft className="w-3.5 h-3.5" /> 换一个模型
            </button>

            <div className="glass rounded-2xl p-5 mb-4">
              <div className="flex items-center gap-3 mb-4 pb-4 border-b" style={{ borderColor: "var(--border-subtle)" }}>
                <span className="text-2xl">{PROVIDERS.find(p => p.name === selectedProvider)?.icon || "🔧"}</span>
                <div>
                  <div className="text-sm font-semibold">{selectedProvider}</div>
                  <div className="text-xs" style={{ color: "var(--text-muted)" }}>模型：{config.model || "未设置"}</div>
                </div>
              </div>

              {testResult && (
                <div className={"mb-4 p-3.5 rounded-xl flex items-start gap-3 animate-fade-in " +
                  (testResult.success ? "bg-emerald-500/10 text-emerald-300" : "bg-red-500/10 text-red-300")}
                  style={{ border: "1px solid " + (testResult.success ? "rgba(52,211,153,0.2)" : "rgba(248,113,113,0.2)") }}>
                  {testResult.success ? <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" /> : <XCircle className="w-4 h-4 mt-0.5 shrink-0" />}
                  <div>
                    <p className="text-sm font-medium">{testResult.success ? "连接成功" : "连接失败"}</p>
                    <p className="text-xs mt-1 opacity-70">{testResult.message}</p>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                    <Globe className="w-3 h-3 inline mr-1" />API 地址
                  </label>
                  <input type="text" value={config.endpoint}
                    onChange={e => setConfig(p => ({ ...p, endpoint: e.target.value }))}
                    placeholder="https://api.deepseek.com" className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                    <Zap className="w-3 h-3 inline mr-1" />API Key
                  </label>
                  <div className="relative">
                    <input type={showKey ? "text" : "password"} value={config.apiKey}
                      onChange={e => setConfig(p => ({ ...p, apiKey: e.target.value }))}
                      placeholder={selectedProvider === "OpenAI" ? "sk-proj-..." : "sk-..."} className="input-field pr-10" />
                    <button onClick={() => setShowKey(!showKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }}>
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                    <Sparkles className="w-3 h-3 inline mr-1" />模型名称
                  </label>
                  <input type="text" value={config.model}
                    onChange={e => setConfig(p => ({ ...p, model: e.target.value }))}
                    placeholder="deepseek-chat" className="input-field" />
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={handleTest} disabled={testing || !config.endpoint || !config.apiKey}
                className="flex-1 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 btn-ghost">
                {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {testing ? "测试中..." : "测试连接"}
              </button>
              <button onClick={handleSaveAndEnter} disabled={!config.endpoint || !config.apiKey || saving}
                className="flex-1 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 btn-primary">
                {saving ? "进入中..." : "保存并开始创作"}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

