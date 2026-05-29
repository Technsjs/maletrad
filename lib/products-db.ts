import { db } from "./firebase";
import { collection, getDocs, doc, setDoc } from "firebase/firestore";

export interface Product {
  id: string;
  name: string;
  price: number;
  categoryId: string;
  /** @deprecated — use categoryId */
  collection?: "wedding" | "accessories";
  woodType?: string;
  beadType?: string;
  length?: string;
  weight?: string;
  collar?: string;
  materials?: string;
  narrative: string;
  details: string[];
  imageUrls: string[]; // Support for multiple images (first is primary)
  customMsg: string;
}

export const defaultProducts: Product[] = [
  {
    id: "royal-coral",
    name: "The Royal Iyun Coral Strand",
    price: 280,
    categoryId: "beads",
    beadType: "Genuine Benin Coral Beads",
    collar: "14k Gold Divider Beads",
    narrative: "A beautiful double-row of polished red coral beads (Iyun) hand-made for traditional grooms. It stands for royalty, honor, and the rich cultural history of your family.",
    details: [
      "Genuine Benin Coral Beads",
      "Polished red coral beads (Iyun)",
      "14k Gold divider beads",
      "Traditional double-row design",
      "Comes in a beautiful velvet box"
    ],
    imageUrls: ["/royal_coral.png", "/onyx_chief.png"],
    customMsg: "Hello MaleTrad, I am interested in ordering the custom Royal Iyun Coral Strand (€280 / ₦250,000)."
  },
  {
    id: "sovereign-eagle",
    name: "The Sovereign Eagle Wood Staff",
    price: 320,
    categoryId: "staff",
    woodType: "Strong African Iroko Wood",
    collar: "Solid Brass Connector Rings",
    length: "Custom size based on your height",
    weight: "Heavy ceremonial weight",
    narrative: "A beautiful hand-carved wooden staff with a strong eagle handle. It represents leadership and family strength. Made to fit your exact height.",
    details: [
      "Strong African Iroko wood shaft",
      "Beautiful hand-carved eagle head handle",
      "Solid brass connector rings",
      "Polished with natural wood oils",
      "Cut to fit your exact height and walking size"
    ],
    imageUrls: ["/sovereign_eagle.png", "/iron_coronation.png"],
    customMsg: "Hello MaleTrad, I would like to order the hand-carved Sovereign Eagle Wood Staff (€320 / ₦280,000)."
  },
  {
    id: "onyx-chief",
    name: "The Onyx & Silver Chief Strand",
    price: 220,
    categoryId: "beads",
    beadType: "Big Shiny Black Onyx",
    collar: "Real Sterling Silver Divider Beads",
    narrative: "A modern, bold necklace for men made from heavy black volcanic stones. A very handsome piece for modern traditional weddings.",
    details: [
      "Big 14mm shiny black onyx beads",
      "Real sterling silver divider beads",
      "Strong double-threaded design",
      "Strong handmade silver lock",
      "Comes in a nice linen gift bag"
    ],
    imageUrls: ["/onyx_chief.png", "/royal_coral.png"],
    customMsg: "Hello MaleTrad, I am interested in purchasing 'The Onyx & Silver Chief Strand' necklace (€220 / ₦190,000)."
  },
  {
    id: "iron-coronation",
    name: "The Forged Iron Coronation Staff",
    price: 350,
    categoryId: "staff",
    woodType: "Hammered Solid Iron",
    collar: "Real Leather Wrapped Handle",
    length: "Custom size based on your height",
    weight: "Heavy iron feel",
    narrative: "A heavy, real iron staff that represents strength and leadership. Hand-shaped by local ironworkers.",
    details: [
      "Strong hammered iron body",
      "Traditional round crown handle",
      "Real leather wrapped handle",
      "Coated with natural wax to prevent rust",
      "Sized to fit your height perfectly"
    ],
    imageUrls: ["/iron_coronation.png", "/sovereign_eagle.png"],
    customMsg: "Hello MaleTrad, I would like to order 'The Forged Iron Coronation Staff' (€350 / ₦310,000)."
  },
  {
    id: "royal-fila",
    name: "The Royal Aso-Oke Fila Cap",
    price: 85,
    categoryId: "cap",
    materials: "Hand-Woven Aso-Oke & Soft Velvet",
    narrative: "A beautiful groom's cap made just for you. Hand-woven to match perfectly with our traditional red coral beads.",
    details: [
      "Real hand-woven Aso-Oke wedding fabric",
      "Lined with beautiful soft velvet",
      "Made to fit your exact head size",
      "Stays neat and firm on your head",
      "Matches perfectly with our coral beads"
    ],
    imageUrls: ["/royal_fila.png", "/beaded_groom_purse.png"],
    customMsg: "Hello MaleTrad, I would like to order a custom-sized Royal Aso-Oke Fila cap (€85 / ₦75,000)."
  },
  {
    id: "beaded-clutch",
    name: "The Beaded Leather Wedding Purse",
    price: 140,
    categoryId: "bag",
    materials: "High-Quality Leather & Coral Trims",
    narrative: "A clean leather wedding bag decorated with hand-sewn coral bead patterns. A perfect match for wedding outfits.",
    details: [
      "Real high-quality black leather",
      "Beautiful hand-sewn Benin coral beads",
      "Inside pockets for your phone and money",
      "Easy magnetic snap closure",
      "Made by hand in small numbers"
    ],
    imageUrls: ["/beaded_groom_purse.png", "/royal_fila.png"],
    customMsg: "Hello MaleTrad, I am interested in purchasing 'The Beaded Leather Wedding Purse' (€140 / ₦120,000)."
  },
  {
    id: "oyink-chrono",
    name: "The Oyink Chrono Steel & Gold Watch",
    price: 380,
    categoryId: "watch",
    materials: "Strong Stainless Steel, 18k Gold Plating",
    narrative: "A bold luxury timepiece designed to complement premium Agbada and Senator outfits. Featuring a deep ocean blue face and polished gold-plated links that match your coral beads.",
    details: [
      "High-grade strong stainless steel case",
      "Shiny 18k yellow gold-plated links",
      "Beautiful blue watch face with gold indices",
      "Accurate Japanese quartz timing",
      "Perfect styling match for elite traditional ensembles"
    ],
    imageUrls: ["/oyink_chrono.png", "/luxury_watch_ring.png"],
    customMsg: "Hello Oyink Jewelry, I am interested in ordering your Oyink Chrono Steel & Gold Watch (€380 / ₦340,000)."
  },
  {
    id: "gold-cuban-chain",
    name: "The Imperial Gold Cuban Link Chain",
    price: 220,
    categoryId: "chain",
    materials: "Solid Stainless Steel, 18k Gold Plated",
    narrative: "A heavy, high-polished gold chain crafted to sit perfectly over high-collar traditional Senator tops and Kaftans. An essential piece of jewelry for the modern chieftain.",
    details: [
      "Premium solid steel Cuban link chain",
      "Perfect weight and drape on traditional necklines",
      "Extremely durable, rust-resistant 18k gold plate finish",
      "Reinforced custom clasp for high security",
      "Brings a modern bold presence to classic traditional wear"
    ],
    imageUrls: ["/gold_cuban_chain.png", "/oyink_chrono.png"],
    customMsg: "Hello Oyink Jewelry, I am interested in ordering the Imperial Gold Cuban Link Chain (€220 / ₦190,000)."
  },
  {
    id: "onyx-gold-studs",
    name: "Royal Onyx Gold Stud Earrings",
    price: 85,
    categoryId: "earrings",
    materials: "Natural Black Onyx & 18k Gold Plating",
    narrative: "Classic black onyx stud earrings in textured 18k gold bezels. Perfect for the modern groom who wants a subtle, high-prestige touch that matches the Onyx Chief bead strand.",
    details: [
      "Genuine black onyx center stones",
      "18k yellow gold-plated settings",
      "Secure screw-back closures for comfortable wear",
      "Hypoallergenic and safe for daily use",
      "Adds a sophisticated, elite detail to men's traditional caps and fits"
    ],
    imageUrls: ["/onyx_gold_studs.png", "/luxury_watch_ring.png"],
    customMsg: "Hello Oyink Jewelry, I am interested in purchasing the Royal Onyx Gold Stud Earrings (€85 / ₦75,000)."
  },
  {
    id: "imperial-watch-ring",
    name: "The Oyink Luxury Watch-Ring",
    price: 160,
    categoryId: "ring",
    materials: "Polished 18k Gold Plate, Quartz Movement",
    narrative: "A unique, fully functional watch set inside a textured gold statement ring. This bold, modern piece is a conversation starter designed to elevate your outfit and command attention.",
    details: [
      "Fully working tiny watch dial with quartz accuracy",
      "Textured warm yellow gold band plating",
      "Accurate battery-powered quartz movement",
      "Adjustable band to fit any finger size",
      "A highly unique signature accessory that merges watchmaking with jewelry"
    ],
    imageUrls: ["/luxury_watch_ring.png", "/oyink_chrono.png"],
    customMsg: "Hello Oyink Jewelry, I would love to purchase the Oyink Luxury Watch-Ring (€160 / ₦140,000)."
  }
];

