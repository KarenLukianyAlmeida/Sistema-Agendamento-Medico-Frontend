# Sistema de Agendamento Médico — Front-end

Frontend foundation for a medical appointment scheduling application. It contains a static landing page and a React application with placeholder Login and Register pages.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL to view the landing page. Its Login and Register links open the corresponding React routes in `app.html`.

## Project structure

- `index.html` — landing page entry point.
- `app.html` — React application entry point.
- `src/App.jsx` — hash-based Login and Register routes.
- `src/pages/` — placeholder pages with links to each other and back to the landing page.
- `js/landing.js` — loads the landing page's specialties and doctors from the API.

The authentication and protected-route foundation has been removed. The Login and Register pages currently contain no authentication logic or API calls.
