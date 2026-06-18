# API Calculatrice en Node.js

Une API REST simple pour effectuer des opérations arithmétiques de base, développée en Node.js sans framework. Ce projet démontre les bonnes pratiques de développement : architecture modulaire, tests unitaires et d'intégration, linting, et intégration continue.

## Fonctionnalités

- **Opérations arithmétiques** : Addition, soustraction, multiplication et division
- **API REST** : Endpoint unique `/calculate` avec support des requêtes GET
- **Gestion des erreurs** : Codes HTTP appropriés (200, 400, 404, 405, 204) et messages d'erreur clairs
- **CORS** : Configuration complète des headers CORS pour les requêtes cross-origin
- **Validation** : Vérification des paramètres et des types de données

## Prérequis

- Node.js v22 ou supérieur
- npm (inclus avec Node.js)
- Un compte GitHub (pour le déploiement et la CI)

## Installation

1. Cloner le dépôt :
   ```bash
   git clone https://github.com/A-FERRULLI/calculator-api-js.git
   cd calculator-api-js
   ```

2. Installer les dépendances :
   ```bash
   npm install
   ```

## Utilisation

### Démarrer le serveur

```bash
npm start
```

Le serveur démarrera sur `http://localhost:3000` (ou sur le port défini par la variable d'environnement `PORT`).

### Effectuer des calculs

Envoyer une requête GET à l'endpoint `/calculate` avec les paramètres suivants :

- `operation` : L'opération à effectuer (`add`, `subtract`, `multiply`, `divide`)
- `a` : Le premier opérande (nombre)
- `b` : Le second opérande (nombre)

**Exemple avec curl :**
```bash
# Addition
curl "http://localhost:3000/calculate?operation=add&a=5&b=3"

# Soustraction
curl "http://localhost:3000/calculate?operation=subtract&a=10&b=4"

# Multiplication
curl "http://localhost:3000/calculate?operation=multiply&a=6&b=7"

# Division
curl "http://localhost:3000/calculate?operation=divide&a=20&b=5"
```

**Réponse réussie (200) :**
```json
{
  "operation": "add",
  "a": 5,
  "b": 3,
  "result": 8
}
```

**Réponse d'erreur (400) :**
```json
{
  "error": "message d'erreur"
}
```

### Codes HTTP et messages d'erreur

| Situation | Code HTTP | Message d'erreur |
|-----------|-----------|------------------|
| Calcul réussi | 200 | - |
| Paramètre manquant | 400 | `Paramètres attendus : operation, a, b` |
| Paramètre non numérique | 400 | `Les paramètres a et b doivent être des nombres.` |
| Opération inconnue | 400 | `Opération inconnue. Utiliser : add, subtract, multiply, divide` |
| Division par zéro | 400 | `Division par zéro impossible.` |
| Route introuvable | 404 | `Route introuvable.` |
| Méthode non autorisée | 405 | `Méthode non autorisée. Utiliser GET.` |
| Preflight CORS (OPTIONS) | 204 | - |

### Headers CORS

Toutes les réponses incluent les headers suivants :
- `Content-Type: application/json; charset=utf-8`
- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods: GET, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type, Authorization`

## Architecture du projet

```
calculator-api-js/
├── src/
│   ├── calculator.js      # Logique métier - classe Calculator
│   └── server.js          # Serveur HTTP et gestion des requêtes
├── tests/
│   ├── calculator.test.js # Tests unitaires pour Calculator
│   ├── api.test.js        # Tests d'intégration pour l'API
│   └── helpers/
│       └── http.js        # Utilitaire HTTP pour les tests
├── .github/
│   └── workflows/
│       └── ci.yml         # Pipeline GitHub Actions
├── eslint.config.js       # Configuration ESLint
├── jest.config.js         # Configuration Jest
├── package.json
└── README.md
```

### src/calculator.js

Classe `Calculator` implémentant les quatre opérations arithmétiques de base :
- `add(a, b)` : Retourne `a + b`
- `subtract(a, b)` : Retourne `a - b`
- `multiply(a, b)` : Retourne `a * b`
- `divide(a, b)` : Retourne `a / b` (lève une erreur si `b === 0`)

### src/server.js

Serveur HTTP utilisant les modules natifs `http` et `url` :
- Gestion des requêtes via `requestHandler`
- Validation des paramètres
- Routing vers la classe Calculator
- Gestion des erreurs avec codes HTTP appropriés
- Support CORS complet

## Tests

### Exécuter les tests

| Commande | Description |
|----------|-------------|
| `npm run lint` | Vérification du code avec ESLint |
| `npm test` | Exécute tous les tests |
| `npm run test:unit` | Tests unitaires uniquement |
| `npm run test:integration` | Tests d'intégration uniquement |
| `npm run test:coverage` | Tests avec rapport de couverture |
| `npm run test:ci` | Tests pour la CI (mode optimisé) |

### Couverture de code

Le projet nécessite une couverture de code minimale de 90% pour :
- Les lignes (`lines`)
- Les branches (`branches`)
- Les fonctions (`functions`)
- Les instructions (`statements`)

Pour générer le rapport de couverture :
```bash
npm run test:coverage
```

Un rapport HTML détaillé est généré dans le dossier `coverage/`. Ouvrez `coverage/index.html` dans un navigateur pour visualiser les lignes non couvertes.

### Tests unitaires (calculator.test.js)

Tests de la classe `Calculator` en isolation :
- Tests pour chaque opération (add, subtract, multiply, divide)
- Tests des cas nominaux (nombres entiers, décimaux, négatifs, zéro)
- Tests des cas limites (coercition JavaScript, NaN)
- Tests de gestion d'erreur (division par zéro)

### Tests d'intégration (api.test.js)

Tests de l'API complète via requêtes HTTP réelles :
- Tests des cas nominaux pour toutes les opérations
- Tests de validation des paramètres
- Tests des codes HTTP et messages d'erreur
- Tests des headers de réponse (CORS, Content-Type)
- Tests des performances (< 100ms par requête)
- Tests des edge cases (très grandes valeurs, -0)

## Intégration Continue (CI)

Le pipeline GitHub Actions (`.github/workflows/ci.yml`) exécute automatiquement :

1. **Lint** : Vérification ESLint du code sur Node.js 22
2. **Tests** : Exécution des tests sur Node.js 22 et Node.js 24 en parallèle
3. **Rapport de couverture** : Upload du rapport HTML sur les serveurs GitHub

### Déclencheurs

- À chaque `git push` sur n'importe quelle branche
- À chaque `pull_request` vers la branche `main`

### Visualisation

1. Poussez vos modifications :
   ```bash
   git add .
   git commit -m "feat: description des modifications"
   git push origin main
   ```

2. Ouvrez l'onglet **Actions** de votre dépôt GitHub pour voir l'état des workflows.

3. Tous les jobs doivent être verts pour une validation complète.

## Bonnes pratiques mises en œuvre

- **Séparation des responsabilités** : Logique métier séparée du serveur HTTP
- **Tests complets** : Tests unitaires et d'intégration avec couverture >= 90%
- **Validation des entrées** : Vérification systématique des paramètres
- **Gestion des erreurs** : Codes HTTP standards et messages clairs
- **CORS** : Support complet pour les requêtes cross-origin
- **Linting** : ESLint pour maintenir la qualité du code
- **CI/CD** : Pipeline automatisé pour vérifier chaque modification
- **Documentation** : Code commenté et documentation complète

## Contribuer

1. Forker le projet
2. Créer une branche pour votre fonctionnalité (`git checkout -b feature/nouvelle-fonctionnalité`)
3. Commiter vos modifications (`git commit -m "feat: description"`)
4. Pousser vers la branche (`git push origin feature/nouvelle-fonctionnalité`)
5. Ouvrir une Pull Request

### Règles de contribution

- Respecter les conventions de code existantes
- Ajouter des tests pour toute nouvelle fonctionnalité
- Maintenir une couverture de code >= 90%
- Passer tous les tests et le lint avant de pousser
- Utiliser des messages de commit clairs et descriptifs

## License

Ce projet est sous license ISC. Voir le fichier `package.json` pour plus de détails.

---

Développé dans le cadre d'un atelier sur les tests unitaires et l'intégration continue avec Node.js.