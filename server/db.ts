import { eq, desc, and, sql, like, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  customers, InsertCustomer,
  products, InsertProduct,
  orders, InsertOrder,
  orderItems, InsertOrderItem,
  materials, InsertMaterial,
  productionOrders, InsertProductionOrder,
  deliveries, InsertDelivery,
  notifications, InsertNotification
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ========== User Management ==========
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(users).orderBy(desc(users.createdAt));
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0];
}

export async function updateUser(id: number, data: Partial<InsertUser>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set(data).where(eq(users.id, id));
}

export async function deleteUser(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(users).where(eq(users.id, id));
}

export async function getUsersByDepartment(department: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(users).where(eq(users.department, department as any)).orderBy(desc(users.createdAt));
}

// ========== Customer Management ==========
export async function getCustomers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(customers).orderBy(desc(customers.createdAt));
}

export async function getCustomerById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
  return result[0];
}

export async function createCustomer(data: InsertCustomer) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(customers).values(data);
  return result;
}

export async function updateCustomer(id: number, data: Partial<InsertCustomer>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(customers).set(data).where(eq(customers.id, id));
}

export async function deleteCustomer(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(customers).where(eq(customers.id, id));
}

export async function searchCustomers(keyword: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(customers)
    .where(or(
      like(customers.name, `%${keyword}%`),
      like(customers.phone, `%${keyword}%`),
      like(customers.email, `%${keyword}%`)
    ))
    .orderBy(desc(customers.createdAt));
}

// ========== Product Management ==========
export async function getProducts() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products).orderBy(desc(products.createdAt));
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result[0];
}

export async function createProduct(data: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(products).values(data);
  return result;
}

export async function updateProduct(id: number, data: Partial<InsertProduct>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(products).set(data).where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(products).where(eq(products.id, id));
}

export async function getLowStockProducts() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products).where(sql`${products.stock} <= 10`);
}

// ========== Order Management ==========
export async function getOrders() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orders).orderBy(desc(orders.createdAt));
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result[0];
}

export async function getOrderWithDetails(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const order = await getOrderById(id);
  if (!order) return undefined;
  
  const items = await db.select({
    id: orderItems.id,
    orderId: orderItems.orderId,
    productId: orderItems.productId,
    quantity: orderItems.quantity,
    price: orderItems.price,
    subtotal: orderItems.subtotal,
    productName: products.name,
    productSku: products.sku,
  })
  .from(orderItems)
  .leftJoin(products, eq(orderItems.productId, products.id))
  .where(eq(orderItems.orderId, id));
  
  const customer = await getCustomerById(order.customerId);
  
  return {
    ...order,
    items,
    customer,
  };
}

export async function createOrder(data: InsertOrder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(orders).values(data);
  return result;
}

export async function updateOrder(id: number, data: Partial<InsertOrder>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(orders).set(data).where(eq(orders.id, id));
}

export async function deleteOrder(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(orders).where(eq(orders.id, id));
}

export async function getOrdersByStatus(status: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orders).where(eq(orders.status, status as any)).orderBy(desc(orders.createdAt));
}

export async function getUnpaidOrders() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orders).where(eq(orders.paymentStatus, "unpaid")).orderBy(desc(orders.createdAt));
}

// ========== Order Items Management ==========
export async function createOrderItem(data: InsertOrderItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(orderItems).values(data);
  return result;
}

export async function getOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

export async function deleteOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(orderItems).where(eq(orderItems.orderId, orderId));
}

// ========== Material Management ==========
export async function getMaterials() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(materials).orderBy(desc(materials.createdAt));
}

export async function getMaterialById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(materials).where(eq(materials.id, id)).limit(1);
  return result[0];
}

export async function createMaterial(data: InsertMaterial) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(materials).values(data);
  return result;
}

export async function updateMaterial(id: number, data: Partial<InsertMaterial>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(materials).set(data).where(eq(materials.id, id));
}

export async function deleteMaterial(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(materials).where(eq(materials.id, id));
}

export async function getLowStockMaterials() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(materials).where(sql`${materials.stock} <= ${materials.minStock}`);
}

// ========== Production Order Management ==========
export async function getProductionOrders() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(productionOrders).orderBy(desc(productionOrders.createdAt));
}

