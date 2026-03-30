# DIGI-CONNECT — Backend API REST

Backend Node.js + PostgreSQL pour le formulaire d'inscription DIGI-CONNECT.

---

## 📁 Structure du projet

```
digi-connect-backend/
├── sql/
│   └── schema.sql                   # Schéma PostgreSQL
├── src/
│   ├── config/
│   │   ├── db.js                    # Pool de connexion PostgreSQL
│   │   └── initDb.js                # Script d'initialisation de la BD
│   ├── controllers/
│   │   └── inscriptions.controller.js
│   ├── middleware/
│   │   ├── validate.js              # Validation avec express-validator
│   │   └── errorHandler.js
│   ├── routes/
│   │   └── inscriptions.routes.js
│   └── server.js
├── .env.example
└── package.json
```

---

## ⚙️ Installation

### 1. Prérequis
- Node.js ≥ 18
- PostgreSQL ≥ 14

### 2. Cloner & installer
```bash
git clone <repo>
cd digi-connect-backend
npm install
```

### 3. Configurer l'environnement
```bash
cp .env.example .env
# Éditer .env avec vos informations PostgreSQL
```

### 4. Créer la base de données
```sql
-- Dans psql :
CREATE DATABASE digi_connect;
```

### 5. Initialiser le schéma
```bash
npm run db:init
```

### 6. Démarrer le serveur
```bash
# Développement (rechargement auto)
npm run dev

# Production
npm start
```

---

## 🌐 API Endpoints

### Base URL : `http://localhost:3000/api`

---

### ✅ Health Check

| Méthode | Endpoint      | Description                      |
|---------|---------------|----------------------------------|
| GET     | `/health`     | Vérifie que le serveur + BD sont up |

**Réponse :**
```json
{ "success": true, "status": "OK", "db": "connected", "timestamp": "..." }
```

---

### 📝 Inscriptions

#### POST `/inscriptions` — Créer une inscription
```json
// Corps de la requête (JSON)
{
  "prenom": "Amine",
  "nom": "Ben Salah",
  "telephone": "+216 55 123 456",
  "email": "amine@email.com",
  "ville": "Tunis",
  "tranche_age": "26 – 35 ans",

  "profil": "Freelance",

  "organisation": "Studio Pixel",
  "secteur": "Tech & Digital",
  "linkedin_instagram": "@aminepixel",

  "sessions": [
    "Panel 1 — Offline to Online",
    "AI Marketing Challenge"
  ],

  "source_decouverte": "Instagram / Facebook",
  "objectif_principal": "Découvrir les outils IA",
  "attentes_specifiques": "Rencontrer des experts en IA marketing.",

  "consentement_photo": true,
  "consentement_cgu": true
}
```
**Réponse 201 :**
```json
{
  "success": true,
  "message": "🎉 Inscription confirmée !",
  "data": { "id": "uuid", "prenom": "Amine", "email": "...", "statut": "confirmed", "created_at": "..." }
}
```

---

#### GET `/inscriptions` — Lister les inscriptions
```
GET /api/inscriptions?page=1&limit=20&statut=confirmed&profil=Freelance
```
**Réponse 200 :**
```json
{
  "success": true,
  "pagination": { "total": 42, "page": 1, "limit": 20, "pages": 3 },
  "data": [ ... ]
}
```

---

#### GET `/inscriptions/stats` — Statistiques
```
GET /api/inscriptions/stats
```
**Réponse 200 :**
```json
{
  "success": true,
  "data": {
    "global": { "total": 42, "confirmees": 40, "annulees": 2, ... },
    "profils": [ { "profil": "Freelance", "total": 12 }, ... ],
    "sessions": [ { "session": "Panel 1 — Offline to Online", "total": 35 }, ... ]
  }
}
```

---

#### GET `/inscriptions/:id` — Récupérer une inscription
```
GET /api/inscriptions/550e8400-e29b-41d4-a716-446655440000
```

---

#### PATCH `/inscriptions/:id/statut` — Mettre à jour le statut
```json
{ "statut": "attended" }
// Valeurs : "confirmed" | "cancelled" | "attended"
```

---

#### DELETE `/inscriptions/:id` — Supprimer
```
DELETE /api/inscriptions/550e8400-...
```

---

## ✅ Valeurs acceptées

| Champ              | Valeurs valides |
|--------------------|-----------------|
| `tranche_age`      | `18 – 25 ans` · `26 – 35 ans` · `36 – 45 ans` · `46 ans et plus` |
| `profil`           | `Startup / Entrepreneur` · `Petite entreprise` · `Agence marketing` · `Freelance` · `Étudiant(e)` · `Créateur de contenu` · `Autre` |
| `secteur`          | `Tech & Digital` · `Alimentation & Restauration` · `Santé` · `Éducation` · `Commerce & Retail` · `Services` · `Créatif & Médias` · `Autre` |
| `sessions`         | `Panel 1 — Offline to Online` · `Panel 2 — Digital Power Talk` · `AI Marketing Challenge` · `Sessions B2B Networking` · `Espace exposition` · `Réseautage libre` |
| `source_decouverte`| `Instagram / Facebook` · `LinkedIn` · `Bouche à oreille` · `Réseau JCI` · `Autre` |
| `objectif_principal` | `Trouver une agence digitale` · `Réseauter avec des pairs` · `Apprendre de nouvelles stratégies` · `Découvrir les outils IA` · `Autre` |
| `statut`           | `confirmed` · `cancelled` · `attended` |

---

## 🔗 Intégration avec le formulaire HTML

Modifier le `handleSubmit` dans le HTML :
```javascript
async function handleSubmit(e) {
  e.preventDefault();

  const payload = {
    prenom: document.querySelector('[name=prenom]').value,
    // ... collecter tous les champs
    sessions: [...document.querySelectorAll('.chip.on')].map(c => c.textContent),
    consentement_photo: document.getElementById('photo').checked,
    consentement_cgu: document.getElementById('cgu').checked,
  };

  const res = await fetch('http://localhost:3000/api/inscriptions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (data.success) {
    // Afficher le message de succès
  }
}
```
