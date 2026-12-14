# Employee Management System — Frontend

React.js frontend for the Employee Management System, built with [Vite](https://vite.dev/) and JavaScript.

## Tech Stack

| Tool | Purpose |
|---|---|
| React 19 | UI library |
| Vite 8 | Build tool and dev server |
| ESLint | Linting |
| Vite DevTools | Development debugging |

## Prerequisites

- Node.js >= 18
- npm >= 9

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and set the values for your local environment (see `.env.example` for descriptions).

### 3. Start the development server

```bash
npm run dev
```

The app runs at `http://localhost:5173`. API requests prefixed with `/api` are proxied to the Spring Boot backend at the URL defined in `VITE_API_BASE_URL`.

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Build for production (output: `dist/`) |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across all source files |

## Project Structure

```
employee-management-frontend/
├── public/               # Static assets served as-is
├── src/                  # Application source code
│   ├── assets/           # Images, fonts, and other static imports
│   ├── App.jsx           # Root application component
│   └── main.jsx          # Entry point — mounts React into index.html
├── .env.example          # Template for required environment variables
├── .gitignore
├── eslint.config.js      # ESLint flat config
├── index.html            # HTML entry point
├── package.json
└── vite.config.js        # Vite configuration (plugins, dev server proxy)
```

## Environment Variables

All variables must be prefixed with `VITE_` to be exposed to the browser bundle. See `.env.example` for the full list.

## Backend

This frontend communicates with a Spring Boot REST API. See the backend repository for setup instructions.

## License

MIT
