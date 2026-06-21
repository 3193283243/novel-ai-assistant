import { Loader2, CheckCircle2, XCircle } from "lucide-react"

export interface ProgressStep {
  label: string
  status: "pending" | "running" | "done" | "error"
  detail?: string
}

interface ProgressModalProps {
  title: string
  steps: ProgressStep[]
  onClose?: () => void
  error?: string | null
}

export default function ProgressModal({ title, steps, onClose, error }: ProgressModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6" style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}>
      <div className="glass rounded-2xl p-6 w-full max-w-md animate-scale-in">
        <h3 className="font-semibold text-sm mb-5 flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" style={{ color: "var(--accent)" }} />
          {title}
        </h3>

        <div className="space-y-3">
          {steps.map((step, i) => {
            let icon = null
            if (step.status === "done") icon = <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            else if (step.status === "error") icon = <XCircle className="w-4 h-4 text-red-400 shrink-0" />
            else if (step.status === "running") icon = <Loader2 className="w-4 h-4 animate-spin shrink-0" style={{ color: "var(--accent)" }} />
            else icon = <div className="w-4 h-4 rounded-full shrink-0" style={{ background: "rgba(255,255,255,0.08)" }} />

            return (
              <div key={i} className="flex items-start gap-3" style={{ opacity: step.status === "pending" ? 0.4 : 1 }}>
                {icon}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium" style={{ color: step.status === "error" ? "#fca5a5" : "var(--text-primary)" }}>
                    {step.label}
                  </div>
                  {step.detail && (
                    <div className="text-xs mt-0.5 truncate" style={{ color: "var(--text-muted)" }}>{step.detail}</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl text-xs leading-relaxed" style={{ background: "rgba(239,68,68,0.1)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.15)" }}>
            {error}
          </div>
        )}

        {onClose && (steps.every(s => s.status === "done") || error) && (
          <button onClick={onClose}
            className="mt-5 w-full py-2.5 rounded-xl text-sm font-medium btn-primary">
            {error ? "关闭" : "完成"}
          </button>
        )}
      </div>
    </div>
  )
}
