import { getPublicImageCode } from "@/lib/catalog-data";

export function getStorefrontProductName(item) {
  const savedName = item.productName || item.product_name || item.name;
  return savedName || `${item.category} ${getPublicImageCode(item)}`;
}

function getSearchWords(value) {
  return String(value || "").toLowerCase().match(/[a-z0-9]+/g) || [];
}

export function matchesStorefrontProductSearch(item, query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return true;

  const codes = [item.imageCode, getPublicImageCode(item)].filter(Boolean);
  if (codes.some((code) => String(code).toLowerCase().includes(normalizedQuery))) {
    return true;
  }

  const queryWords = getSearchWords(normalizedQuery);
  const productWords = [
    item.productName,
    item.product_name,
    item.name,
    item.fileName,
    item.category,
  ]
    .filter(Boolean)
    .flatMap(getSearchWords);

  return queryWords.length > 0 && queryWords.every((queryWord) => (
    productWords.some((productWord) => productWord.startsWith(queryWord))
  ));
}
