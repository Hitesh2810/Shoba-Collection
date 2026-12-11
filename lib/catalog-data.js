export const MAX_IMAGE_CAPACITY = 10000;

export const categoryCatalog = [
  { id: "all", name: "All" },
  { id: "rings", name: "Rings" },
  { id: "bangles", name: "Bangles" },
  { id: "earrings", name: "Earrings" },
  { id: "necklaces", name: "Necklaces" },
  { id: "sets", name: "Jewellery Sets" },
  { id: "anklets", name: "Anklets" },
  { id: "fashion", name: "Fashion Jewellery" },
  { id: "antique", name: "Antique Jewellery" },
  { id: "anti-tarnish", name: "Anti-Tarnish Jewellery" },
  { id: "other", name: "Other" },
];

export const categoryCodePrefixes = {
  Rings: "R",
  Bangles: "B",
  Earrings: "E",
  Necklaces: "N",
  "Jewellery Sets": "JS",
  Anklets: "A",
  "Fashion Jewellery": "F",
  "Antique Jewellery": "AJ",
  "Anti-Tarnish Jewellery": "AT",
  Other: "O",
};

export const productImages = [
  {
    id: "1",
    imageCode: "TX120S1",
    enteredNumber: 120,
    serialNumber: 1,
    category: "Rings",
    imageUrl:
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-11-01T09:30:00.000Z",
  },
  {
    id: "2",
    imageCode: "TX150S2",
    enteredNumber: 150,
    serialNumber: 2,
    category: "Bangles",
    imageUrl:
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-11-02T11:45:00.000Z",
  },
  {
    id: "3",
    imageCode: "TX1324S3",
    enteredNumber: 1324,
    serialNumber: 3,
    category: "Earrings",
    imageUrl:
      "https://images.unsplash.com/photo-1535632787350-4e68ef0ac584?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-11-03T15:15:00.000Z",
  },
  {
    id: "4",
    imageCode: "TX250S4",
    enteredNumber: 250,
    serialNumber: 4,
    category: "Necklaces",
    imageUrl:
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-11-04T12:00:00.000Z",
  },
  {
    id: "5",
    imageCode: "TX450S5",
    enteredNumber: 450,
    serialNumber: 5,
    category: "Jewellery Sets",
    imageUrl:
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-11-05T09:00:00.000Z",
  },
  {
    id: "6",
    imageCode: "TX520S6",
    enteredNumber: 520,
    serialNumber: 6,
    category: "Anklets",
    imageUrl:
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-11-05T10:20:00.000Z",
  },
];

let liveImages = [...productImages];
const categorySerials = Object.fromEntries(
  categoryCatalog
    .filter((category) => category.name !== "All")
    .map((category) => [
      category.name,
      productImages.filter((image) => image.category === category.name).length,
    ]),
);

export function readCatalogImages() {
  return [...liveImages].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getCategoryName(category) {
  return categoryCatalog.find((item) => item.name === category)?.name ?? category;
}

export function getCategoryPrefix(category) {
  return categoryCodePrefixes[category] ?? categoryCodePrefixes.Other;
}

export function getPublicImageCode(image) {
  const legacySuffix = String(image.imageCode || "").match(/^TX\d+(.+)$/i)?.[1];
  if (legacySuffix && !/^S\d+$/i.test(legacySuffix)) return legacySuffix;
  return `${getCategoryPrefix(image.category)}${image.categorySerialNumber ?? image.serialNumber ?? 0}`;
}

export function generateImageCode(category, serialNumber) {
  return `TX${getCategoryPrefix(category)}${serialNumber}`;
}

export function formatCurrency(value) {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value));
}

export function getNextCategorySerial(category) {
  return (categorySerials[category] ?? 0) + 1;
}

export function allocateNextSerial(category) {
  categorySerials[category] = getNextCategorySerial(category);
  return categorySerials[category];
}

export function createImageRecord({ imageUrl, category, fileName }) {
  const serialNumber = allocateNextSerial(category);
  const imageCode = generateImageCode(category, serialNumber);
  const record = {
    id: crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
    imageCode,
    enteredNumber: serialNumber,
    serialNumber,
    categorySerialNumber: serialNumber,
    category,
    imageUrl,
    createdAt: new Date().toISOString(),
    fileName,
  };

  liveImages = [record, ...liveImages];
  return record;
}

export function deleteImageRecord(id) {
  liveImages = liveImages.filter((item) => item.id !== id);
}

export function updateImageRecord(id, updates) {
  liveImages = liveImages.map((item) => {
    if (item.id !== id) return item;

    const category = updates.category || item.category;
    const serialNumber = category === item.category ? item.serialNumber : allocateNextSerial(category);
    return {
      ...item,
      ...updates,
      category,
      serialNumber,
      categorySerialNumber: serialNumber,
      imageCode: generateImageCode(category, serialNumber),
    };
  });
}

export function getDashboardStats() {
  const images = readCatalogImages();
  const totalOriginalCostInCents = images.reduce(
    (total, image) => total + Math.round((image.originalCost || 0) * 100),
    0,
  );
  const totalRetailCostInCents = images.reduce(
    (total, image) => total + Math.round((image.retailCost || 0) * 100),
    0,
  );
  const originalCost = totalOriginalCostInCents / 100;
  const retailCost = totalRetailCostInCents / 100;
  return {
    originalCost,
    retailCost,
    profit: retailCost - originalCost,
    recentUploads: images.slice(0, 4),
  };
}

export function filterImages({ category = "All", search = "" }) {
  const normalizedCategory = category === "All" ? "" : category;
  const normalizedSearch = search.trim().toLowerCase();

  return readCatalogImages().filter((image) => {
    const matchesCategory = !normalizedCategory || image.category === normalizedCategory;
    const matchesQuery =
      !normalizedSearch || image.imageCode.toLowerCase().includes(normalizedSearch);

    return matchesCategory && matchesQuery;
  });
}

export function validateImageFile(file) {
  const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  const maxSize = 5 * 1024 * 1024;

  if (!file) {
    return { valid: false, error: "No file selected." };
  }

  const fileType = file.type || "";
  const fileExtension = (file.name || "").split(".").pop()?.toLowerCase();

  if (!allowed.includes(fileType) && !["jpg", "jpeg", "png", "webp"].includes(fileExtension)) {
    return { valid: false, error: "Unsupported image type. Use JPG, JPEG, PNG, or WEBP." };
  }

  if (file.size > maxSize) {
    return { valid: false, error: "File is too large. Maximum size is 5MB." };
  }

  return { valid: true };
}
