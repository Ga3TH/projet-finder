import { useEffect, useRef, useState } from 'react'
import type { FormEventHandler } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { API } from '../config'
import { messageErreurApi, type Chambre } from '../types'
import { aujourdhui, DATE_MAX } from '../dates'

interface ReservationPageProps {
  jeton: string | null
  onJetonInvalide: (jeton: string | null) => void
}

function ReservationPage({
  jeton,
  onJetonInvalide,
}: ReservationPageProps) {
  const { id } = useParams()
  const [parametres] = useSearchParams()
  const navigate = useNavigate()
  const [chambre, setChambre] = useState<Chambre | null>(null)
  const [dateDebut, setDateDebut] = useState(
    parametres.get('date_debut') ?? '',
  )
  const [dateFin, setDateFin] = useState(parametres.get('date_fin') ?? '')
  const [nbPersonnes, setNbPersonnes] = useState('1')
  const [demandeSpeciale, setDemandeSpeciale] = useState('')
  const [chargement, setChargement] = useState(true)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const envoiEnCours = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    const chambreId = Number(id)

    async function chargerChambre() {
      if (!Number.isSafeInteger(chambreId) || chambreId <= 0) {
        setErreur('Identifiant de chambre invalide.')
        setChargement(false)
        return
      }

      try {
        const reponse = await fetch(`${API}/chambres/${chambreId}`, {
          signal: controller.signal,
        })
        const donnees: unknown = await reponse.json().catch(() => null)
        if (!reponse.ok) {
          throw new Error(
            messageErreurApi(
              donnees,
              `Impossible de charger la chambre (HTTP ${reponse.status}).`,
            ),
          )
        }
        if (!controller.signal.aborted) {
          setChambre(donnees as Chambre)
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
        if (!controller.signal.aborted) {
          setChargement(false)
        }
      }
    }

    void chargerChambre()
    return () => controller.abort()
  }, [id])

  const reserver: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault()
    setErreur('')

    const nombrePersonnes = Number(nbPersonnes)
    if (!dateDebut || !dateFin || dateDebut >= dateFin) {
      setErreur("La date d’arrivée doit précéder la date de départ.")
      return
    }
    if (dateDebut < aujourdhui() || dateFin > DATE_MAX) {
      setErreur(`Choisissez des dates entre aujourd’hui et le ${DATE_MAX}.`)
      return
    }
    if (
      !Number.isInteger(nombrePersonnes) ||
      nombrePersonnes < 1 ||
      (chambre && nombrePersonnes > chambre.capacite)
    ) {
      setErreur('Le nombre de personnes doit respecter la capacité de la chambre.')
      return
    }
    if (!jeton) {
      navigate('/connexion', { replace: true })
      return
    }
    if (envoiEnCours.current) return

    envoiEnCours.current = true
    setEnvoi(true)
    try {
      const reponse = await fetch(`${API}/reservations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jeton}`,
        },
        body: JSON.stringify({
          chambreId: Number(id),
          dateDebut,
          dateFin,
          nbPersonnes: nombrePersonnes,
          demandeSpeciale,
        }),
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
            `La réservation a échoué (HTTP ${reponse.status}).`,
          ),
        )
      }

      navigate('/mes-reservations')
    } catch (cause) {
      setErreur(
        cause instanceof TypeError
          ? `Impossible de joindre l’API à ${API}.`
          : cause instanceof Error
            ? cause.message
            : 'Une erreur inattendue empêche la réservation.',
      )
    } finally {
      envoiEnCours.current = false
      setEnvoi(false)
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Réserver une chambre</h1>
        <Link to="/recherche" className="lien-accent">
          Retour à la recherche
        </Link>
      </div>

      {chargement && <p role="status" className="info-etat">Chargement de la chambre…</p>}
      {!chargement && !chambre && erreur && (
        <p role="alert" className="alerte">
          {erreur}
        </p>
      )}
      {!chargement && chambre && (
        <>
          <section className="carte space-y-2">
            <h2 className="text-xl font-semibold">
              Chambre {chambre.numero} — {chambre.hotel?.nom ?? 'Hôtel'}
            </h2>
            <p className="text-slate-300">
              {chambre.categorie}, {chambre.capacite} personne(s), {chambre.prixNuit} € / nuit
            </p>
            <p className="text-slate-300">{chambre.description}</p>
          </section>

          <form
            onSubmit={reserver}
            className="carte grid gap-4 sm:grid-cols-2"
          >
            <label className="flex flex-col gap-1 text-sm text-slate-300">
              Arrivée
              <input
                type="date"
                required
                min={aujourdhui()}
                max={DATE_MAX}
                value={dateDebut}
                onChange={(event) => setDateDebut(event.target.value)}
                className="champ"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-300">
              Départ
              <input
                type="date"
                required
                min={dateDebut || aujourdhui()}
                max={DATE_MAX}
                value={dateFin}
                onChange={(event) => setDateFin(event.target.value)}
                className="champ"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-300">
              Nombre de personnes
              <input
                type="number"
                min="1"
                max={chambre.capacite}
                required
                value={nbPersonnes}
                onChange={(event) => setNbPersonnes(event.target.value)}
                className="champ"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-300 sm:col-span-2">
              Demande spéciale
              <textarea
                maxLength={500}
                rows={3}
                value={demandeSpeciale}
                onChange={(event) => setDemandeSpeciale(event.target.value)}
                className="champ"
              />
            </label>
            {erreur && (
              <p role="alert" className="text-sm font-medium text-red-300 sm:col-span-2">
                {erreur}
              </p>
            )}
            <button
              type="submit"
              disabled={envoi || chargement}
              className="btn-primaire sm:col-span-2"
            >
              {envoi ? 'Réservation en cours…' : 'Confirmer la réservation'}
            </button>
          </form>
        </>
      )}
    </main>
  )
}

export default ReservationPage
