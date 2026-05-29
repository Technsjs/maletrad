import { defaultProducts, fetchProductsFromFirestore, type Product } from "./products-db";

/** Product catalog for API routes (Firestore + defaults, no localStorage). */
export async function getServerProductCatalog(): Promise<Product[]> {
  const merged = [...defaultProducts];
  try {
    const fromFirestore = await fetchProductsFromFirestore();
    fromFirestore.forEach((fp) => {
      const idx = merged.findIndex((p) => p.id === fp.id);
      if (idx > -1) merged[idx] = fp;
      else merged.push(fp);
    });
  } catch {
    // use defaults only
  }
  return merged;
}
