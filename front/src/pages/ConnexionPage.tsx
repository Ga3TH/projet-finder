import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import type { ChangeEvent, FormEventHandler } from 'react'
import { API } from '../config'
import {
  estReponseConnexion,
  messageErreurApi,
  type ComptePublic,
} from '../types'

interface ConnexionPageProps {
  jeton: string | null
  onConnexion: (jeton: string, compte: ComptePublic) => void
}

function ConnexionPage({ jeton, onConnexion }: ConnexionPageProps) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  if (jeton) {
    return <Navigate to="/mes-reservations" replace />
  }

  const changerEmail = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value)
  }
  const changerMotDePasse = (event: ChangeEvent<HTMLInputElement>) => {
    setMotDePasse(event.target.value)
  }

  const handleSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault()
    setErreur('')

    if (!email.trim() || !motDePasse.trim()) {
      setErreur('Renseignez un email et un mot de passe.')
      return
    }

    setChargement(true)

    try {
      const reponse = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          motDePasse,
        }),
      })

      const donnees: unknown = await reponse.json().catch(() => null)

      if (!reponse.ok) {
        throw new Error(messageErreurApi(donnees, 'Identifiants invalides.'))
      }

      if (!estReponseConnexion(donnees)) {
        throw new Error("La réponse de l'API ne contient pas de jeton.")
      }

      onConnexion(donnees.token, donnees.compte)
      navigate('/recherche', { replace: true })
    } catch (erreurRecue) {
      setErreur(
        erreurRecue instanceof Error
          ? erreurRecue.message
          : 'La connexion a échoué.',
      )
    } finally {
      setChargement(false)
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <div className="carte p-6">
        <h1 className="mb-6 text-2xl font-bold">Connexion</h1>

        <p className="mb-4 text-sm text-slate-300">
          Exemple voyageur : <strong>a.morel@mail.example</strong> /{' '}
          <strong>Voyage-2026!</strong>
        </p>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm text-slate-300">
            Email
            <input
              type="email"
              value={email}
              onChange={changerEmail}
              className="mt-1 w-full champ"
              placeholder="a.morel@mail.example"
            />
          </label>

          <label className="block text-sm text-slate-300">
            Mot de passe
            <input
              type="password"
              value={motDePasse}
              onChange={changerMotDePasse}
              className="mt-1 w-full champ"
              placeholder="Voyage-2026!"
            />
          </label>

          {erreur && (
            <p role="alert" className="text-sm text-red-300">
              {erreur}
            </p>
          )}

          <button
            type="submit"
            disabled={chargement}
            className="btn-primaire w-full"
          >
            {chargement ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
      </div>
    </main>
  )
}

export default ConnexionPage
