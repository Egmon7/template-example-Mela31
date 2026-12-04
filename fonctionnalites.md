# MELA-31 — Fonctionnalités

Application web de la communauté du séminaire MELA 31 (décembre).
Légende : `[x]` fait · `[ ]` à faire · **V1** = à sortir en premier · **V2** = ensuite · **Plus tard** = si le temps le permet.

---

## 0. Page d'accueil publique (vitrine)

- [x] Bouteilles 3D qui défilent (fixes à l'écran)
- [x] Titre « SEMINAIRE MELA 31 » et accroche
- [x] Section « Comment ça marche ? » (4 étapes)
- [x] Section « La communauté en chiffres » (maquette, données fictives)
- [x] Carte de Kinshasa avec les lieux (maquette, données fictives)
- [x] Classement de la communauté (maquette, données fictives)
- [x] Header + menu burger + bouton « Créer un compte »
- [x] Footer (logo, présentation, liens)
- [ ] Brancher les chiffres, la carte et le classement sur les vraies données
- [ ] Pages « Conditions d'utilisation » et « Politique de confidentialité »

---

## 1. 👤 Gestion des membres — V1

- [ ] Inscription (sur invitation : code ou lien)
- [ ] Vérification de l'âge (18 ans et plus)
- [ ] Connexion / déconnexion
- [ ] Mot de passe oublié
- [ ] Profil : photo, nom, pseudonyme, biographie
- [ ] Modifier ses informations personnelles
- [ ] Consulter le profil d'un membre
- [ ] Historique personnel des participations
- [ ] Statut en ligne / hors ligne — **V2** (avec la messagerie)

## 2. 📸 Publications et participations — V1 (cœur du concept)

- [ ] Enregistrer sa participation du jour
- [ ] Ajouter plusieurs photos dans la journée
- [ ] Description sur chaque publication
- [ ] Lieu facultatif sur chaque publication
- [ ] Fil des publications des membres
- [ ] Aimer une publication
- [ ] Commenter une publication
- [ ] Supprimer ses propres publications
- [ ] Signaler une publication
- [ ] Réagir avec des emojis — **V2**

**Règles :**
- [ ] Une seule participation comptée par membre et par journée, même avec plusieurs photos
- [ ] Une « journée » va de **6 h à 6 h** (heure de Kinshasa) — *à confirmer*
- [ ] Une participation = un moment partagé, pas une quantité d'alcool — *à confirmer*

## 3. 💬 Conversations et messagerie — V2

**Conversations privées**
- [ ] Envoyer un message à un membre
- [ ] Envoyer des images
- [ ] Répondre à un message précis
- [ ] Réagir avec des emojis
- [ ] Voir si un message a été lu
- [ ] Voir les membres en ligne
- [ ] Messages vocaux — **Plus tard**

**Conversations de groupe**
- [ ] Créer un groupe
- [ ] Nom et photo du groupe
- [ ] Ajouter / retirer des membres (selon les permissions)
- [ ] Envoyer des messages et des images
- [ ] Mentionner un membre avec @
- [ ] Répondre à un message précis
- [ ] Épingler un message — **Plus tard**

**En plus**
- [ ] Notifications de nouveaux messages
- [ ] Bloquer et signaler un membre
- [ ] Recherche dans les conversations — **Plus tard**
- [ ] Archiver une conversation — **Plus tard**

## 4. 👥 Communauté — V1 (version simple)

- [ ] Fil d'accueil = publications récentes + activités récentes (une seule page)
- [ ] Annuaire des membres (recherche par nom / pseudo)
- [ ] Membres récemment inscrits
- [ ] Annonces de l'administration
- [ ] Règles de la communauté

## 5. 📍 Localisation et lieux — V1

- [ ] Choisir un lieu dans une liste (bar, quartier) en publiant
- [ ] Ajouter un lieu manuellement (fiche de lieu)
- [ ] Carte des lieux partagés
- [ ] Voir les publications d'un lieu
- [ ] Découvrir les établissements fréquentés
- [ ] Partager sa position ponctuellement (GPS) — **V2**

**Règles de confidentialité :**
- [ ] La localisation est toujours facultative, choisie à chaque publication
- [ ] Jamais de suivi permanent
- [ ] Option : afficher le lieu seulement quelques heures après la publication
- [ ] Interdit d'enregistrer une adresse privée (domicile)

## 6. 📅 Événements et rencontres — V2

- [ ] Créer un événement (admin et membres autorisés)
- [ ] Date, lieu, description, affiche
- [ ] Confirmer sa présence
- [ ] Liste des participants
- [ ] Annonce aux participants
- [ ] Événements passés
- [ ] Agenda des prochains événements

## 7. 📊 Statistiques et bilans — V1

- [ ] Nombre de membres
- [ ] Nombre de participations
- [ ] Nombre de publications / photos
- [ ] Activité du jour et de la semaine
- [ ] Bilan du jour généré automatiquement (chaque matin à 6 h)
- [ ] Historique des bilans
- [ ] Nombre d'événements organisés — **V2**

**Distinctions (jamais basées sur la quantité d'alcool) :**
- [ ] Membre le plus régulier
- [ ] Membre qui publie le plus de photos
- [ ] Membre le plus actif dans les conversations — **V2**

## 8. 🔔 Notifications — V2

- [ ] Centre de notifications (cloche en haut à droite)
- [ ] Nouveau commentaire
- [ ] Nouvelle réaction
- [ ] Nouveau message
- [ ] Mention dans une conversation
- [ ] Invitation à un événement
- [ ] Rappel d'un événement
- [ ] Annonce de l'administration
- [ ] Notifications sur le téléphone (push)

## 9. 🛡️ Administration et modération

**V1 (minimum)**
- [ ] Rôles : membre / administrateur
- [ ] Générer les codes d'invitation
- [ ] Gérer les membres (suspendre, supprimer)
- [ ] Gérer les publications (supprimer)
- [ ] Traiter les signalements
- [ ] Publier des annonces

**V2**
- [ ] Modération des conversations
- [ ] Gestion des événements
- [ ] Tableau de statistiques complet
- [ ] Export des listes de participants (CSV)

## 10. ✨ Identité du projet — Plus tard

- [ ] Moments : album des photos d'une journée
- [ ] Galerie : toutes les photos de la communauté
- [ ] Souvenirs : retrouver ses anciennes publications
- [ ] Salons : discussions thématiques
- [ ] Suggestions : événements et discussions actifs

---

## 11. Navigation de l'application (téléphone)

Barre du bas, 5 éléments maximum :

| Position | Élément | Contenu |
|---|---|---|
| 1 | Accueil | Fil, annonces, bilan du jour, accès à l'annuaire |
| 2 | Carte | Lieux (et événements en V2) |
| 3 | ➕ | Publier sa participation |
| 4 | Messages | Conversations (V2) |
| 5 | Profil | Mes infos, mes participations, administration si admin |

En haut à droite : 🔔 notifications.

---

## Questions ouvertes

- [ ] Nombre de membres attendus ?
- [ ] Date limite pour la V1 ?
- [ ] Qui sont les administrateurs ?
- [ ] Interface uniquement en français, ou aussi en lingala ?
- [ ] Nom de domaine ?
