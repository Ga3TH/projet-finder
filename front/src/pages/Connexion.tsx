// src/pages/Connexion.tsx : POST /auth/login, puis le jeton est rangé en mémoire
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API, messageErreur } from '../config'
import { setJeton } from '../auth'
import type { Utilisateur } from '../types'

type Props = { onConnexion: (utilisateur: Utilisateur) => void }

export default function Connexion({ onConnexion }: Props) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)

  async function seConnecter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErreur(null)
    setEnvoi(true)
    try {
      const reponse = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, motDePasse }),
      })
      if (!reponse.ok) throw new Error(await messageErreur(reponse))
      const { token, compte }: { token: string; compte: Utilisateur } = await reponse.json()
      setJeton(token)
      onConnexion(compte)
      navigate('/recherche')
    } catch (cause) {
      setErreur(cause instanceof TypeError ? 'Service indisponible, réessayez plus tard.' : (cause as Error).message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <form onSubmit={seConnecter} className="carte space-y-4">
        <h1 className="text-2xl font-bold">Connexion</h1>
        <p className="text-sm text-slate-300">
          Exemple : <strong>a.morel@mail.example</strong> / <strong>Voyage-2026!</strong>
        </p>
        <label className="etiquette">
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="champ" />
        </label>
        <label className="etiquette">
          Mot de passe
          <input type="password" required value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} className="champ" />
        </label>
        {erreur && <p role="alert" className="alerte">{erreur}</p>}
        <button type="submit" disabled={envoi} className="btn-primaire w-full">
          {envoi ? 'Connexion…' : 'Se connecter'}
        </button>
        <p className="text-sm text-slate-300">
          Pas encore de compte ? <Link to="/inscription" className="lien-accent">S'inscrire</Link>
        </p>
      </form>
    </main>
  )
}
