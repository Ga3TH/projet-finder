// src/types.ts : un type par entité reçue de l'API, avec les champs qu'elle renvoie (camelCase, ceux de Prisma)

export type Hotel = {
  id: number
  nom: string
  etoiles: number
  adresse: string
  codePostal: string
  ville: string
  telephone: string
  email: string
  gerant: string
  description: string
}

export type Chambre = {
  id: number
  hotelId: number
  numero: string
  categorie: string
  capacite: number
  prixNuit: number
  description: string
  disponible: boolean
  hotel: Hotel
}

export type Statut = 'en_attente' | 'confirmee' | 'refusee' | 'annulee'

export type Reservation = {
  id: number
  chambreId: number
  voyageurId: number
  dateArrivee: string
  dateDepart: string
  nbPersonnes: number
  demandeSpeciale: string | null
  statut: Statut
  chambre: Chambre
  voyageur?: { nom: string; prenom: string; email: string } // seulement dans /reservations/received
}

// Le compte connecté, tel que POST /auth/login le rend à côté du jeton
export type Utilisateur = {
  id: number
  nom: string
  prenom: string
  role: 'voyageur' | 'hotelier' | 'admin'
  hotelId: number | null
}

// Le formulaire de recherche : six critères, tous des chaînes puisqu'ils viennent de champs de saisie
export type Criteres = {
  hotel: string
  date_debut: string
  date_fin: string
  capacite: string
  prix_max: string
  categorie: string
}
