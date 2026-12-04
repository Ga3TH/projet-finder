import { useState } from 'react'
import type { FormEventHandler } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API } from '../config'
import { messageErreurApi } from '../types'

function InscriptionPage() {
  const navigate = useNavigate()
  const [nom, setNom] = useState('')
  const [prenom, setPrenom] = useState('')
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [telephone, setTelephone] = useState('')
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')

  const inscrire: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault()
    setErreur('')
    setChargement(true)

    try {
      const reponse = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom,
          prenom,
          email: email.trim(),
          motDePasse,
          ...(telephone.trim() ? { telephone: telephone.trim() } : {}),
        }),
      })
      const donnees: unknown = await reponse.json().catch(() => null)

      if (!reponse.ok) {
        throw new Error(
          messageErreurApi(
            donnees,
            `L’inscription a échoué (HTTP ${reponse.status}).`,
          ),
        )
      }

      navigate('/connexion', { replace: true })
    } catch (cause) {
      setErreur(
        cause instanceof TypeError
          ? `Impossible de joindre l’API à ${API}.`
          : cause instanceof Error
            ? cause.message
            : 'Une erreur inattendue empêche l’inscription.',
      )
    } finally {
      setChargement(false)
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <div className="carte p-6">
        <h1 className="mb-6 text-2xl font-bold">Créer un compte voyageur</h1>
        <form className="space-y-4" onSubmit={inscrire}>
          <label className="block text-sm text-slate-300">
            Nom
            <input
              required
              value={nom}
              onChange={(event) => setNom(event.target.value)}
              className="mt-1 champ"
            />
          </label>
          <label className="block text-sm text-slate-300">
            Prénom
            <input
              required
              value={prenom}
              onChange={(event) => setPrenom(event.target.value)}
              className="mt-1 champ"
            />
          </label>
          <label className="block text-sm text-slate-300">
            Email
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 champ"
            />
          </label>
          <label className="block text-sm text-slate-300">
            Mot de passe
            <input
              required
              type="password"
              minLength={8}
              autoComplete="new-password"
              value={motDePasse}
              onChange={(event) => setMotDePasse(event.target.value)}
              className="mt-1 champ"
            />
          </label>
          <label className="block text-sm text-slate-300">
            Téléphone (facultatif)
            <input
              type="tel"
              value={telephone}
              onChange={(event) => setTelephone(event.target.value)}
              className="mt-1 champ"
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
            {chargement ? 'Inscription…' : 'Créer mon compte'}
          </button>
        </form>
        <p className="mt-4 text-sm text-slate-300">
          Déjà inscrit ?{' '}
          <Link to="/connexion" className="lien-accent">
            Se connecter
          </Link>
        </p>
      </div>
    </main>
  )
}

export default InscriptionPage
