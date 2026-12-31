# App projects

Keep each independently navigable application in its own folder:

- `portfolio/` contains the public personal site.
- `f1/` contains the internal Formula 1 race centre.

To add another app, create `src/app/projects/<project-name>/`, keep its pages and project-specific services/assets together, and add its entry route to `src/app/app.routes.ts`. Shared Angular bootstrap and root routing remain in `src/app/`.
