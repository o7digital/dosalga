import Head from 'next/head';
import { SITE, jsonLd } from '@/src/lib/storeSeo.mjs';

export default function StoreHead({ lang, path, enPath, title, description, image, type = 'website', schema }) {
  const english = lang === 'en';
  const esUrl = SITE + path;
  const enUrl = SITE + (enPath || (path === '/' ? '/en' : '/en' + path));
  const canonical = english ? enUrl : esUrl;
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <link rel="alternate" hrefLang="es-MX" href={esUrl} />
      <link rel="alternate" hrefLang="en-MX" href={enUrl} />
      <link rel="alternate" hrefLang="x-default" href={esUrl} />
      <meta property="og:locale" content={english ? 'en_MX' : 'es_MX'} />
      <meta property="og:site_name" content="Dosalga" />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {image && <meta property="og:image" content={image} />}
      {schema && <script key="store-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />}
    </Head>
  );
}
