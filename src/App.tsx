import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth, type Role } from './contexts/AuthCtx'
import Landing from './pages/Landing'
import ParentAuth from './pages/ParentAuth'
import Dashboard from './pages/Dashboard'
import Admin from './pages/Admin'
import Profiles from './child/Profiles'
import Park from './child/Park'

function Guard({ role, to, children }: { role: Role; to: string; children: JSX.Element }) {
  const auth = useAuth()
  if (!auth.ready) return <p className="p-8 text-center">…</p>
  return auth.role === role ? children : <Navigate to={to} replace />
}

export default function App() {
  const { t, i18n } = useTranslation()
  return (
    <>
      <nav className="flex items-center justify-between p-3">
        <Link to="/" className="font-bold text-brand-red">🍓 {t('brand')}</Link>
        <select value={i18n.language} onChange={(e) => i18n.changeLanguage(e.target.value)} className="rounded-xl p-1">
          <option value="ar-DZ">الدارجة</option><option value="ar">العربية</option><option value="fr">Français</option>
        </select>
      </nav>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/register" element={<ParentAuth mode="register" />} />
        <Route path="/login" element={<ParentAuth mode="login" />} />
        <Route path="/parent" element={<Guard role="parent" to="/login"><Dashboard /></Guard>} />
        <Route path="/admin" element={<Guard role="admin" to="/login"><Admin /></Guard>} />
        <Route path="/play" element={<Guard role="parent" to="/login"><Profiles /></Guard>} />
        <Route path="/park/:id" element={<Guard role="parent" to="/login"><Park /></Guard>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
