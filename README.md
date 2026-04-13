# Stack C# + Vue 3 + MySQL

Projet initié avec **ASP.NET Core 8** en backend, **Vue 3** (Vite) en frontend et **MySQL** en base de données.

> **Note :** Express est un framework Node.js. Ici le backend est en C#, donc pas d’Express ; l’API REST est assurée par ASP.NET Core.

## Structure

```
csharp-backend/
├── backend/          # API ASP.NET Core (C#)
│   ├── Controllers/
│   ├── Data/
│   ├── Models/
│   └── ...
├── frontend/         # Application Vue 3 (Vite)
│   ├── src/
│   │   ├── views/
│   │   └── router/
│   └── ...
└── README.md
```

## Prérequis

- **.NET 8 SDK** – [Télécharger](https://dotnet.microsoft.com/download)
- **Node.js 18+** et npm
- **MySQL** (local, Docker ou service cloud)

## Base de données MySQL

1. Créez une base nommée `appdb` (ou adaptez la chaîne de connexion).
2. Dans `backend/appsettings.json` (ou `appsettings.Development.json`), configurez :

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=localhost;Database=appdb;User=root;Password=VOTRE_MOT_DE_PASSE;"
}
```

3. Depuis le dossier `backend`, créez et appliquez les migrations :

```bash
cd backend
dotnet ef migrations add InitialCreate
dotnet ef database update
```

(Si besoin : `dotnet tool install --global dotnet-ef`)

## Lancer le projet

### Backend (C#)

```bash
cd backend
dotnet run
```

L’API est disponible sur **http://localhost:5000** (Swagger : http://localhost:5000/swagger).

### Frontend (Vue 3)

```bash
cd frontend
npm install
npm run dev
```

L’app est sur **http://localhost:5173**. Le proxy Vite redirige `/api` vers `http://localhost:5000`.

## Résumé des technologies

| Rôle        | Technologie        |
|------------|--------------------|
| Backend    | C# / ASP.NET Core 8 |
| Frontend   | Vue 3 + Vite + Vue Router |
| Base de données | MySQL (Pomelo.EntityFrameworkCore.MySql) |

Une API CRUD d’exemple est exposée sur `/api/items` et une page Vue « Items » permet de la tester.

## Tests

### Backend (xUnit)

Arrêtez l’API si elle tourne (pour éviter un fichier verrouillé), puis :

```bash
cd backend
dotnet test Api.Tests/Api.Tests.csproj
```

- **Tests unitaires** : `ItemsControllerUnitTests` – contrôleur avec base en mémoire (GetAll, GetById, Create, Delete).
- **Tests d’intégration** : `ItemsControllerTests` – API complète avec `WebApplicationFactory`, base InMemory (CRUD, 404, 400).

### Frontend (Vitest)

```bash
cd frontend
npm install
npm run test
```

- **Home.spec.js** : titre, texte C#/Vue 3/MySQL, lien vers Items.
- **Items.spec.js** : formulaire, liste vide, liste d’items, message d’erreur si l’API échoue.

Mode watch (relancer les tests à chaque modification) : `npm run test:watch`.
