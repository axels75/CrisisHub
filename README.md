# 🛡️ CrisisHub — Simulateur de Crise Cyber

> **Wavestone** — Plateforme de simulation d'exercice de crise cyber en temps réel

## 🌐 URL
- **Production locale** : http://localhost:3000
- **Sandbox** : https://3000-iit1brx80qrs1edncnw6t-5c13a017.sandbox.novita.ai

## ✅ Fonctionnalités implémentées

### 🎯 Interface Organisateur (Admin)
- **Login sécurisé** : Mot de passe `wavestone2024`
- **Timeline interactive** : Liste des injections avec indicateurs visuels (publiée/en attente/prochaine)
- **Publication Flash** : Forcer la publication immédiate d'une injection (bouton 🚀)
- **Édition live** : Modifier/supprimer chaque injection depuis la timeline
- **Chronomètre** : Barre de progression + temps écoulé en temps réel
- **Contrôle** : Play ▶ / Pause ⏸ / Stop ⏹ + Vitesse x1/x2/x4
- **Dashboard Monitoring** : Graphiques Chart.js (répartition par plateforme, activité)
- **Paramètres** : Config exercice, gestion équipes avec codes d'invitation

### 📊 Import Excel
- **Téléchargement template** : `CrisisHub_Template.xlsx` avec 5 lignes d'exemple
- **Drag & Drop** : Déposer directement le fichier Excel
- **Mapping intelligent** : Auto-détection des colonnes + interface de remapping
- **Validation** : Vérification des formats avant import
- **Colonnes supportées** : Timestamp (MM:SS), Platform, Account_Name, Content_FR, Content_EN, Media_Type, Media_URL, Bot_Intensity (1-5)

### 👥 Interface Joueur
- **Login par code** : Codes démo `ALPHA42`, `BETA99`, `GAMMA77`
- **4 réseaux sociaux** : X (Twitter), Facebook, Instagram, Reddit
- **Navigation** : Switcher de réseau avec compteur de posts
- **Publication proactive** : Rédiger une annonce officielle sur le réseau choisi
- **Réponses/Threads** : Répondre à n'importe quel post (injection ou autre joueur)
- **Like** : Interaction sur les posts

### 🤖 Moteur de Bots
- **Génération automatique** : Commentaires bot déclenchés après chaque injection publiée
- **Intensité variable** : De 1 (calme) à 5 (viral/chaos)
- **Délais organiques** : Intervalles aléatoires simulant la propagation naturelle
- **Contenu contextuel** : 15 templates FR + 15 templates EN
- **Likes dynamiques** : Compteurs mis à jour en temps réel

### 🌐 i18n FR/EN
- **Switch complet** : Interface + contenu injecté selon la langue sélectionnée
- **Persistance** : La langue est mémorisée dans le localStorage

## 🔑 Accès de démonstration

| Rôle | Identifiant |
|------|-------------|
| Organisateur | Mot de passe: `wavestone2024` |
| Équipe Alpha | Code: `ALPHA42` |
| Équipe Beta | Code: `BETA99` |
| Équipe Gamma | Code: `GAMMA77` |

## 🏗️ Architecture technique

- **Backend** : Hono.js (Cloudflare Workers)
- **Frontend** : Vanilla JS (SPA) + Tailwind CSS CDN
- **Graphiques** : Chart.js
- **Excel** : SheetJS (xlsx)
- **Fonts** : Montserrat (Google Fonts)
- **State** : localStorage + événements custom
- **Déploiement** : Cloudflare Pages

## 📋 Structure du projet

```
webapp/
├── src/
│   ├── index.tsx          # Hono app (HTML shell + API)
│   ├── renderer.tsx       # JSX renderer
│   ├── i18n.ts           # Traductions FR/EN
│   ├── types/index.ts     # Types TypeScript
│   ├── stores/store.ts    # State management
│   └── components/
│       └── ExcelImporter.ts
├── public/
│   └── static/
│       └── app.js         # Application SPA complète (82KB)
├── ecosystem.config.cjs   # PM2 config
├── wrangler.jsonc         # Cloudflare config
└── package.json
```

## 🚀 Guide rapide

### Scénario type d'exercice

1. **Organisateur** : Se connecte → Importe le template Excel rempli
2. **Joueurs** : Rejoignent avec leur code d'équipe
3. **Organisateur** : Lance l'exercice (▶ Démarrer)
4. **Système** : Publie automatiquement les injections selon le timing
5. **Joueurs** : Réagissent sur les réseaux sociaux simulés
6. **Bots** : Génèrent du "bruit" automatiquement selon l'intensité définie
7. **Organisateur** : Suit en temps réel via le monitoring + peut flash-publier

## 📦 Déploiement

```bash
# Dev local
npm run build && pm2 start ecosystem.config.cjs

# Production Cloudflare Pages
npm run build && wrangler pages deploy dist --project-name crisishub
```

## 🎨 Design System Wavestone

| Couleur | Code |
|---------|------|
| Primaire | `#451DC7` |
| Texte | `#25106B` |
| Clair | `#EDE9FF` |
| Police | Montserrat |

---
*CrisisHub v2.0 — Wavestone © 2024*
