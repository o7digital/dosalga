// Ordered MX gift picks. IDs only rank items already present in the public catalogue.
// The second pick doubles as the category photo so the first row feels distinct.
const picks = {
  'womens-jackets': [39710, 39834, 39722],
  bags: [30838, 31504, 30891],
  'men-sweater': [17690, 17821, 17278, 17464, 17901],
  'womens-shoes': [41854, 42211],
  watches: [13075, 13012, 12995, 12977],
  'men-jacket': [17999, 30081, 18572, 18538, 18475],
  caps: [32861, 33028],
  'mens-shoes': [40445, 39914],
  'womens-sportswear': [20437, 20293],
  electronics: [12523, 12618, 13239, 12881],
  corbatas: [16955, 17019, 17059, 17181],
  'travel-bags': [30901, 30919],
  briefcase: [15702, 15660],
  'mens-tshirts': [38116],
  hats: [32305, 32333, 32261, 32284, 32228],
  pans: [39335],
  'womens-leggings': [22560],
  'womens-swimsuit': [30770],
  shoes: [15388, 13921, 15532, 15480, 13833, 15428],
};

const categoryOrder = Object.keys(picks);
const rank = (list, id) => {
  const index = list.indexOf(id);
  return index === -1 ? Infinity : index;
};

const available = product => product.stock_status === 'instock' && product.purchasable !== false;

export function buildCategories(products) {
  const groups = new Map();
  for (const product of products) {
    for (const category of product.categories || []) {
      const id = String(category.id);
      if (!groups.has(id)) groups.set(id, { ...category, id, products: [] });
      groups.get(id).products.push(product);
    }
  }

  const categories = [...groups.values()].sort((a, b) =>
    rank(categoryOrder, a.slug) - rank(categoryOrder, b.slug) || a.name.localeCompare(b.name)
  );
  for (const group of categories) {
    const priority = picks[group.slug] || [];
    group.products.sort((a, b) =>
      Number(available(b)) - Number(available(a)) ||
      rank(priority, a.id) - rank(priority, b.id)
    );
    const cover = group.products.find(product => product.id === priority[1] && available(product));
    group.cover = cover || group.products[0];
  }
  return categories;
}

// Take one item per category each round. A product may belong to multiple groups.
function interleave(groups) {
  const remaining = new Set(groups.flat());
  const result = [];
  const positions = groups.map(() => 0);
  while (remaining.size) {
    groups.forEach((group, index) => {
      while (positions[index] < group.length) {
        const product = group[positions[index]++];
        if (remaining.delete(product)) {
          result.push(product);
          break;
        }
      }
    });
  }
  return result;
}

export function recommendProducts(products, categories) {
  const groups = categories.map(category => category.products);
  const ungrouped = products.filter(product => !product.categories?.length);
  if (ungrouped.length) groups.push(ungrouped);

  return [
    ...interleave(groups.map(group => group.filter(available))),
    ...interleave(groups.map(group => group.filter(product => !available(product)))),
  ];
}

const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function filterProducts(products, categoryId, query) {
  const term = normalize(query.trim());
  return products.filter(product => {
    const categories = product.categories || [];
    if (categoryId && !categories.some(category => String(category.id) === categoryId)) return false;
    if (!term) return true;
    return normalize([
      product.name, product.slug, product.short_description, product.description, product.sku,
      ...categories.map(category => category.name),
    ].join(' ')).includes(term);
  });
}
