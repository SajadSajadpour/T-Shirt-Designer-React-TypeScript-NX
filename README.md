# T-Shirt Designer

Full-stack app for designing custom t-shirts and sweaters. Users pick garment type, color, and material, add text, upload an image, and get a dynamic price with currency conversion. Orders are saved on the backend and can be downloaded as an image summary.

## Features

- T-shirt or sweater selection with color and material options
- Custom text with pricing rules
- Image upload with preview and download-as-image summary
- Dynamic pricing and CAD/USD/EUR conversion
- Order persistence (in-memory on the backend)
- Reset flow to start a new order after submitting

## Tech Stack

- Frontend: React 19, Vite, Tailwind CSS, html2canvas
- Backend: Express, Axios
- Tooling: Nx, TypeScript, Vitest/Jest, Docker

## Project Structure

- `frontend/`: Vite React app and UI tests
- `backend/`: Express API and unit tests
- `frontend-e2e/`, `backend-e2e/`: E2E test projects (Cypress/Jest configs)
- `docker-compose.yml`: Local dev and test containers

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- Docker (optional, for containerized runs)

### Install dependencies

```bash
npm install
```

### Run locally (Nx)

```bash
# Terminal 1
npx nx serve backend

# Terminal 2
npx nx serve frontend
```

Frontend runs on `http://localhost:4200` and backend on `http://localhost:3000`.

## API Endpoints

- `POST /api/order` - save an order
- `GET /api/order` - fetch last saved order
- `GET /api/rates` - CAD to USD/EUR exchange rates (falls back to defaults if the external API fails)

## Testing

```bash
npx nx test frontend
npx nx test backend
```

## Docker

```bash
docker-compose up --build
```

Run tests via Docker:

```bash
docker-compose up test-frontend
docker-compose up test-backend
```

## Notes

- Orders are stored in memory only, so they reset when the backend restarts.
- Exchange rates are fetched from a third-party API; failures fall back to static values.
