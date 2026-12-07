// src/pages/EspaceHotelier.tsx : les chambres de SON hôtel (créer, modifier, retirer) et les réservations reçues
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { API, dateFr, messageErreur } from '../config'
import { enteteAuth } from '../auth'
import type { Chambre, Reservation } from '../types'

const CATEGORIES = ['simple', 'double', 'familiale', 'suite']

// Lit un formulaire de chambre et le met à la forme que l'API valide (nombres compris)
function lireChambre(formulaire: HTMLFormElement) {
  const f = new FormData(formulaire)
  return {
    numero: String(f.get('numero')),
    categorie: String(f.get('categorie')),
    capacite: Number(f.get('capacite')),
    prixNuit: Number(f.get('prixNuit')),
    description: String(f.get('description')),
    disponible: f.get('disponible') === 'on',
  }
}

export default function EspaceHotelier({ hotelId }: { hotelId: number | null }) {
  const [chambres, setChambres] = useState<Chambre[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [erreur, setErreur] = useState<string | null>(null)
  const [occupe, setOccupe] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let annule = false
    async function charger() {
      try {
        const [repChambres, repReservations] = await Promise.all([
          fetch(`${API}/hotels/${hotelId}/chambres`),
          fetch(`${API}/reservations/received`, { headers: enteteAuth() }),
        ])
        if (!repChambres.ok) throw new Error(await messageErreur(repChambres))
        if (!repReservations.ok) throw new Error(await messageErreur(repReservations))
        const [c, r]: [Chambre[], Reservation[]] = [await repChambres.json(), await repReservations.json()]
        if (!annule) {
          setChambres(c)
          setReservations(r)
        }
      } catch (cause) {
        if (!annule) setErreur(cause instanceof TypeError ? 'Service indisponible, réessayez plus tard.' : (cause as Error).message)
      }
    }
    charger()
    return () => {
      annule = true
    }
  }, [hotelId, version])

  // Toutes les écritures de la page passent ici : jeton, corps JSON, erreur affichée, puis la liste relue
  async function envoyer(methode: string, chemin: string, corps?: object) {
    setOccupe(true)
    setErreur(null)
    try {
      const reponse = await fetch(`${API}${chemin}`, {
        method: methode,
        headers: { 'Content-Type': 'application/json', ...enteteAuth() },
        body: corps ? JSON.stringify(corps) : undefined,
      })
      if (!reponse.ok) setErreur(await messageErreur(reponse))
      setVersion((v) => v + 1)
      return reponse.ok
    } catch {
      setErreur('Service indisponible, réessayez plus tard.')
      return false
    } finally {
      setOccupe(false)
    }
  }

  async function creer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formulaire = e.currentTarget
    if (await envoyer('POST', '/chambres', lireChambre(formulaire))) formulaire.reset()
  }

  function modifier(e: FormEvent<HTMLFormElement>, id: number) {
    e.preventDefault()
    envoyer('PATCH', `/chambres/${id}`, lireChambre(e.currentTarget))
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <h1 className="text-3xl font-bold">Espace hôtelier</h1>
      {erreur && <p role="alert" className="alerte">{erreur}</p>}

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Réservations reçues ({reservations.length})</h2>
        {reservations.length === 0 && <p className="info-etat">Aucune réservation reçue.</p>}
        <ul className="space-y-3">
          {reservations.map((r) => (
            <li key={r.id} className="carte flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">
                  Chambre {r.chambre.numero} · {r.voyageur?.prenom} {r.voyageur?.nom} · {r.nbPersonnes} pers.
                </p>
                <p className="text-sm text-slate-300">
                  du {dateFr(r.dateArrivee)} au {dateFr(r.dateDepart)} — <strong>{r.statut.replace('_', ' ')}</strong>
                </p>
                {r.demandeSpeciale && <p className="text-sm text-slate-300">Demande : {r.demandeSpeciale}</p>}
              </div>
              {r.statut === 'en_attente' && (
                <div className="flex gap-2">
                  <button type="button" disabled={occupe} onClick={() => envoyer('PATCH', `/reservations/${r.id}`, { statut: 'confirmee' })} className="btn-succes">Confirmer</button>
                  <button type="button" disabled={occupe} onClick={() => envoyer('PATCH', `/reservations/${r.id}`, { statut: 'refusee' })} className="btn-refus">Refuser</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Ajouter une chambre</h2>
        <form onSubmit={creer} className="carte grid gap-3 sm:grid-cols-3">
          <ChampsChambre />
          <button type="submit" disabled={occupe} className="btn-primaire">Ajouter</button>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Mes chambres ({chambres.length})</h2>
        <ul className="grid gap-4 lg:grid-cols-2">
          {chambres.map((c) => (
            <li key={c.id} className="carte">
              <p className="font-semibold">Chambre {c.numero} — {c.categorie}</p>
              <p className="text-sm text-slate-300">
                {c.capacite} pers., {c.prixNuit} € la nuit · {c.disponible ? 'publiée' : 'masquée'}
              </p>
              <details className="mt-2">
                <summary className="cursor-pointer text-sm text-amber-300">Modifier</summary>
                <form onSubmit={(e) => modifier(e, c.id)} className="mt-3 grid gap-3 sm:grid-cols-2">
                  <ChampsChambre chambre={c} />
                  <button type="submit" disabled={occupe} className="btn-secondaire">Enregistrer</button>
                </form>
              </details>
              <button type="button" disabled={occupe} onClick={() => envoyer('DELETE', `/chambres/${c.id}`)} className="btn-danger mt-3">Retirer</button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

// Les champs d'une chambre, vides pour l'ajout ou préremplis pour la modification
function ChampsChambre({ chambre }: { chambre?: Chambre }) {
  return (
    <>
      <label className="etiquette">
        Numéro
        <input name="numero" required defaultValue={chambre?.numero} className="champ" />
      </label>
      <label className="etiquette">
        Catégorie
        <select name="categorie" defaultValue={chambre?.categorie} className="champ">
          {CATEGORIES.map((cat) => <option key={cat}>{cat}</option>)}
        </select>
      </label>
      <label className="etiquette">
        Capacité
        <input name="capacite" type="number" min="1" max="10" required defaultValue={chambre?.capacite} className="champ" />
      </label>
      <label className="etiquette">
        Prix par nuit (€)
        <input name="prixNuit" type="number" min="1" required defaultValue={chambre?.prixNuit} className="champ" />
      </label>
      <label className="etiquette sm:col-span-2">
        Description
        <input name="description" defaultValue={chambre?.description} className="champ" />
      </label>
      <label className="flex items-center gap-2 text-sm text-slate-300">
        <input name="disponible" type="checkbox" defaultChecked={chambre?.disponible ?? true} />
        Publiée
      </label>
    </>
  )
}
