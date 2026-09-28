# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Deploy

* **Backend address:** set the environment variable `VITE_API_URL` when building, for example
  `https://my-backend.onrender.com/api`. If it is not set, `http://localhost:8080/api` is used.
  (Vite reads it at build time, so change it, then build again.) The backend must list this site in its `CORS_ORIGINS`.
* **Page refresh on a static host:** the app uses client-side routes such as `/statistics`. A static host must
  answer every address with `index.html`. `public/_redirects` does this on **Netlify**, and `vercel.json` does it on **Vercel**.
* **Demo banner:** every page shows "Student project demo. Not an emergency service..." (`src/DemoBanner.jsx`, used in `Shell.jsx`).
