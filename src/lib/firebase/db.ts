import fs from "fs";
import path from "path";
import { getAdminDb, isFirebaseAdminConfigured } from "./admin";
import { GROCERY_PRODUCTS, GROCERY_CATEGORIES } from "@/data/groceryData";
import adminProfileSeed from "@/data/admin_profile.json";
import { GroceryProduct, CustomerOrder, CartItem, GroceryCategory } from "@/types/grocery";
import { CustomerRecord } from "@/types/customer";
import { CreateOrderInput } from "../validations/grocery";
import { DEFAULT_ADMIN_PROFILE, AdminProfileData } from "../validations/profile";

async function tryGetAdminDb() {
  if (!isFirebaseAdminConfigured()) return null;
  return getAdminDb();
}

const PRODUCTS_COLLECTION = "products";
const ORDERS_COLLECTION = "orders";
const COUPONS_COLLECTION = "coupons";
const CATEGORIES_COLLECTION = "categories";

const DATA_DIR = path.join(process.cwd(), "src", "data");
const LOCAL_ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const LOCAL_CUSTOM_PRODUCTS_FILE = path.join(DATA_DIR, "products_custom.json");
const LOCAL_DELETED_PRODUCTS_FILE = path.join(DATA_DIR, "products_deleted.json");
const LOCAL_PROFILE_FILE = path.join(DATA_DIR, "admin_profile.json");
const LOCAL_CATEGORIES_FILE = path.join(DATA_DIR, "categories.json");
const LOCAL_CUSTOMERS_FILE = path.join(DATA_DIR, "customers.json");

const SEEDED_COUPONS: {
  code: string;
  discountPercent: number;
  minOrderAmount: number;
  active: boolean;
}[] = [];

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(content) as T;
    }
  } catch (err) {
    console.warn(`Local JSON read error (${path.basename(filePath)}):`, err);
  }
  return fallback;
}

function writeJsonFile(filePath: string, data: unknown): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.warn(`Local JSON write error (${path.basename(filePath)}):`, err);
  }
}

function getMergedLocalProducts(): GroceryProduct[] {
  const custom = readJsonFile<GroceryProduct[]>(LOCAL_CUSTOM_PRODUCTS_FILE, []);
  const deleted = readJsonFile<string[]>(LOCAL_DELETED_PRODUCTS_FILE, []);
  if (custom.length === 0 && deleted.length === 0) {
    return GROCERY_PRODUCTS;
  }
  const deletedSet = new Set(deleted);
  const validCustom = custom.filter((p) => p && !deletedSet.has(p.id));
  const customIds = new Set(validCustom.map((p) => p.id));
  return [
    ...validCustom,
    ...GROCERY_PRODUCTS.filter(
      (p) => !customIds.has(p.id) && !deletedSet.has(p.id),
    ),
  ];
}

/**
 * Fetch all products from Firestore (or persistent local catalog overrides + seed fallback)
 */
export async function getProducts(
  category?: string,
  options?: { includeHidden?: boolean },
): Promise<GroceryProduct[]> {
  const includeHidden = Boolean(options?.includeHidden);
  let result: GroceryProduct[] | null = null;

  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      let queryRef: FirebaseFirestore.Query =
        adminDb.collection(PRODUCTS_COLLECTION);
      if (category && category !== "all") {
        queryRef = queryRef.where("category", "==", category);
      }
      const snapshot = await queryRef.get();
      if (!snapshot.empty) {
        result = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as GroceryProduct,
        );
      }
    } catch (error) {
      console.warn("Firestore getProducts failed, using local fallback:", error);
    }
  }

  if (!result) {
    const allLocal = getMergedLocalProducts();
    result =
      category && category !== "all"
        ? allLocal.filter((p) => p.category === category)
        : allLocal;
  }

  return includeHidden ? result : result.filter((p) => !p.isHidden);
}

/**
 * Fetch a single product by ID
 */
export async function getProductById(id: string): Promise<GroceryProduct | null> {
  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      const doc = await adminDb.collection(PRODUCTS_COLLECTION).doc(id).get();
      if (doc.exists) {
        return { id: doc.id, ...doc.data() } as GroceryProduct;
      }
    } catch (error) {
      console.warn("Firestore getProductById error:", error);
    }
  }

  return getMergedLocalProducts().find((p) => p.id === id) || null;
}

