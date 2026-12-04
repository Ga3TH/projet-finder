import { startTransition, useCallback, useState } from 'react'
import type { MouseEventHandler, ReactNode } from 'react'
import {
  BrowserRouter,
  NavLink,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom'
import { API } from './config'
import AccueilPage from './pages/AccueilPage'
import ConnexionPage from './pages/ConnexionPage'
import InscriptionPage from './pages/InscriptionPage'
import EspaceHotelierPage from './pages/EspaceHotelierPage'
import MesReservationsPage from './pages/MesReservationsPage'
import PageIntrouvable from './pages/PageIntrouvable'
import ReservationPage from './pages/ReservationPage'
import type { ComptePublic } from './types'

const classeLien = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
    isActive
      ? 'bg-amber-400/15 text-amber-300 underline decoration-amber-400 decoration-2 underline-offset-8'
      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
  }`

interface RouteProtegeeProps {
  jeton: string | null
  role: ComptePublic['role'] | null
  roleRequis?: ComptePublic['role']
  children: ReactNode
}

function RouteProtegee({
  jeton,
  role,
  roleRequis,
  children,
}: RouteProtegeeProps) {
  if (!jeton) {
    return <Navigate to="/connexion" replace />
  }
  if (roleRequis && role !== roleRequis) {
    return <Navigate to="/recherche" replace />
  }

  return children
}

function App() {
  const navigate = useNavigate()
  const [jeton, setJeton] = useState<string | null>(null)
  const [compte, setCompte] = useState<ComptePublic | null>(null)

  const oublierJeton = useCallback((nouveauJeton: string | null) => {
    setJeton(nouveauJeton)
    if (!nouveauJeton) setCompte(null)
  }, [])

  const connecter = useCallback(
    (nouveauJeton: string, nouveauCompte: ComptePublic) => {
      setJeton(nouveauJeton)
      setCompte(nouveauCompte)
    },
    [],
  )

  const deconnecter: MouseEventHandler<HTMLButtonElement> = async () => {
    try {
      await fetch(`${API}/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${jeton}` },
      })
    } catch {
      // l'API est injoignable : on oublie quand même le jeton côté front
    }

    startTransition(() => {
      oublierJeton(null)
      navigate('/recherche', { replace: true })
    })
  }

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <div className="flex flex-wrap items-center gap-1 text-sm font-medium text-slate-300">
            <NavLink to="/recherche" className={classeLien}>
              Recherche
            </NavLink>
            {jeton && compte?.role === 'voyageur' && (
              <NavLink to="/mes-reservations" className={classeLien}>
                Mes réservations
              </NavLink>
            )}
            {jeton && compte?.role === 'hotelier' && (
              <NavLink to="/espace-hotelier" className={classeLien}>
                Espace hôtelier
              </NavLink>
            )}
            {!jeton && (
              <NavLink to="/inscription" className={classeLien}>
                Inscription
              </NavLink>
            )}
          </div>

          {jeton ? (
            <button
              type="button"
              onClick={deconnecter}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            >
              Déconnexion
            </button>
          ) : (
            <NavLink to="/connexion" className={classeLien}>
              Connexion
            </NavLink>
          )}
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Navigate to="/recherche" replace />} />
        <Route path="/recherche" element={<AccueilPage />} />
        <Route
          path="/connexion"
          element={
            <ConnexionPage jeton={jeton} onConnexion={connecter} />
          }
        />
        <Route path="/inscription" element={<InscriptionPage />} />
        <Route
          path="/reserver/:id"
          element={
            <RouteProtegee
              jeton={jeton}
              role={compte?.role ?? null}
              roleRequis="voyageur"
            >
              <ReservationPage
                jeton={jeton}
                onJetonInvalide={oublierJeton}
              />
            </RouteProtegee>
          }
        />
        <Route
          path="/mes-reservations"
          element={
            <RouteProtegee
              jeton={jeton}
              role={compte?.role ?? null}
              roleRequis="voyageur"
            >
              <MesReservationsPage
                jeton={jeton}
                onJetonInvalide={oublierJeton}
              />
            </RouteProtegee>
          }
        />
        <Route
          path="/espace-hotelier"
          element={
            <RouteProtegee
              jeton={jeton}
              role={compte?.role ?? null}
              roleRequis="hotelier"
            >
              <EspaceHotelierPage
                jeton={jeton}
                hotelId={compte?.hotelId ?? null}
              />
            </RouteProtegee>
          }
        />
        <Route path="*" element={<PageIntrouvable />} />
      </Routes>
    </>
  )
}

export default function RootApp() {
  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  )
}
