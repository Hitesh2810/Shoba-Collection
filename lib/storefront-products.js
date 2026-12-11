import { getPublicImageCode } from "@/lib/catalog-data";

export function getStorefrontProductName(item) {
  const savedName = item.productName || item.product_name || item.name;
  return savedName || `${item.category} ${getPublicImageCode(item)}`;
}

export function getStorefrontProductSearchText(item) {
  return [
    item.productName,
    item.product_name,
    item.name,
    item.fileName,
    item.imageCode,
    getPublicImageCode(item),
    item.category,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}
