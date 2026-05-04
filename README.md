# Stratus · Simulateur d'insertion

Outil interne de prévisualisation photoréaliste pour les emplacements OOH & DOOH de Stratus.

## Stack

- **Frontend** : Next.js 14 (React) + CSS pur
- **Backend** : Routes API Next.js (Node runtime)
- **IA** : Flux Fill Pro via [fal.ai](https://fal.ai)
- **Hébergement** : Vercel (gratuit)
- **Données** : JSON local dans le repo

## 🚀 Déploiement étape par étape

### 1. Créer un compte fal.ai et obtenir une clé API

1. Va sur [fal.ai](https://fal.ai) → **Sign Up**
2. Une fois connecté, va sur [fal.ai/dashboard/keys](https://fal.ai/dashboard/keys)
3. Clique sur **+ Add Key** → copie la clé (commence par `fal_...`)
4. Charge ton compte avec **10€ de crédit minimum** (~200 rendus)

### 2. Pousser ce projet sur GitHub

```bash
# Dans ce dossier
git init
git add .
git commit -m "Initial commit"
gh repo create stratus-simulator --private --source=. --push
```

(Ou via l'interface GitHub : créer un repo privé, uploader les fichiers manuellement.)

### 3. Déployer sur Vercel

1. Va sur [vercel.com](https://vercel.com) → **Sign Up with GitHub**
2. Clique sur **Add New → Project**
3. Sélectionne le repo `stratus-simulator`
4. Avant de cliquer sur **Deploy**, ajoute les **variables d'environnement** :
   - `FAL_KEY` = ta clé fal.ai (étape 1)
   - `APP_PASSWORD` = un mot de passe pour tes commerciaux (ex : `stratus2026`)
5. Clique sur **Deploy**

⏱ Le déploiement prend 2-3 minutes. À la fin, tu obtiens une URL du type `https://stratus-simulator.vercel.app`.

### 4. Tester

1. Ouvre l'URL Vercel
2. Connecte-toi avec le mot de passe défini
3. Sélectionne **Oceania – Porte de Clichy**
4. Upload un visuel test (JPG ou PNG)
5. Clique sur **Générer le rendu**
6. Attends 30-60 secondes ⏳

## 🛠️ Développement local

```bash
npm install

# Crée un fichier .env.local avec ta clé fal.ai
echo "FAL_KEY=fal_..." > .env.local
echo "APP_PASSWORD=stratus2026" >> .env.local

npm run dev
```

Puis ouvre [http://localhost:3000](http://localhost:3000).

## 📂 Structure du projet

```
stratus-simulator/
├── app/
│   ├── api/
│   │   ├── auth/route.ts          # Auth par mot de passe
│   │   ├── emplacements/route.ts  # Liste des emplacements
│   │   └── render/route.ts        # ⭐ Génération du rendu IA
│   ├── globals.css                # Style éditorial Stratus
│   ├── layout.tsx
│   └── page.tsx                   # ⭐ UI principale (3 étapes)
├── data/
│   ├── emplacements.json          # Liste des emplacements
│   └── oceania.json               # Calibration complète Oceania
├── lib/
│   ├── falai.ts                   # Appel fal.ai + construction prompt
│   └── imageProcessing.ts         # Génération masque + composition
├── public/
│   └── emplacements/
│       └── oceania-jour.jpg       # Photo de référence
├── .env.example
├── next.config.js
├── package.json
└── tsconfig.json
```

## ➕ Ajouter un nouvel emplacement

1. Calibrer les 7 couches (utilise l'outil `calibration-oceania.html` fourni séparément)
2. Sauvegarder le JSON sous `data/<id>.json` (ex : `data/citadium.json`)
3. Sauvegarder la photo HD sous `public/emplacements/<id>-jour.jpg`
4. Ajouter une entrée dans `data/emplacements.json` :

```json
{
  "id": "citadium",
  "nom": "Citadium Caumartin – Façade",
  "type": "OOH",
  "categorie": "Façade",
  "ville": "Paris 8e",
  "surface": "41 m²",
  "format": "Adhésivage",
  "photo_jour": "/emplacements/citadium-jour.jpg",
  "calibration_file": "citadium.json"
}
```

5. Commit + push sur GitHub → Vercel redéploie automatiquement

## 💰 Coûts

- **Hébergement Vercel** : gratuit (plan Hobby)
- **fal.ai** : ~0,05€ par rendu (Flux Fill Pro)
- **Estimation pour 100 rendus/mois** : ~5€/mois
- **Estimation pour 1000 rendus/mois** : ~50€/mois

## 🔐 Sécurité

L'auth actuelle est très basique (mot de passe partagé). Pour une utilisation en production avec des données clients sensibles, prévoir :
- Migration vers NextAuth/Clerk pour comptes individuels
- Logs des rendus par utilisateur
- Quota par utilisateur

## 🐛 Problèmes courants

**"FAL_KEY non configurée"** → Vérifie que tu as bien ajouté la variable dans Vercel (Settings → Environment Variables) et redéployé.

**Le rendu prend > 2 minutes** → fal.ai peut avoir un cold-start. Le 2e rendu est plus rapide.

**Le visuel est déformé** → C'est normal pour le MVP : on fait un fit "fill" simple. La perspective fine sera ajoutée en V2 (transformation par homographie).

## 📋 Roadmap V2

- [ ] Transformation perspective réelle (homographie OpenCV)
- [ ] Support variantes nuit
- [ ] Génération depuis nom de marque (sans visuel)
- [ ] Comparaison avant/après côte à côte
- [ ] Historique des rendus
- [ ] Export PDF de présentation
- [ ] Migration vers Supabase pour les calibrations
