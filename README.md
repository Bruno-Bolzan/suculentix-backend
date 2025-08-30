
# 🌵 Suculentix Pokedex Backend

API + Admin UI + Docker + Prisma + Seed + Rate limiting + Security + Deployment Scripts.

## Getting Started

Clone this repo and run locally:

### Step 1: Install dependencies

```bash
npm install
```

### Step 2: Set up your environment

Copy `.env.example` to `.env` and fill out your environment variables (e.g., `JWT_SECRET`, `SHOPIFY_API_SECRET`).

### Step 3: Run the project

Run the following to build the project:

```bash
docker-compose up --build -d
```

### Step 4: Apply Prisma migrations and seed the database

```bash
docker-compose exec api npx prisma db push
docker-compose exec api npm run seed
```

### Step 5: Access the API

Healthcheck: [http://localhost:8080/health](http://localhost:8080/health)

Admin UI: [http://localhost:8080/admin](http://localhost:8080/admin)

## API Endpoints

- **POST /auth/link**: Link Shopify customer to user.
- **GET /species**: Fetch all species.
- **POST /collection/unlock**: Unlock a species.
- **POST /daily-chest/open**: Open daily chest for species.

## Deployment

You can deploy this app to **Cloud Run** or **Render** using the provided deployment scripts.

### Deploy to Cloud Run
```bash
./deploy/cloud-run.sh
```

### Deploy to Render
Configure the `deploy/render.yaml` for your service.

## License
MIT License.
