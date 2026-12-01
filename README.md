This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `pages/index.js`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/api-routes/introduction) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `pages/api/hello.js`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/api-routes/introduction) instead of React pages.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

### Catalogue MX et achats

Le catalogue public, les recherches, les catégories et le sitemap ne contiennent
que les lignes actives dont la dernière proposition est verte dans l'admin
(`woo_verified` avec la même date de proposition, le même prix et la même devise
que la fiche actuelle, sans données source en attente de contrôle). Une fiche qui
repasse en jaune disparaît aussi des recherches, des catégories et du sitemap.
Les fiches non validées, archivées ou bloquées ne sont pas accessibles directement.

Les achats s'activent avec `NEXT_PUBLIC_COMMERCE_ENABLED=true` au moment du build.
Le panier est actualisé à sa restauration et avant le paiement ; le serveur
vérifie à nouveau l'approbation, le stock et les variantes avant toute création
de commande. Le prix MXN vient de Railway. Un ancien panier ne permet pas de
commander un produit retiré de la sélection.

Vérification : `node --test tests/*.test.mjs`. Pour exercer aussi le filtre SQL
avant pagination, définir `CATALOG_APPROVAL_TEST_DATABASE_URL` vers une base
PostgreSQL de test ; les fixtures restent dans une requête, sans modifier de table.