/**
 * Save or update a product (local disk + Firestore)
 */
export async function saveProduct(
  product: Partial<GroceryProduct> & { name: string; price: number },
): Promise<GroceryProduct> {
  const productId = product.id || `prod-${Date.now()}`;
  const fullProduct: GroceryProduct = {
    id: productId,
    name: product.name,
    nameEn: product.nameEn || product.name,
    category: product.category || "fruits-vegetables",
    price: Number(product.price),
    originalPrice: product.originalPrice
      ? Number(product.originalPrice)
      : undefined,
    costPrice: product.costPrice ? Number(product.costPrice) : undefined,
    unit: product.unit || "1 unit",
    unitEn: product.unitEn || product.unit || "1 unit",
    rating: product.rating ?? 5,
    reviewsCount: product.reviewsCount ?? 0,
    inStock: product.inStock !== false,
    isHidden: Boolean(product.isHidden),
    stockQuantity: product.stockQuantity ?? 50,
    lowStockThreshold: product.lowStockThreshold ?? 10,
    sku: product.sku || `SB-${Date.now().toString().slice(-4)}`,
    expiryDate: product.expiryDate,
    badge: product.badge,
    badgeEn: product.badgeEn,
    emoji: product.emoji || "",
    imageUrl: product.imageUrl || "",
    description: product.description || "",
    descriptionEn: product.descriptionEn,
    origin: product.origin || "Valencia, España",
    originEn: product.originEn,
  };

  // Persist to local disk overrides
  const custom = readJsonFile<GroceryProduct[]>(LOCAL_CUSTOM_PRODUCTS_FILE, []);
  const deleted = readJsonFile<string[]>(LOCAL_DELETED_PRODUCTS_FILE, []).filter(
    (id) => id !== productId,
  );
  const existingIdx = custom.findIndex((p) => p.id === productId);
  if (existingIdx >= 0) {
    custom[existingIdx] = fullProduct;
  } else {
    custom.unshift(fullProduct);
  }
  writeJsonFile(LOCAL_CUSTOM_PRODUCTS_FILE, custom);
  writeJsonFile(LOCAL_DELETED_PRODUCTS_FILE, deleted);

  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      await adminDb
        .collection(PRODUCTS_COLLECTION)
        .doc(productId)
        .set(fullProduct, { merge: true });
    } catch (error) {
      console.warn("Firestore saveProduct error:", error);
    }
  }

  return fullProduct;
}

/**
 * Toggle visibility (hide/show on storefront) for one or multiple products
 */
export async function setProductsVisibility(
  ids: string[],
  isHidden: boolean,
): Promise<GroceryProduct[]> {
  const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
  const updatedList: GroceryProduct[] = [];

  for (const id of uniqueIds) {
    const existing = await getProductById(id);
    if (existing) {
      const updated = await saveProduct({ ...existing, isHidden });
      updatedList.push(updated);
    }
  }

  return updatedList;
}

/**
 * Delete a product (local disk + Firestore)
 */
export async function deleteProduct(id: string): Promise<boolean> {
  const custom = readJsonFile<GroceryProduct[]>(
    LOCAL_CUSTOM_PRODUCTS_FILE,
    [],
  ).filter((p) => p.id !== id);
  const deleted = Array.from(
    new Set([...readJsonFile<string[]>(LOCAL_DELETED_PRODUCTS_FILE, []), id]),
  );
  writeJsonFile(LOCAL_CUSTOM_PRODUCTS_FILE, custom);
  writeJsonFile(LOCAL_DELETED_PRODUCTS_FILE, deleted);

  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      await adminDb.collection(PRODUCTS_COLLECTION).doc(id).delete();
    } catch (error) {
      console.warn("Firestore deleteProduct error:", error);
    }
  }

  return true;
}

/**
 * Fetch all orders
 */
