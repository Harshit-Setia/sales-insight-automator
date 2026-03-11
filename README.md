# Sales Insight Automator

A quick-response tool that securely accepts an uploaded CSV or Excel file containing sales data, uses AI (Google Gemini) to generate an executive brief, and automatically emails the generated summary directly to the requested user.

## Architecture

* **Frontend**: React/TypeScript using Vite.
* **Backend**: Node.js/Express with simple API key authorization.
* **LLM**: Google Generative AI (Gemini).
* **Delivery**: NodeMailer (SMTP email).

## Prerequisites

- Docker and Docker Compose
- Google Gemini API Key
- SMTP credentials (e.g., Gmail App Password or SendGrid)

## Environment Variables

Copy `.env.example` to `.env` in the root folder, and fill in the required keys before running.

## Running the Application Locally (Docker)

To spin up the entire application inside Docker containers (both Frontend and Backend):

```bash
docker-compose up --build
```

- **Frontend**: http://localhost:8080
- **Backend API Docs (Swagger)**: http://localhost:8000/api-docs

## Security & Rate Limiting

The backend features standard API key protection. Clients must send the `x-api-key` header matching the backend's environment variables to parse the CSV and send the email.

## Development

If working outside Docker:

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
