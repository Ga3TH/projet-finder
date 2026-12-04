# 0002 - Rafraîchissement des réservations par le client

Date : 2026-11-18  Statut : acceptée

## Contexte

Un voyageur laisse la page « Mes réservations » ouverte. Pendant ce temps,
l'hôtelier confirme ou refuse sa demande. La page du voyageur ne le voit pas :
c'est le client qui tire les données (il appelle `GET /reservations/mine`),
le serveur ne pousse rien vers le navigateur. Tant que le voyageur ne
redemande pas la liste, il lit un statut périmé.

## Décision

On retient la première stratégie : recharger la liste après une action de
l'utilisateur. La page garde un compteur (`versionListe`) dans son état ;
la liste est chargée à l'ouverture de la page, puis chaque annulation réussie
fait augmenter le compteur, ce qui relance l'appel à `GET /reservations/mine`.

Quand le voyageur revient sur la page « Mes réservations », la liste est
rechargée et le nouveau statut est affiché. C'est ce qui fait passer TA-006
(l'hôtelier confirme ou refuse, le voyageur lit le statut dans « Mes
réservations »).

## Alternatives écartées

- Rechargement périodique (polling, par exemple toutes les 5 secondes) : il
  envoie des appels en continu, même quand rien ne change, pour un besoin
  qui ne le demande pas.
- Server-Sent Events : le serveur garderait une connexion ouverte par
  voyageur, ce qui ajoute du code et de l'infrastructure côté API.
- WebSocket : même problème, en plus compliqué (connexion à deux sens, gestion
  du jeton et des coupures) pour un projet de cette taille.

## Conséquences

- Le code reste simple : un compteur et un `useEffect`, rien de plus.
- Le voyageur voit le nouveau statut quand il revient sur la page ou fait une
  action ; une page laissée ouverte sans y toucher peut rester périmée.
- Si ce délai gêne plus tard, on pourra passer au polling sans toucher à l'API.
- Vérification : TA-006 dans `docs/recette.md`.
