import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { MouseEventHandler } from 'react'
import { API } from '../config'
import {
  messageErreurApi,
  type Reservation,
  type StatutReservation,
} from '../types'

function formaterDate(valeur: string) {
  const date = new Date(valeur)
  if (Number.isNaN(date.getTime())) {
    return 'Date inconnue'
  }

  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'short',
    timeZone: 'UTC',
  }).format(date)
}

const libellesStatut: Record<StatutReservation, string> = {
  en_attente: 'En attente',
  confirmee: 'Confirmée',
  refusee: 'Refusée',
  annulee: 'Annulée',
}
const classesStatut: Record<StatutReservation, string> = {
  en_attente: 'border-amber-400/50 bg-amber-400/10 text-amber-300',
  confirmee: 'border-emerald-400/50 bg-emerald-400/10 text-emerald-300',
  refusee: 'border-red-400/50 bg-red-400/10 text-red-300',
  annulee: 'border-slate-500/60 bg-slate-500/10 text-slate-300',
}

interface MesReservationsPageProps {
  jeton: string | null
  onJetonInvalide: (jeton: string | null) => void
}

function MesReservationsPage({
  jeton,
  onJetonInvalide,
}: MesReservationsPageProps) {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [erreurAnnulation, setErreurAnnulation] = useState('')
  const [annulationEnCoursId, setAnnulationEnCoursId] =
    useState<number | null>(null)
  const [versionListe, setVersionListe] = useState(0)
  const annulationEnCours = useRef(false)
  const navigate = useNavigate()

  useEffect(() => {
    const controller = new AbortController()

    async function chargerReservations() {
      try {
        const reponse = await fetch(`${API}/reservations/mine`, {
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${jeton}`,
          },
        })

        const donnees: unknown = await reponse.json().catch(() => null)

        if (!reponse.ok) {
          if (reponse.status === 401) {
            onJetonInvalide(null)
            navigate('/connexion', { replace: true })
            return
          }
          throw new Error(
            messageErreurApi(
              donnees,
              'Impossible de charger vos réservations.',
            ),
          )
        }

        if (!Array.isArray(donnees)) {
          throw new Error("La réponse de l'API n'est pas une liste de réservations.")
        }

        if (!controller.signal.aborted) {
          setReservations(donnees as Reservation[])
          setErreur('')
        }
      } catch (cause) {
        if (!controller.signal.aborted) {
          setErreur(
            cause instanceof Error ? cause.message : 'Une erreur est survenue.',
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setChargement(false)
        }
      }
    }

    chargerReservations()
    return () => {
      controller.abort()
    }
  }, [jeton, navigate, onJetonInvalide, versionListe])

  const annulerReservation = async (reservationId: number) => {
    if (annulationEnCours.current) {
      return
    }

    annulationEnCours.current = true
    setAnnulationEnCoursId(reservationId)
    setErreurAnnulation('')

    try {
      const reponse = await fetch(`${API}/reservations/${reservationId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${jeton}`,
        },
      })
      const donnees: unknown = await reponse.json().catch(() => null)

      if (reponse.status === 401) {
        onJetonInvalide(null)
        navigate('/connexion', { replace: true })
        return
      }
      if (!reponse.ok) {
        throw new Error(
          messageErreurApi(
            donnees,
            `L’annulation a échoué (HTTP ${reponse.status}).`,
          ),
        )
      }

      setErreur('')
      setChargement(true)
      setVersionListe((version) => version + 1)
    } catch (cause) {
      setErreurAnnulation(
        cause instanceof TypeError
          ? `Impossible de joindre l’API à ${API}. Vérifiez que le serveur fonctionne.`
          : cause instanceof Error
            ? cause.message
            : 'Une erreur inattendue empêche l’annulation.',
      )
      setChargement(true)
      setVersionListe((version) => version + 1)
    } finally {
      annulationEnCours.current = false
      setAnnulationEnCoursId(null)
    }
  }

  const creerGestionnaireAnnulation = (
    reservationId: number,
  ): MouseEventHandler<HTMLButtonElement> => () => {
    void annulerReservation(reservationId)
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Mes réservations</h1>
        <Link
          to="/"
          className="btn-secondaire"
        >
          Retour à l’accueil
        </Link>
      </div>

      {chargement && (
        <p role="status" className="info-etat">Chargement de vos réservations…</p>
      )}

      {!chargement && erreur && (
        <p
          role="alert"
          className="alerte"
        >
          {erreur}
        </p>
      )}

      {erreurAnnulation && (
        <p
          role="alert"
          className="mb-4 alerte"
        >
          {erreurAnnulation}
        </p>
      )}

      {!chargement && !erreur && reservations.length === 0 ? (
        <p className="info-etat">Aucune réservation pour le moment.</p>
      ) : null}

      {!chargement && reservations.length > 0 && (
        <ul className="space-y-4">
          {reservations.map((reservation) => (
            <li
              key={reservation.id}
              className="carte p-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold">
                    {reservation.chambre?.hotel?.nom ?? 'Hôtel inconnu'}
                  </p>
                  <p className="text-sm text-slate-300">
                    Chambre {reservation.chambre?.numero ?? 'inconnue'}
                    {' · '}
                    du {formaterDate(reservation.dateDebut)} au{' '}
                    {formaterDate(reservation.dateFin)}
                  </p>
                </div>
                <span className={`badge ${classesStatut[reservation.statut] ?? classesStatut.annulee}`}>
                  {libellesStatut[reservation.statut] ?? reservation.statut ?? 'Inconnu'}
                </span>
              </div>
              {['en_attente', 'confirmee'].includes(reservation.statut) && (
                <button
                  type="button"
                  disabled={annulationEnCoursId !== null}
                  onClick={creerGestionnaireAnnulation(reservation.id)}
                  className="btn-danger mt-4"
                >
                  {annulationEnCoursId === reservation.id
                    ? 'Annulation…'
                    : 'Annuler'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default MesReservationsPage
