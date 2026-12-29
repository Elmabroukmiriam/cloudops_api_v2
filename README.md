# CloudOps Manager

Plateforme de gestion des projets, serveurs et applications cloud, avec supervision et alertes.

- API (ce dépôt) : NestJS, Prisma, PostgreSQL, JWT, Swagger
- Frontend : https://github.com/Maysbz/cloudops-web-v2 (Next.js, Recharts)

## Lancer avec Docker

Les deux dépôts doivent être côte à côte :

```bash
git clone https://github.com/Elmabroukmiriam/cloudops_api_v2.git
git clone https://github.com/Maysbz/cloudops-web-v2.git
cd cloudops_api_v2
```

Créer un fichier `.env` :

```env
DATABASE_URL="postgresql://cloudops:cloudops@localhost:5432/cloudops?schema=public"
JWT_SECRET="une-longue-phrase-secrete"
```

Puis :

```bash
docker compose up -d --build
```

- Application : http://localhost:3001/login
- Swagger : http://localhost:3000/api

Le premier compte créé avec `POST /auth/register` devient ADMIN, les suivants VIEWER.

## Rôles

| Rôle | Droits |
|---|---|
| ADMIN | Tout, y compris supprimer et gérer les utilisateurs |
| DEVOPS | Lire, créer, modifier, traiter les alertes |
| VIEWER | Lecture seule |

## Tests

```bash
npm install
npx prisma generate
npm test
docker compose up -d db
npm run test:e2e
```