export async function getOrders(): Promise<CustomerOrder[]> {
  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      const snapshot = await adminDb
        .collection(ORDERS_COLLECTION)
        .orderBy("createdAt", "desc")
        .get();
      return snapshot.docs.map(
        (doc) => ({ orderId: doc.id, ...doc.data() }) as CustomerOrder,
      );
    } catch (error) {
      console.warn("Firestore getOrders error:", error);
    }
  }

  return readJsonFile<CustomerOrder[]>(LOCAL_ORDERS_FILE, []);
}

/**
 * SERVER-SIDE ORDER CALCULATION & CREATION
 * Strict Rule: Never trust client-sent prices, totals or discounts.
 */
export async function createOrder(
  input: CreateOrderInput,
): Promise<CustomerOrder> {
  const verifiedItems: CartItem[] = [];
  let calculatedSubtotal = 0;

  for (const itemInput of input.items) {
    const product = await getProductById(itemInput.id);
    if (!product) {
      throw new Error(`Product with ID ${itemInput.id} not found.`);
    }

    if (product.isHidden) {
      throw new Error(`Product "${product.name}" is currently unavailable.`);
    }

    if (
      !product.inStock ||
      (product.stockQuantity !== undefined &&
        product.stockQuantity < itemInput.quantity)
    ) {
      throw new Error(`Product "${product.name}" has insufficient stock.`);
    }

    const itemTotal = Number((product.price * itemInput.quantity).toFixed(2));
    calculatedSubtotal += itemTotal;

    verifiedItems.push({
      ...product,
      quantity: itemInput.quantity,
    });
  }

  calculatedSubtotal = Number(calculatedSubtotal.toFixed(2));

  let discountAmount = 0;
  let appliedPromo: string | undefined = undefined;

  if (input.couponCode) {
    const coupon = SEEDED_COUPONS.find(
      (c) =>
        c.active &&
        c.code.toUpperCase() === input.couponCode?.toUpperCase().trim(),
    );
    if (coupon && calculatedSubtotal >= (coupon.minOrderAmount || 0)) {
      discountAmount = Number(
        ((calculatedSubtotal * coupon.discountPercent) / 100).toFixed(2),
      );
      appliedPromo = coupon.code;
    }
  }

  const deliveryFee = calculatedSubtotal >= 25 ? 0 : 2.5;
  const calculatedTotal = Number(
    (calculatedSubtotal - discountAmount + deliveryFee).toFixed(2),
  );

  const newOrder: CustomerOrder = {
    orderId: `SB-${Math.floor(100000 + Math.random() * 900000)}`,
    customerName: input.customerName.trim(),
    email: input.email?.trim() || undefined,
    customerUid: input.customerUid?.trim() || undefined,
    phone: input.phone.trim(),
    address: input.address.trim(),
    streetAddress: input.streetAddress.trim(),
    apartment: input.apartment?.trim() || undefined,
    postalCode: input.postalCode.trim(),
    city: input.city.trim(),
    province: input.province.trim(),
    notes: input.notes?.trim() || undefined,
    deliverySlot: input.deliverySlot,
    paymentMethod: input.paymentMethod,
    items: verifiedItems,
    subtotal: calculatedSubtotal,
    discount: discountAmount > 0 ? discountAmount : undefined,
    promoCode: appliedPromo,
    deliveryFee,
    total: calculatedTotal,
    status: "placed",
    createdAt: new Date().toISOString(),
  };

  // 1. Persist to local disk
  const localOrders = readJsonFile<CustomerOrder[]>(LOCAL_ORDERS_FILE, []);
  localOrders.unshift(newOrder);
  writeJsonFile(LOCAL_ORDERS_FILE, localOrders);

  // Decrement stock in local custom overrides too
  const custom = readJsonFile<GroceryProduct[]>(LOCAL_CUSTOM_PRODUCTS_FILE, []);
  for (const item of verifiedItems) {
    const newStock = Math.max(0, (item.stockQuantity ?? 50) - item.quantity);
    const updatedItem: GroceryProduct = {
      ...item,
      stockQuantity: newStock,
      inStock: newStock > 0,
    };
    const idx = custom.findIndex((p) => p.id === item.id);
    if (idx >= 0) {
      custom[idx] = updatedItem;
    } else {
      custom.push(updatedItem);
    }
  }
  writeJsonFile(LOCAL_CUSTOM_PRODUCTS_FILE, custom);

  // 2. Persist to Firestore & decrement stock
  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      const batch = adminDb.batch();
      const orderRef = adminDb
        .collection(ORDERS_COLLECTION)
        .doc(newOrder.orderId);
      batch.set(orderRef, newOrder);

      for (const item of verifiedItems) {
        const prodRef = adminDb.collection(PRODUCTS_COLLECTION).doc(item.id);
        const newStock = Math.max(0, (item.stockQuantity ?? 50) - item.quantity);
        batch.set(
          prodRef,
          {
            ...item,
            stockQuantity: newStock,
            inStock: newStock > 0,
          },
          { merge: true },
        );
      }

      await batch.commit();
    } catch (error) {
      console.warn("Firestore order persistence error:", error);
    }
  }

  await recordCustomerOrder(newOrder);
  return newOrder;
}