export async function getProductionOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(productionOrders).where(eq(productionOrders.id, id)).limit(1);
  return result[0];
}

export async function getProductionOrderWithDetails(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const prodOrder = await getProductionOrderById(id);
  if (!prodOrder) return undefined;
  
  const order = await getOrderById(prodOrder.orderId);
  const product = await getProductById(prodOrder.productId);
  
  return {
    ...prodOrder,
    order,
    product,
  };
}

export async function createProductionOrder(data: InsertProductionOrder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(productionOrders).values(data);
  return result;
}

export async function updateProductionOrder(id: number, data: Partial<InsertProductionOrder>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(productionOrders).set(data).where(eq(productionOrders.id, id));
}

export async function deleteProductionOrder(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(productionOrders).where(eq(productionOrders.id, id));
}

export async function getProductionOrdersByStatus(status: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(productionOrders).where(eq(productionOrders.status, status as any)).orderBy(desc(productionOrders.createdAt));
}

// ========== Delivery Management ==========
export async function getDeliveries() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(deliveries).orderBy(desc(deliveries.createdAt));
}

export async function getDeliveryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(deliveries).where(eq(deliveries.id, id)).limit(1);
  return result[0];
}

export async function getDeliveryWithDetails(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const delivery = await getDeliveryById(id);
  if (!delivery) return undefined;
  
  const order = await getOrderWithDetails(delivery.orderId);
  
  return {
    ...delivery,
    order,
  };
}

export async function createDelivery(data: InsertDelivery) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(deliveries).values(data);
  return result;
}

export async function updateDelivery(id: number, data: Partial<InsertDelivery>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(deliveries).set(data).where(eq(deliveries.id, id));
}

export async function deleteDelivery(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(deliveries).where(eq(deliveries.id, id));
}

export async function getDeliveriesByStatus(status: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(deliveries).where(eq(deliveries.status, status as any)).orderBy(desc(deliveries.createdAt));
}

// ========== Notification Management ==========
export async function getNotifications(limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(notifications).orderBy(desc(notifications.createdAt)).limit(limit);
}

export async function getUnreadNotifications() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(notifications).where(eq(notifications.isRead, 0)).orderBy(desc(notifications.createdAt));
}

export async function createNotification(data: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(notifications).values(data);
  return result;
}

export async function markNotificationAsRead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(notifications).set({ isRead: 1 }).where(eq(notifications.id, id));
}

export async function markAllNotificationsAsRead() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(notifications).set({ isRead: 1 }).where(eq(notifications.isRead, 0));
}

export async function deleteNotification(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(notifications).where(eq(notifications.id, id));
}

// ========== Dashboard Statistics ==========
export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return null;
  
  // Total sales today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const totalOrders = await db.select({ count: sql<number>`count(*)` }).from(orders);
  const pendingOrders = await db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.status, "pending"));
  const productionOrders = await db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.status, "production"));
  const deliveredOrders = await db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.status, "delivered"));
  
  const unpaidOrders = await db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.paymentStatus, "unpaid"));
  
  const lowStockProducts = await db.select({ count: sql<number>`count(*)` }).from(products).where(sql`${products.stock} <= 10`);
  const lowStockMaterials = await db.select({ count: sql<number>`count(*)` }).from(materials).where(sql`${materials.stock} <= ${materials.minStock}`);
  
  const unreadNotifications = await db.select({ count: sql<number>`count(*)` }).from(notifications).where(eq(notifications.isRead, 0));
  
  const totalSales = await db.select({ 
    total: sql<string>`COALESCE(SUM(${orders.totalAmount}), 0)` 
  }).from(orders).where(eq(orders.paymentStatus, "paid"));
  
  return {
    totalOrders: totalOrders[0]?.count || 0,
    pendingOrders: pendingOrders[0]?.count || 0,
    productionOrders: productionOrders[0]?.count || 0,
    deliveredOrders: deliveredOrders[0]?.count || 0,
    unpaidOrders: unpaidOrders[0]?.count || 0,
    lowStockProducts: lowStockProducts[0]?.count || 0,
    lowStockMaterials: lowStockMaterials[0]?.count || 0,
    unreadNotifications: unreadNotifications[0]?.count || 0,
    totalSales: parseFloat(totalSales[0]?.total || "0"),
  };
}
