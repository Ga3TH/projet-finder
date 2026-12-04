import { useEffect, useState } from 'react'
import type { FormEvent, FormEventHandler } from 'react'
import { Link } from 'react-router-dom'
import { API } from '../config'
import {
  messageErreurApi,
  type Chambre,
  type Reservation,
} from '../types'

interface EspaceHotelierPageProps {
  jeton: string | null
  hotelId: number | null
}

const categories = ['simple', 'double', 'familiale', 'suite']

function EspaceHotelierPage({ jeton, hotelId }: EspaceHotelierPageProps) {
  const [chambres, setChambres] = useState<Chambre[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [operation, setOperation] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function charger() {
      if (!jeton || !hotelId) {
        setErreur('Ce compte hôtelier n’est associé à aucun hôtel.')
        setChargement(false)
        return
      }

      setChargement(true)
      setErreur('')
      try {
        const headers = { Authorization: `Bearer ${jeton}` }
        const [reponseChambres, reponseReservations] = await Promise.all([
          fetch(`${API}/hotels/${hotelId}/chambres`, {
            headers,
            signal: controller.signal,
          }),
          fetch(`${API}/reservations/received`, {
            headers,
            signal: controller.signal,
          }),
        ])
        const [donneesChambres, donneesReservations]: unknown[] =
          await Promise.all([
            reponseChambres.json().catch(() => null),
            reponseReservations.json().catch(() => null),
          ])

        if (!reponseChambres.ok) {
          throw new Error(
            messageErreurApi(
              donneesChambres,
              `Impossible de charger les chambres (HTTP ${reponseChambres.status}).`,
            ),
          )
        }
        if (!reponseReservations.ok) {
          throw new Error(
            messageErreurApi(
              donneesReservations,
              `Impossible de charger les réservations (HTTP ${reponseReservations.status}).`,
            ),
          )
        }
        if (!Array.isArray(donneesChambres) || !Array.isArray(donneesReservations)) {
          throw new Error("L’API a renvoyé des données inattendues.")
        }

        if (!controller.signal.aborted) {
          setChambres(donneesChambres as Chambre[])
          setReservations(donneesReservations as Reservation[])
        }
      } catch (cause) {
        if (!controller.signal.aborted) {
          setErreur(
            cause instanceof TypeError
              ? `Impossible de joindre l’API à ${API}.`
              : cause instanceof Error
                ? cause.message
                : 'Une erreur inattendue empêche le chargement.',
          )
        }
      } finally {
        if (!controller.signal.aborted) setChargement(false)
      }
    }

    void charger()
    return () => controller.abort()
  }, [hotelId, jeton, version])

  const creerChambre: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault()
    if (!jeton || operation) return
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    setOperation('creation')
    setErreur('')

    try {
      const reponse = await fetch(`${API}/chambres`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jeton}`,
        },
        body: JSON.stringify({
          numero: Number(form.get('numero')),
          categorie: form.get('categorie'),
          capacite: Number(form.get('capacite')),
          prixNuit: Number(form.get('prixNuit')),
          description: String(form.get('description') ?? ''),
        }),
      })
      const donnees: unknown = await reponse.json().catch(() => null)
      if (!reponse.ok) {
        throw new Error(
          messageErreurApi(donnees, `Création refusée (HTTP ${reponse.status}).`),
        )
      }
      formElement.reset()
      setVersion((valeur) => valeur + 1)
    } catch (cause) {
      setErreur(
        cause instanceof Error ? cause.message : 'La création a échoué.',
      )
    } finally {
      setOperation('')
    }
  }

  const modifierChambre = async (
    event: FormEvent<HTMLFormElement>,
    chambreId: number,
  ) => {
    event.preventDefault()
    if (!jeton || operation) return
    const form = new FormData(event.currentTarget)
    setOperation(`chambre-${chambreId}`)
    setErreur('')

    try {
      const reponse = await fetch(`${API}/chambres/${chambreId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jeton}`,
        },
        body: JSON.stringify({
          numero: Number(form.get('numero')),
          categorie: form.get('categorie'),
          capacite: Number(form.get('capacite')),
          prixNuit: Number(form.get('prixNuit')),
          description: String(form.get('description') ?? ''),
          disponible: form.get('disponible') === 'on',
        }),
      })
      const donnees: unknown = await reponse.json().catch(() => null)
      if (!reponse.ok) {
        throw new Error(
          messageErreurApi(donnees, `Modification refusée (HTTP ${reponse.status}).`),
        )
      }
      setVersion((valeur) => valeur + 1)
    } catch (cause) {
      setErreur(
        cause instanceof Error ? cause.message : 'La modification a échoué.',
      )
    } finally {
      setOperation('')
    }
  }

  const supprimerChambre = async (chambreId: number) => {
    if (!jeton || operation) return
    setOperation(`chambre-${chambreId}`)
    setErreur('')
    try {
      const reponse = await fetch(`${API}/chambres/${chambreId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${jeton}` },
      })
      const donnees: unknown = await reponse.json().catch(() => null)
      if (!reponse.ok) {
        throw new Error(
          messageErreurApi(donnees, `Suppression refusée (HTTP ${reponse.status}).`),
        )
      }
      setVersion((valeur) => valeur + 1)
    } catch (cause) {
      setErreur(
        cause instanceof TypeError
          ? `Impossible de joindre l’API à ${API}.`
          : cause instanceof Error
            ? cause.message
            : 'La suppression a échoué.',
      )
    } finally {
      setOperation('')
    }
  }

  const traiterReservation = async (
    reservationId: number,
    statut: 'confirmee' | 'refusee',
  ) => {
    if (!jeton || operation) return
    setOperation(`reservation-${reservationId}`)
    setErreur('')
    try {
      const reponse = await fetch(`${API}/reservations/${reservationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jeton}`,
        },
        body: JSON.stringify({ statut }),
      })
      const donnees: unknown = await reponse.json().catch(() => null)
      if (!reponse.ok) {
        throw new Error(
          messageErreurApi(donnees, `Mise à jour refusée (HTTP ${reponse.status}).`),
        )
      }
      setVersion((valeur) => valeur + 1)
    } catch (cause) {
      setErreur(
        cause instanceof TypeError
          ? `Impossible de joindre l’API à ${API}.`
          : cause instanceof Error
            ? cause.message
            : 'La mise à jour a échoué.',
      )
    } finally {
      setOperation('')
    }
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Espace hôtelier</h1>
        <Link to="/recherche" className="lien-accent">
          Voir la recherche
        </Link>
      </header>

      {chargement && <p role="status" className="info-etat">Chargement de votre espace…</p>}
      {erreur && (
        <p role="alert" className="alerte">
          {erreur}
        </p>
      )}

      <section className="space-y-4">
        <h2 className="border-l-4 border-amber-400 pl-3 text-xl font-semibold">Ajouter une chambre</h2>
        <form
          onSubmit={creerChambre}
          className="carte grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Numéro
            <input name="numero" type="number" min="1" required className="champ" />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Catégorie
            <select name="categorie" required className="champ">
              {categories.map((categorie) => <option key={categorie}>{categorie}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Capacité
            <input name="capacite" type="number" min="1" required className="champ" />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Prix par nuit (€)
            <input name="prixNuit" type="number" min="0" required className="champ" />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-300 sm:col-span-2">
            Description
            <input name="description" maxLength={500} className="champ" />
          </label>
          <button
            type="submit"
            disabled={operation !== ''}
            className="btn-primaire"
          >
            {operation === 'creation' ? 'Création…' : 'Ajouter la chambre'}
          </button>
        </form>
      </section>

      {!chargement && !erreur && (
        <>
          <section className="space-y-4">
            <h2 className="border-l-4 border-amber-400 pl-3 text-xl font-semibold">Chambres ({chambres.length})</h2>
            {chambres.length === 0 ? (
              <p className="info-etat">Aucune chambre pour cet hôtel.</p>
            ) : (
              <ul className="grid gap-4 lg:grid-cols-2">
                {chambres.map((chambre) => (
                  <li key={chambre.id} className="carte p-4">
                    <h3 className="font-semibold">Chambre {chambre.numero} — {chambre.categorie}</h3>
                    <p className="mb-3 text-sm text-slate-300">
                      {chambre.capacite} personne(s), {chambre.prixNuit} € / nuit
                      {' · '}{chambre.disponible ? 'Publiée' : 'Masquée'}
                    </p>
                    <details>
                      <summary className="cursor-pointer rounded text-sm font-medium text-amber-300 hover:text-amber-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">Modifier</summary>
                      <form
                        onSubmit={(event) => void modifierChambre(event, chambre.id)}
                        className="mt-3 grid gap-3 sm:grid-cols-2"
                      >
                        <label className="text-sm text-slate-300">
                          Numéro
                          <input name="numero" type="number" min="1" required defaultValue={chambre.numero} className="mt-1 champ" />
                        </label>
                        <label className="text-sm text-slate-300">
                          Catégorie
                          <select name="categorie" defaultValue={chambre.categorie} className="mt-1 champ">
                            {categories.map((categorie) => <option key={categorie}>{categorie}</option>)}
                          </select>
                        </label>
                        <label className="text-sm text-slate-300">
                          Capacité
                          <input name="capacite" type="number" min="1" required defaultValue={chambre.capacite} className="mt-1 champ" />
                        </label>
                        <label className="text-sm text-slate-300">
                          Prix par nuit (€)
                          <input name="prixNuit" type="number" min="0" required defaultValue={chambre.prixNuit} className="mt-1 champ" />
                        </label>
                        <label className="text-sm text-slate-300 sm:col-span-2">
                          Description
                          <input name="description" defaultValue={chambre.description} className="mt-1 champ" />
                        </label>
                        <label className="flex items-center gap-2 text-sm text-slate-300">
                          <input type="checkbox" name="disponible" defaultChecked={chambre.disponible} />
                          Chambre publiée
                        </label>
                        <button
                          type="submit"
                          disabled={operation !== ''}
                          className="btn-secondaire border-amber-400/60 text-amber-200"
                        >
                          Enregistrer
                        </button>
                      </form>
                    </details>
                    <button
                      type="button"
                      disabled={operation !== ''}
                      onClick={() => void supprimerChambre(chambre.id)}
                      className="btn-danger mt-3"
                    >
                      {operation === `chambre-${chambre.id}` ? 'Suppression…' : 'Supprimer'}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="border-l-4 border-amber-400 pl-3 text-xl font-semibold">Demandes de réservation ({reservations.length})</h2>
            {reservations.length === 0 ? (
              <p className="info-etat">Aucune réservation reçue.</p>
            ) : (
              <ul className="space-y-3">
                {reservations.map((reservation) => (
                  <li key={reservation.id} className="carte flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <p className="font-semibold">
                        Chambre {reservation.chambre?.numero ?? reservation.chambreId}
                        {' · '}{reservation.nbPersonnes} personne(s)
                      </p>
                      <p className="text-sm text-slate-300">
                        {reservation.dateDebut.slice(0, 10)} au {reservation.dateFin.slice(0, 10)}
                        {' · '}{reservation.statut.replace('_', ' ')}
                      </p>
                      {reservation.demandeSpeciale && (
                        <p className="mt-1 text-sm text-slate-300">
                          Demande : {reservation.demandeSpeciale}
                        </p>
                      )}
                    </div>
                    {reservation.statut === 'en_attente' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={operation !== ''}
                          onClick={() => void traiterReservation(reservation.id, 'confirmee')}
                          className="btn-succes"
                        >
                          Confirmer
                        </button>
                        <button
                          type="button"
                          disabled={operation !== ''}
                          onClick={() => void traiterReservation(reservation.id, 'refusee')}
                          className="btn-refus"
                        >
                          Refuser
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  )
}

export default EspaceHotelierPage