/**
 * Update an order's fulfillment status across local disk and Firestore
 */
export async function updateOrderStatus(
  orderId: string,
  status: CustomerOrder["status"],
): Promise<CustomerOrder | null> {
  const localOrders = readJsonFile<CustomerOrder[]>(LOCAL_ORDERS_FILE, []);
  let updatedOrder: CustomerOrder | null = null;

  const nextLocal = localOrders.map((o) => {
    if (o.orderId === orderId) {
      updatedOrder = { ...o, status };
      return updatedOrder;
    }
    return o;
  });

  if (updatedOrder) {
    writeJsonFile(LOCAL_ORDERS_FILE, nextLocal);
  }

  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      const orderRef = adminDb.collection(ORDERS_COLLECTION).doc(orderId);
      const snap = await orderRef.get();
      if (snap.exists) {
        await orderRef.set({ status }, { merge: true });
        updatedOrder = {
          ...(snap.data() as CustomerOrder),
          orderId: snap.id,
          status,
        };
      }
    } catch (error) {
      console.warn("Firestore updateOrderStatus error:", error);
    }
  }

  return updatedOrder;
}

/**
 * Seed initial catalog to Firestore
 */
export async function seedInitialData(): Promise<{
  productsCount: number;
  categoriesCount: number;
}> {
  let seededProducts = 0;
  let seededCategories = 0;

  const adminDb = await tryGetAdminDb();
  if (!adminDb) {
    return { productsCount: 0, categoriesCount: 0 };
  }

  try {
    const CHUNK = 400;
    for (const cat of GROCERY_CATEGORIES) {
      await adminDb
        .collection(CATEGORIES_COLLECTION)
        .doc(cat.id)
        .set(cat, { merge: true });
      seededCategories++;
    }

    for (let i = 0; i < GROCERY_PRODUCTS.length; i += CHUNK) {
      const batch = adminDb.batch();
      const slice = GROCERY_PRODUCTS.slice(i, i + CHUNK);
      for (const prod of slice) {
        const prodRef = adminDb.collection(PRODUCTS_COLLECTION).doc(prod.id);
        batch.set(prodRef, prod, { merge: true });
        seededProducts++;
      }
      await batch.commit();
    }

    for (const coup of SEEDED_COUPONS) {
      await adminDb
        .collection(COUPONS_COLLECTION)
        .doc(coup.code)
        .set(coup, { merge: true });
    }
  } catch (error) {
    console.error("Firestore seeding error:", error);
    throw error;
  }

  return { productsCount: seededProducts, categoriesCount: seededCategories };
}

const SETTINGS_COLLECTION = "settings";
const ADMIN_PROFILE_DOC = "admin_profile";

export async function getAdminProfile(): Promise<AdminProfileData> {
  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      const doc = await adminDb
        .collection(SETTINGS_COLLECTION)
        .doc(ADMIN_PROFILE_DOC)
        .get();
      if (doc.exists) {
        return { ...DEFAULT_ADMIN_PROFILE, ...doc.data() };
      }
    } catch (error) {
      console.warn("Firestore getAdminProfile error:", error);
    }
  }

  const localProfile = readJsonFile<Partial<AdminProfileData>>(
    LOCAL_PROFILE_FILE,
    {},
  );
  return {
    ...DEFAULT_ADMIN_PROFILE,
    ...(adminProfileSeed as Partial<AdminProfileData>),
    ...localProfile,
  };
}

