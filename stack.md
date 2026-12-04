# MELA-31 — Stack technique

Application web (PWA installable), en **JavaScript**, hébergée sur un **VPS**.

---

## Outils

| Rôle | Outil | Pourquoi |
|---|---|---|
| Application (pages + API) | **SvelteKit** (Svelte 5) avec `adapter-node` | Un seul projet pour l'interface et le serveur. Peu de JavaScript envoyé au navigateur : rapide sur mobile. |
| Langage | **JavaScript** (+ annotations JSDoc aux endroits sensibles) | Pas de TypeScript. |
| Base de données | **PostgreSQL** | Relations solides : membres, publications, conversations, événements. |
| Accès à la base | **Drizzle ORM** | Léger, fonctionne en JavaScript, migrations simples. |
| Comptes et sessions | **Better Auth** | Inscription, connexion, sessions par cookie, mot de passe oublié. |
| Temps réel (messagerie, en ligne) | **Socket.IO** | Salons, présence, « lu », reconnexion automatique quand le réseau coupe. |
| Photos | **Disque du VPS + sharp** | Redimensionnement et conversion en WebP à l'envoi (normale + miniature). |
| Tâches planifiées | **node-cron** | Bilan du jour chaque matin à 6 h (heure de Kinshasa). |
| Notifications | **web-push** | Notifications sur téléphone, même app fermée. |
| App installable | **@vite-pwa/sveltekit** | Icône sur l'écran d'accueil, ouverture en plein écran. |
| Carte | **Leaflet** + tuiles OpenStreetMap | Déjà utilisé sur la page d'accueil. |
| 3D page d'accueil | **Three.js** | Code actuel réutilisé tel quel. |

---

## Hébergement (VPS)

| Élément | Choix |
|---|---|
| Serveur web / HTTPS | **Caddy** (certificats HTTPS automatiques, sert aussi les photos) |
| Lancement | **Docker Compose** (app + PostgreSQL) — ou **PM2** sans Docker |
| Sauvegardes | `pg_dump` chaque nuit + copie du dossier des photos |
| Taille conseillée | 2 vCPU, 4 Go de RAM, 40 Go de disque minimum |

> Note : Socket.IO et SvelteKit tournent dans le **même processus Node** grâce à un petit fichier `server.js` qui branche le `handler` de SvelteKit et Socket.IO sur le même serveur HTTP.

---

## Organisation du projet (prévue)

```
mela-31/
├── src/
│   ├── routes/              ← une page = un dossier (/, /fil, /profil, /carte…)
│   │   └── api/             ← routes API (publications, likes, commentaires…)
│   ├── lib/
│   │   ├── components/      ← composants réutilisables (header, carte de publication…)
│   │   ├── server/
│   │   │   ├── db/          ← schéma Drizzle + connexion PostgreSQL
│   │   │   ├── auth.js      ← Better Auth
│   │   │   └── jobs/        ← bilan du jour (node-cron)
│   │   └── three/           ← bouteilles 3D (bottle.js actuel)
│   └── app.html
├── static/                  ← images, icônes, manifest PWA
├── uploads/                 ← photos des membres (hors du dossier du code)
├── server.js                ← SvelteKit + Socket.IO
├── drizzle/                 ← migrations
└── docker-compose.yml
```

---

## Règles de sécurité à respecter

- [ ] Toujours vérifier les droits **côté serveur** (propriétaire d'une publication, rôle admin…)
- [ ] Cookies de session `httpOnly`, `secure`, `SameSite=Lax`
- [ ] Limiter les tentatives (connexion, publication) pour éviter les abus
- [ ] Vérifier le type et la taille des photos envoyées
- [ ] Ne jamais afficher de contenu de membre avec `{@html}` (Svelte échappe le texte par défaut)
- [ ] Ne jamais stocker de position GPS précise sans action volontaire du membre
- [ ] Variables secrètes (mot de passe de la base, clés) dans un fichier `.env` jamais publié

---

## Étapes suivantes

1. [ ] Valider la liste des fonctionnalités V1 (`fonctionnalites.md`)
2. [ ] Définir le modèle de données (tables et relations)
3. [ ] Définir les écrans de la V1
4. [ ] Initialiser le projet SvelteKit et y intégrer la page d'accueil actuelle
5. [ ] Développer la V1
6. [ ] Mettre en ligne sur le VPS