const isClient = typeof window !== "undefined";

// Fetch local storage products
export function getLocalStorageProducts(): Product[] {
  if (!isClient) return [];
  try {
    const stored = localStorage.getItem("maletrad_custom_products");
    return stored ? JSON.parse(stored) : [];
  } catch (err) {
    console.error("Failed to read from localStorage:", err);
    return [];
  }
}

// Save local storage products
export function saveLocalStorageProducts(products: Product[]) {
  if (!isClient) return;
  try {
    localStorage.setItem("maletrad_custom_products", JSON.stringify(products));
  } catch (err) {
    console.error("Failed to write to localStorage:", err);
  }
}

// Fetch products from Firestore
export async function fetchProductsFromFirestore(): Promise<Product[]> {
  try {
    if (!db) {
      throw new Error("Firestore db is not initialized.");
    }
    const querySnapshot = await getDocs(collection(db, "products"));
    const products: Product[] = [];
    querySnapshot.forEach((doc) => {
      products.push(doc.data() as Product);
    });
    return products;
  } catch (err) {
    console.warn("Failed to fetch from Firestore:", err);
    throw err;
  }
}

// Fetch products from unified source: Firestore -> localStorage -> Default Catalog
export async function fetchProducts(): Promise<Product[]> {
  const mergedProducts = [...defaultProducts];

  // 1. Try to fetch custom products from Firestore
  try {
    const firestoreProducts = await fetchProductsFromFirestore();
    if (firestoreProducts.length > 0) {
      firestoreProducts.forEach(fp => {
        const idx = mergedProducts.findIndex(p => p.id === fp.id);
        if (idx > -1) {
          mergedProducts[idx] = fp;
        } else {
          mergedProducts.push(fp);
        }
      });
      return mergedProducts;
    }
  } catch (err) {
    // Firestore failed or is empty
  }

  // 2. Try to fetch from LocalStorage
  const localProducts = getLocalStorageProducts();
  localProducts.forEach(lp => {
    const idx = mergedProducts.findIndex(p => p.id === lp.id);
    if (idx > -1) {
      mergedProducts[idx] = lp;
    } else {
      mergedProducts.push(lp);
    }
  });

  return mergedProducts;
}

// Save product to database: Firestore + LocalStorage
export async function addProductToDatabase(product: Product): Promise<void> {
  // 1. Save to localStorage immediately for instant feedback
  const localProducts = getLocalStorageProducts();
  const existingIdx = localProducts.findIndex(p => p.id === product.id);
  if (existingIdx > -1) {
    localProducts[existingIdx] = product;
  } else {
    localProducts.push(product);
  }
  saveLocalStorageProducts(localProducts);

  // 2. Save to Firestore if available
  try {
    if (db) {
      await setDoc(doc(db, "products", product.id), product);
      console.log(`Product ${product.id} successfully written to Firestore.`);
    }
  } catch (err) {
    console.warn("Failed to write to Firestore, saved to localStorage only:", err);
    throw new Error("Saved locally only. Firestore is not fully configured or connected.");
  }
}