export async function updateAdminProfile(
  data: Partial<AdminProfileData>,
): Promise<AdminProfileData> {
  const current = await getAdminProfile();
  const merged: AdminProfileData = { ...current, ...data };

  writeJsonFile(LOCAL_PROFILE_FILE, merged);

  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      await adminDb
        .collection(SETTINGS_COLLECTION)
        .doc(ADMIN_PROFILE_DOC)
        .set(merged, { merge: true });
    } catch (error) {
      console.warn("Firestore updateAdminProfile error:", error);
    }
  }

  return merged;
}

export async function getCategories(): Promise<GroceryCategory[]> {
  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      const snapshot = await adminDb.collection(CATEGORIES_COLLECTION).get();
      if (!snapshot.empty) {
        return snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as GroceryCategory,
        );
      }
    } catch (error) {
      console.warn("Firestore getCategories error:", error);
    }
  }

  const localCats = readJsonFile<GroceryCategory[]>(LOCAL_CATEGORIES_FILE, []);
  if (localCats.length > 0) {
    return localCats;
  }

  return GROCERY_CATEGORIES.filter((c) => c.id !== "all").map((c) => ({
    ...c,
    status: "active" as const,
  }));
}

export async function saveCategory(
  category: GroceryCategory,
): Promise<GroceryCategory> {
  const currentList = await getCategories();
  const existingIndex = currentList.findIndex((c) => c.id === category.id);
  const updatedCategory: GroceryCategory = {
    ...category,
    status: category.status || "active",
  };

  let newList: GroceryCategory[];
  if (existingIndex >= 0) {
    newList = [...currentList];
    newList[existingIndex] = { ...newList[existingIndex], ...updatedCategory };
  } else {
    newList = [...currentList, updatedCategory];
  }

  writeJsonFile(LOCAL_CATEGORIES_FILE, newList);

  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      await adminDb
        .collection(CATEGORIES_COLLECTION)
        .doc(updatedCategory.id)
        .set(updatedCategory, { merge: true });
    } catch (error) {
      console.warn("Firestore saveCategory error:", error);
    }
  }

  return updatedCategory;
}

export async function deleteCategory(id: string): Promise<boolean> {
  const currentList = await getCategories();
  const filtered = currentList.filter((c) => c.id !== id);
  writeJsonFile(LOCAL_CATEGORIES_FILE, filtered);

  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      await adminDb.collection(CATEGORIES_COLLECTION).doc(id).delete();
    } catch (error) {
      console.warn("Firestore deleteCategory error:", error);
    }
  }

  return true;
}

const CUSTOMERS_COLLECTION = "customers";

/**
 * Fetch all registered / logged-in customers
 */
export async function getCustomers(): Promise<CustomerRecord[]> {
  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      const snapshot = await adminDb
        .collection(CUSTOMERS_COLLECTION)
        .orderBy("lastLoginAt", "desc")
        .get();
      return snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() }) as CustomerRecord,
      );
    } catch (error) {
      console.warn("Firestore getCustomers error:", error);
    }
  }

  const list = readJsonFile<CustomerRecord[]>(LOCAL_CUSTOMERS_FILE, []);
  return list.sort(
    (a, b) =>
      new Date(b.lastLoginAt || 0).getTime() -
      new Date(a.lastLoginAt || 0).getTime(),
  );
}

/**
 * Save or update customer record on login / authentication
 */
