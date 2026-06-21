import { useState, useEffect } from "react"
import { HashRouter, Routes, Route } from "react-router-dom"
import { loadApiConfig } from "./store/appStore"
import Layout from "./Layout"
import SettingsPage from "./pages/SettingsPage"
import HomePage from "./pages/HomePage"
import IdeasPage from "./pages/IdeasPage"
import CreatePage from "./pages/CreatePage"
import ContinuePage from "./pages/ContinuePage"
import DetectPage from "./pages/DetectPage"
import ProjectsPage from "./pages/ProjectsPage"
import ToolsPage from "./pages/ToolsPage"
import ProjectDetailPage from "./pages/ProjectDetailPage"
import CharacterEditorPage from "./pages/CharacterEditorPage"
import WorldEditorPage from "./pages/WorldEditorPage"
import DeaifyRulesPage from "./pages/DeaifyRulesPage"
import HotTrendsPage from "./pages/HotTrendsPage"

export default function App() {
  const [configured, setConfigured] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const config = loadApiConfig()
    if (config?.endpoint && config?.apiKey) {
      setConfigured(true)
    }
    setChecking(false)
  }, [])

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: "var(--bg-deep)" }}>
        <div className="bg-glow" />
        <div className="relative z-10 text-center">
          <div className="text-5xl mb-4">✨</div>
          <div className="w-8 h-8 border-2 rounded-full animate-spin mx-auto"
            style={{ borderColor: "var(--accent)", borderTopColor: "transparent" }} />
        </div>
      </div>
    )
  }

  return (
    <HashRouter>
      <Routes>
        {configured ? (
          <Route path="/*" element={
            <Layout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/ideas" element={<IdeasPage />} />
                <Route path="/create" element={<CreatePage />} />
                <Route path="/continue" element={<ContinuePage />} />
                <Route path="/detect" element={<DetectPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/tools" element={<ToolsPage />} />
                <Route path="/project/:projectId" element={<ProjectDetailPage />} />
                <Route path="/project/:projectId/characters" element={<CharacterEditorPage />} />
                <Route path="/project/:projectId/world" element={<WorldEditorPage />} />
                <Route path="/deaify-rules" element={<DeaifyRulesPage />} />
                <Route path="/hot-trends" element={<HotTrendsPage />} />
              </Routes>
            </Layout>
          } />
        ) : (
          <Route path="/*" element={<SettingsPage onConnected={() => setConfigured(true)} />} />
        )}
      </Routes>
    </HashRouter>
  )
}
