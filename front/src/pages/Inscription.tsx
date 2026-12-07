// src/pages/Inscription.tsx : POST /auth/register (le compte est actif aussitôt), puis direction la connexion
import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API, messageErreur } from '../config'

const vide = { nom: '', prenom: '', email: '', motDePasse: '', telephone: '' }

export default function Inscription() {
  const navigate = useNavigate()
  const [champs, setChamps] = useState(vide)
  const [erreur, setErreur] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)

  // un seul state pour tous les champs : la clé est le name du champ
  const changer = (e: ChangeEvent<HTMLInputElement>) => setChamps({ ...champs, [e.target.name]: e.target.value })

  async function inscrire(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErreur(null)
    setEnvoi(true)
    try {
      const { telephone, ...obligatoires } = champs
      const reponse = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(telephone ? champs : obligatoires), // téléphone facultatif
      })
      if (!reponse.ok) throw new Error(await messageErreur(reponse))
      navigate('/connexion')
    } catch (cause) {
      setErreur(cause instanceof TypeError ? 'Service indisponible, réessayez plus tard.' : (cause as Error).message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <form onSubmit={inscrire} className="carte space-y-4">
        <h1 className="text-2xl font-bold">Créer un compte voyageur</h1>
        <label className="etiquette">
          Nom
          <input name="nom" required value={champs.nom} onChange={changer} className="champ" />
        </label>
        <label className="etiquette">
          Prénom
          <input name="prenom" required value={champs.prenom} onChange={changer} className="champ" />
        </label>
        <label className="etiquette">
          Email
          <input name="email" type="email" required value={champs.email} onChange={changer} className="champ" />
        </label>
        <label className="etiquette">
          Mot de passe (8 caractères au moins)
          <input name="motDePasse" type="password" required minLength={8} value={champs.motDePasse} onChange={changer} className="champ" />
        </label>
        <label className="etiquette">
          Téléphone (facultatif)
          <input name="telephone" type="tel" value={champs.telephone} onChange={changer} className="champ" />
        </label>
        {erreur && <p role="alert" className="alerte">{erreur}</p>}
        <button type="submit" disabled={envoi} className="btn-primaire w-full">
          {envoi ? 'Inscription…' : 'Créer mon compte'}
        </button>
        <p className="text-sm text-slate-300">
          Déjà inscrit ? <Link to="/connexion" className="lien-accent">Se connecter</Link>
        </p>
      </form>
    </main>
  )
}