export async function saveCustomerLogin(data: {
  uid: string;
  name?: string;
  email: string;
  photoURL?: string;
  provider?: string;
  phone?: string;
  address?: string;
  city?: string;
}): Promise<CustomerRecord> {
  const currentList = await getCustomers();
  const normalizedEmail = (data.email || "").toLowerCase().trim();

  const existingIndex = currentList.findIndex(
    (c) =>
      (c.uid && c.uid === data.uid) ||
      (c.email && c.email.toLowerCase() === normalizedEmail),
  );

  let updatedCustomer: CustomerRecord;

  if (existingIndex >= 0) {
    const existing = currentList[existingIndex];
    updatedCustomer = {
      ...existing,
      uid: data.uid || existing.uid,
      name: data.name?.trim() || existing.name,
      photoURL: data.photoURL || existing.photoURL,
      provider:
        (data.provider as CustomerRecord["provider"]) ||
        existing.provider ||
        "google",
      lastLoginAt: new Date().toISOString(),
      phone: data.phone || existing.phone,
      address: data.address || existing.address,
      city: data.city || existing.city,
      status:
        (existing.ordersCount || 0) >= 2 ? "vip" : existing.status || "active",
    };
    currentList[existingIndex] = updatedCustomer;
  } else {
    updatedCustomer = {
      id: data.uid || `cust-${Date.now()}`,
      uid: data.uid,
      name:
        data.name?.trim() ||
        (normalizedEmail ? normalizedEmail.split("@")[0] : "Customer"),
      email: normalizedEmail,
      photoURL: data.photoURL || "",
      phone: data.phone || "",
      address: data.address || "",
      city: data.city || "",
      provider: (data.provider as CustomerRecord["provider"]) || "google",
      lastLoginAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      ordersCount: 0,
      totalSpent: 0,
      rewardPoints: 250,
      status: "active",
    };
    currentList.unshift(updatedCustomer);
  }

  writeJsonFile(LOCAL_CUSTOMERS_FILE, currentList);

  const adminDb = await tryGetAdminDb();
  if (adminDb) {
    try {
      await adminDb
        .collection(CUSTOMERS_COLLECTION)
        .doc(updatedCustomer.id)
        .set(updatedCustomer, { merge: true });
    } catch (error) {
      console.warn("Firestore saveCustomer error:", error);
    }
  }

  return updatedCustomer;
}

/**
 * Update customer stats after placing an order
 */
export async function recordCustomerOrder(order: CustomerOrder): Promise<void> {
  try {
    const currentList = await getCustomers();
    const customerEmail = (order.email || "").toLowerCase().trim();
    const customerPhone = (order.phone || "").trim();

    let targetIndex = -1;
    if (order.customerUid) {
      targetIndex = currentList.findIndex((c) => c.uid === order.customerUid);
    }
    if (targetIndex === -1 && customerEmail) {
      targetIndex = currentList.findIndex(
        (c) => c.email.toLowerCase() === customerEmail,
      );
    }
    if (targetIndex === -1 && customerPhone) {
      targetIndex = currentList.findIndex((c) => c.phone === customerPhone);
    }

    if (targetIndex >= 0) {
      const existing = currentList[targetIndex];
      const newOrdersCount = (existing.ordersCount || 0) + 1;
      const newTotalSpent = Number(
        ((existing.totalSpent || 0) + order.total).toFixed(2),
      );
      const newPoints =
        (existing.rewardPoints || 0) + Math.round(order.total * 10);

      currentList[targetIndex] = {
        ...existing,
        name: existing.name || order.customerName,
        phone: existing.phone || order.phone,
        address: existing.address || order.address,
        streetAddress: existing.streetAddress || order.streetAddress,
        city: existing.city || order.city,
        postalCode: existing.postalCode || order.postalCode,
        ordersCount: newOrdersCount,
        totalSpent: newTotalSpent,
        rewardPoints: newPoints,
        status: newOrdersCount >= 2 ? "vip" : existing.status,
      };

      writeJsonFile(LOCAL_CUSTOMERS_FILE, currentList);

      const adminDb = await tryGetAdminDb();
      if (adminDb) {
        try {
          await adminDb
            .collection(CUSTOMERS_COLLECTION)
            .doc(currentList[targetIndex].id)
            .set(currentList[targetIndex], { merge: true });
        } catch (err) {
          console.warn("Failed to sync customer order to Firestore:", err);
        }
      }
    }
  } catch (e) {
    console.warn("recordCustomerOrder error:", e);
  }
}
