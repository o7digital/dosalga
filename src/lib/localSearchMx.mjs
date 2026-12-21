// Each query points to a representative catalogue item. Featured queries also
// link to their collection from the footer so shoppers can compare models.
const groups = {
  'womens-swimsuit': [
    { term: 'trajes de baño de una pieza', id: 30770, featured: true },
    { term: 'bikinis de dos piezas', id: 26762, featured: true },
    { term: 'tankini con falda', id: 26577 },
    { term: 'trajes de baño de maternidad', id: 28292 },
    { term: 'trajes de baño en tallas extra', id: 30023, featured: true },
  ],
  'womens-shoes': [
    { term: 'mocasines de piel para mujer', id: 41879, featured: true },
    { term: 'balerinas de malla', id: 42608, featured: true },
    { term: 'zapatos de tacón bajo para oficina', id: 42476 },
    { term: 'zapatos Mary Jane', id: 41682 },
  ],
  'mens-shoes': [
    { term: 'tenis de malla para correr', id: 39964, featured: true },
    { term: 'tenis altos de lona para hombre', id: 40292 },
    { term: 'botas de trabajo para hombre', id: 37085, featured: true },
    { term: 'botines de vestir', id: 36409 },
  ],
  shoes: [
    { term: 'sandalias de punta cerrada', id: 15532, featured: true },
    { term: 'sandalias en tallas extra', id: 15480 },
    { term: 'tenis casuales sin agujetas', id: 41960 },
  ],
  electronics: [
    { term: 'audífonos Bluetooth', id: 12523, featured: true },
    { term: 'audífonos gamer con micrófono', id: 12568 },
    { term: 'miniproyectores LED', id: 12112, featured: true },
    { term: 'cargadores inalámbricos para celular', id: 12515 },
    { term: 'cargadores USB-C para auto', id: 11719 },
  ],
  briefcase: [
    { term: 'maletas de cabina con ruedas', id: 31429, featured: true },
    { term: 'maletas de 20 pulgadas', id: 31956 },
    { term: 'maletines de piel para laptop', id: 15702, featured: true },
    { term: 'maletines para computadora', id: 14025 },
  ],
  'travel-bags': [
    { term: 'bolsas de viaje plegables', id: 31156, featured: true },
    { term: 'bolsas de viaje de piel', id: 30919 },
    { term: 'bolsas de viaje con ruedas', id: 30943 },
    { term: 'portatrajes de viaje', id: 31210 },
  ],
  bags: [
    { term: 'bolsas de mano de piel', id: 13156, featured: true },
    { term: 'bolsas deportivas de lona', id: 31489 },
    { term: 'mochilas para gimnasio', id: 13175 },
    { term: 'bolsas con compartimento para ropa húmeda', id: 31276 },
  ],
  watches: [
    { term: 'relojes inteligentes con llamadas Bluetooth', id: 13075, featured: true },
    { term: 'relojes deportivos digitales', id: 12953 },
    { term: 'relojes de cuarzo para hombre', id: 13012 },
    { term: 'relojes con correa de acero', id: 13012 },
  ],
  'womens-sportswear': [
    { term: 'sudaderas con capucha para mujer', id: 20437, featured: true },
    { term: 'tops deportivos de manga larga', id: 19979 },
    { term: 'sudaderas con cierre', id: 19527 },
    { term: 'pantalones de yoga', id: 18718 },
  ],
  'womens-leggings': [
    { term: 'leggings de tiro alto', id: 22560, featured: true },
    { term: 'leggings sin costuras', id: 21552 },
    { term: 'leggings para yoga', id: 22457 },
    { term: 'leggings deportivos en tallas extra', id: 22533 },
    { term: 'pantalones de yoga acampanados', id: 20741 },
  ],
  'mens-tshirts': [
    { term: 'playeras de algodón para hombre', id: 15978, featured: true },
    { term: 'playeras tipo polo de manga corta', id: 38185 },
    { term: 'camisas de manga larga', id: 38556 },
    { term: 'camisas de algodón a cuadros', id: 38288 },
  ],
  'men-sweater': [
    { term: 'suéteres de cuello alto para hombre', id: 17821, featured: true },
    { term: 'suéteres tejidos de rayas', id: 17901 },
    { term: 'cárdigans de manga larga', id: 17344 },
    { term: 'suéteres de lana para hombre', id: 17690 },
  ],
  pans: [
    { term: 'pantalones deportivos para hombre', id: 38771, featured: true },
    { term: 'pantalones para correr', id: 39260 },
    { term: 'mallas de compresión', id: 38788 },
    { term: 'shorts deportivos de malla', id: 39062 },
  ],
  'womens-jackets': [
    { term: 'chamarras acolchadas para mujer', id: 39710, featured: true },
    { term: 'chamarras cortas con capucha', id: 21406 },
    { term: 'chalecos de tela polar', id: 39754 },
    { term: 'chamarras de mezclilla para mujer', id: 15292 },
  ],
  'men-jacket': [
    { term: 'chamarras de pana para hombre', id: 18235, featured: true },
    { term: 'chamarras de mezclilla', id: 18180 },
    { term: 'chamarras de tela polar', id: 17999 },
    { term: 'chamarras con forro polar', id: 30081 },
  ],
  caps: [
    { term: 'gorras de béisbol ajustables', id: 33008, featured: true },
    { term: 'gorras de malla transpirable', id: 32983 },
    { term: 'gorras bordadas', id: 33028 },
    { term: 'gorras de visera curva', id: 32861 },
  ],
  hats: [
    { term: 'sombreros tipo bucket de algodón', id: 32305 },
    { term: 'sombreros de ala ancha', id: 32333, featured: true },
    { term: 'sombreros para pesca con cubrenuca', id: 32284 },
  ],
  corbatas: [
    { term: 'corbatas de jacquard', id: 17181, featured: true },
    { term: 'corbatas de rayas', id: 17059 },
    { term: 'corbatas para boda', id: 14584 },
    { term: 'moños de vestir', id: 15079 },
    { term: 'juegos de corbata y pañuelo de bolsillo', id: 16955 },
  ],
};

export const localSearchLabel = term => term + ' en Ciudad de México (CDMX)';

export const footerSearches = Object.entries(groups).flatMap(([slug, terms]) =>
  terms.filter(term => term.featured).map(({ term }) => ({ slug, term }))
);

export function collectionSearches(slug, products) {
  if (!Object.hasOwn(groups, slug)) return [];
  const visible = new Set(products.map(product => product.id));
  return groups[slug].filter(({ id }) => visible.has(id));
}
