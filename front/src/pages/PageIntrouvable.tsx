// src/pages/PageIntrouvable.tsx : toute adresse qu'aucune route ne déclare (jamais une page blanche)
import { Link } from 'react-router-dom'

export default function PageIntrouvable() {
  return (
    <main className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-4xl font-bold">Page introuvable</h1>
      <p className="mt-4 text-slate-300">Cette adresse ne correspond à aucune page de Finder.</p>
      <Link to="/recherche" className="btn-primaire mt-6">Retour à la recherche</Link>
    </main>
  )
}
