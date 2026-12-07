// src/App.tsx : le menu, le routeur et l'état « connecté »
import { startTransition, useState } from 'react'
import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { API } from './config'
import { enteteAuth, jeton, setJeton } from './auth'
import type { Utilisateur } from './types'
import Recherche from './pages/Recherche'
import Connexion from './pages/Connexion'
import Inscription from './pages/Inscription'
import Reservation from './pages/Reservation'
import MesReservations from './pages/MesReservations'
import EspaceHotelier from './pages/EspaceHotelier'
import PageIntrouvable from './pages/PageIntrouvable'

const classeLien = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 transition ${
    isActive ? 'bg-amber-400/15 text-amber-300' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
  }`

// Confort d'affichage seulement : la vraie protection est le middleware de l'API
function RouteProtegee({ role, utilisateur, children }: { role: Utilisateur['role']; utilisateur: Utilisateur | null; children: ReactNode }) {
  if (!jeton()) return <Navigate to="/connexion" replace />
  if (utilisateur?.role !== role) return <Navigate to="/recherche" replace />
  return children
}

function App() {
  const navigate = useNavigate()
  // Le jeton n'est pas un state (React ne le voit pas changer) : c'est l'utilisateur connecté qui redessine le menu
  const [utilisateur, setUtilisateur] = useState<Utilisateur | null>(null)

  async function deconnecter() {
    await fetch(`${API}/auth/logout`, { method: 'POST', headers: enteteAuth() }).catch(() => {})
    // oublier le jeton et naviguer dans la même transition : la page protégée ne se redessine pas sans jeton
    startTransition(() => {
      setJeton(null)
      setUtilisateur(null)
      navigate('/recherche', { replace: true })
    })
  }

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 text-sm font-medium">
          <div className="flex flex-wrap gap-1">
            <span className="mr-3 self-center text-lg font-bold text-amber-300">Finder</span>
            <NavLink to="/recherche" className={classeLien}>Recherche</NavLink>
            {utilisateur?.role === 'voyageur' && <NavLink to="/mes-reservations" className={classeLien}>Mes réservations</NavLink>}
            {utilisateur?.role === 'hotelier' && <NavLink to="/espace-hotelier" className={classeLien}>Espace hôtelier</NavLink>}
            {!utilisateur && <NavLink to="/inscription" className={classeLien}>Inscription</NavLink>}
          </div>
          {utilisateur ? (
            <button type="button" onClick={deconnecter} className="btn-secondaire">Déconnexion</button>
          ) : (
            <NavLink to="/connexion" className={classeLien}>Connexion</NavLink>
          )}
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Navigate to="/recherche" replace />} />
        <Route path="/recherche" element={<Recherche />} />
        <Route path="/connexion" element={<Connexion onConnexion={setUtilisateur} />} />
        <Route path="/inscription" element={<Inscription />} />
        <Route
          path="/reserver/:id"
          element={<RouteProtegee role="voyageur" utilisateur={utilisateur}><Reservation /></RouteProtegee>}
        />
        <Route
          path="/mes-reservations"
          element={<RouteProtegee role="voyageur" utilisateur={utilisateur}><MesReservations /></RouteProtegee>}
        />
        <Route
          path="/espace-hotelier"
          element={<RouteProtegee role="hotelier" utilisateur={utilisateur}><EspaceHotelier hotelId={utilisateur?.hotelId ?? null} /></RouteProtegee>}
        />
        <Route path="*" element={<PageIntrouvable />} />
      </Routes>
    </>
  )
}

export default function Racine() {
  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  )
}
