import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as db from "./db";
import * as exportUtils from "./export";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ========== Customer Management ==========
  customers: router({
    list: protectedProcedure.query(async () => {
      return await db.getCustomers();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getCustomerById(input.id);
      }),
    
    search: protectedProcedure
      .input(z.object({ keyword: z.string() }))
      .query(async ({ input }) => {
        return await db.searchCustomers(input.keyword);
      }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createCustomer(input);
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCustomer(id, data);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteCustomer(input.id);
        return { success: true };
      }),
  }),

  // ========== Product Management ==========
  products: router({
    list: protectedProcedure.query(async () => {
      return await db.getProducts();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getProductById(input.id);
      }),
    
    lowStock: protectedProcedure.query(async () => {
      return await db.getLowStockProducts();
    }),
    
    create: protectedProcedure
      .input(z.object({
        sku: z.string().min(1),
        name: z.string().min(1),
        price: z.string(),
        stock: z.number().default(0),
      }))
      .mutation(async ({ input }) => {
        return await db.createProduct(input);
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        sku: z.string().min(1).optional(),
        name: z.string().min(1).optional(),
        price: z.string().optional(),
        stock: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateProduct(id, data);
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteProduct(input.id);
        return { success: true };
      }),
  }),

  // ========== Order Management ==========
  orders: router({
    list: protectedProcedure.query(async () => {
      return await db.getOrders();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getOrderById(input.id);
      }),
    
    getWithDetails: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getOrderWithDetails(input.id);
      }),
    
    byStatus: protectedProcedure
      .input(z.object({ status: z.string() }))
      .query(async ({ input }) => {
        return await db.getOrdersByStatus(input.status);
      }),
    
    unpaid: protectedProcedure.query(async () => {
      return await db.getUnpaidOrders();
    }),
    
    create: protectedProcedure
      .input(z.object({
        orderNumber: z.string().min(1),
        customerId: z.number(),
        paymentMethod: z.string().optional(),
        paymentStatus: z.enum(["unpaid", "paid"]).default("unpaid"),
        totalAmount: z.string(),
        notes: z.string().optional(),
        items: z.array(z.object({
          productId: z.number(),
          quantity: z.number(),
          price: z.string(),
          subtotal: z.string(),
        })),
      }))
      .mutation(async ({ input, ctx }) => {
        // ตรวจสอบสิทธิ์: เฉพาะ Admin หรือ Sales ที่มี canCreateOrder
        const canCreate = ctx.user?.role === 'admin' || (ctx.user?.role === 'sales' && (ctx.user as any)?.canCreateOrder);
        if (!canCreate) {
          throw new Error('Unauthorized: Only admin or authorized sales can create orders');
        }
        
        const { items, ...orderData } = input;
        
        // Create order
        const orderResult = await db.createOrder(orderData);
        const orderId = Number((orderResult as any).insertId);
        
        // Create order items
        for (const item of items) {
          await db.createOrderItem({
            orderId,
            ...item,
          });
        }
        
        // Create notification
        await db.createNotification({
          type: "order",
          title: "ออร์เดอร์ใหม่",
          message: `มีออร์เดอร์ใหม่ ${orderData.orderNumber}`,
          isRead: 0,
        });
        
        return { success: true, orderId };
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["pending", "production", "delivered", "cancelled"]).optional(),
        paymentStatus: z.enum(["unpaid", "paid"]).optional(),
        paymentMethod: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateOrder(id, data);
        
        // Create notification for status change
        if (data.status) {
          const statusText = {
            pending: "รอดำเนินการ",
            production: "กำลังผลิต",
            delivered: "จัดส่งแล้ว",
            cancelled: "ยกเลิก",
          }[data.status];
          
          await db.createNotification({
            type: "order",
            title: "อัปเดตสถานะออร์เดอร์",
            message: `ออร์เดอร์ #${id} เปลี่ยนสถานะเป็น ${statusText}`,
            isRead: 0,
          });
        }
        
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteOrderItems(input.id);
        await db.deleteOrder(input.id);
        return { success: true };
      }),
  }),

  // ========== Material Management ==========
  materials: router({
    list: protectedProcedure.query(async () => {
      return await db.getMaterials();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getMaterialById(input.id);
      }),
    
    lowStock: protectedProcedure.query(async () => {
      return await db.getLowStockMaterials();
    }),
    
    create: protectedProcedure
      .input(z.object({
        code: z.string().min(1),
        name: z.string().min(1),
        stock: z.string().default("0"),
        unit: z.string().min(1),
        minStock: z.string().default("0"),
      }))
      .mutation(async ({ input }) => {
        return await db.createMaterial(input);
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        code: z.string().min(1).optional(),
        name: z.string().min(1).optional(),
        stock: z.string().optional(),
        unit: z.string().optional(),
        minStock: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateMaterial(id, data);
        
        // Check if stock is low and create notification
        const material = await db.getMaterialById(id);
        if (material && parseFloat(material.stock) <= parseFloat(material.minStock)) {
          await db.createNotification({
            type: "stock",
            title: "วัตถุดิบใกล้หมด",
            message: `วัตถุดิบ ${material.name} เหลือ ${material.stock} ${material.unit}`,
            isRead: 0,
          });
        }
        
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteMaterial(input.id);
        return { success: true };
      }),
  }),

  // ========== Production Order Management ==========
  production: router({
    list: protectedProcedure.query(async () => {
      return await db.getProductionOrders();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getProductionOrderById(input.id);
      }),
    
    getWithDetails: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getProductionOrderWithDetails(input.id);
      }),
    
    byStatus: protectedProcedure
      .input(z.object({ status: z.string() }))
      .query(async ({ input }) => {
        return await db.getProductionOrdersByStatus(input.status);
      }),
    
    create: protectedProcedure
      .input(z.object({
        productionNumber: z.string().min(1),
        orderId: z.number(),
        productId: z.number(),
        quantity: z.number(),
        dueDate: z.date(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const result = await db.createProductionOrder(input);
        
        // Update order status to production
        await db.updateOrder(input.orderId, { status: "production" });
        
        // Create notification
        await db.createNotification({
          type: "production",
          title: "ใบสั่งผลิตใหม่",
          message: `สร้างใบสั่งผลิต ${input.productionNumber}`,
          isRead: 0,
        });
        
        return { success: true, id: Number((result as any).insertId) };
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["waiting", "producing", "completed"]).optional(),
        producedQuantity: z.number().optional(),
        defectQuantity: z.number().optional(),
        notes: z.string().optional(),
        completedAt: z.date().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateProductionOrder(id, data);
        
        // If completed, update order status
        if (data.status === "completed") {
          const prodOrder = await db.getProductionOrderById(id);
          if (prodOrder) {
            await db.updateOrder(prodOrder.orderId, { status: "production" });
            
            // Update product stock
            const producedQty = data.producedQuantity || prodOrder.producedQuantity;
            const product = await db.getProductById(prodOrder.productId);
            if (product) {
              await db.updateProduct(prodOrder.productId, {
                stock: product.stock + producedQty,
              });
            }
            
            // Create notification
            await db.createNotification({
              type: "production",
              title: "การผลิตเสร็จสิ้น",
              message: `ใบสั่งผลิต ${prodOrder.productionNumber} เสร็จสิ้นแล้ว`,
              isRead: 0,
            });
          }
        }
        
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteProductionOrder(input.id);
        return { success: true };
      }),
  }),

  // ========== Delivery Management ==========
  deliveries: router({
    list: protectedProcedure.query(async () => {
      return await db.getDeliveries();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getDeliveryById(input.id);
      }),
    
    getWithDetails: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getDeliveryWithDetails(input.id);
      }),
    
    byStatus: protectedProcedure
      .input(z.object({ status: z.string() }))
      .query(async ({ input }) => {
        return await db.getDeliveriesByStatus(input.status);
      }),
    
    create: protectedProcedure
      .input(z.object({
        deliveryNumber: z.string().min(1),
        orderId: z.number(),
        carrier: z.string().optional(),
        trackingNumber: z.string().optional(),
        deliveryAddress: z.string().min(1),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const result = await db.createDelivery(input);
        
        // Create notification
        await db.createNotification({
          type: "delivery",
          title: "สร้างใบส่งสินค้า",
          message: `สร้างใบส่งสินค้า ${input.deliveryNumber}`,
          isRead: 0,
        });
        
        return { success: true, id: Number((result as any).insertId) };
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["pending", "shipping", "delivered"]).optional(),
        carrier: z.string().optional(),
        trackingNumber: z.string().optional(),
        shippedDate: z.date().optional(),
        deliveredDate: z.date().optional(),
        signature: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateDelivery(id, data);
        
        // If delivered, update order status
        if (data.status === "delivered") {
          const delivery = await db.getDeliveryById(id);
          if (delivery) {
            await db.updateOrder(delivery.orderId, { status: "delivered" });
            
            // Create notification
            await db.createNotification({
              type: "delivery",
              title: "จัดส่งสำเร็จ",
              message: `ใบส่งสินค้า ${delivery.deliveryNumber} จัดส่งสำเร็จแล้ว`,
              isRead: 0,
            });
          }
        }
        
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteDelivery(input.id);
        return { success: true };
      }),
  }),

  // ========== Notification Management ==========
  notifications: router({
    list: protectedProcedure.query(async () => {
      return await db.getNotifications();
    }),
    
    unread: protectedProcedure.query(async () => {
      return await db.getUnreadNotifications();
    }),
    
    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markNotificationAsRead(input.id);
        return { success: true };
      }),
    
    markAllAsRead: protectedProcedure.mutation(async () => {
      await db.markAllNotificationsAsRead();
      return { success: true };
    }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteNotification(input.id);
        return { success: true };
      }),
  }),

  // ========== Dashboard ==========
  dashboard: router({
    stats: protectedProcedure.query(async () => {
      return await db.getDashboardStats();
    }),
  }),

  // ========== Export ==========
  export: router({
    ordersExcel: protectedProcedure.query(async () => {
      const orders = await db.getOrders();
      const workbook = await exportUtils.exportOrdersToExcel(orders);
      const buffer = await workbook.xlsx.writeBuffer();
      return {
        data: Buffer.from(buffer).toString('base64'),
        filename: `orders_${new Date().toISOString().split('T')[0]}.xlsx`,
      };
    }),
    
    productsExcel: protectedProcedure.query(async () => {
      const products = await db.getProducts();
      const workbook = await exportUtils.exportProductsToExcel(products);
      const buffer = await workbook.xlsx.writeBuffer();
      return {
        data: Buffer.from(buffer).toString('base64'),
        filename: `products_${new Date().toISOString().split('T')[0]}.xlsx`,
      };
    }),
    
    materialsExcel: protectedProcedure.query(async () => {
      const materials = await db.getMaterials();
      const workbook = await exportUtils.exportMaterialsToExcel(materials);
      const buffer = await workbook.xlsx.writeBuffer();
      return {
        data: Buffer.from(buffer).toString('base64'),
        filename: `materials_${new Date().toISOString().split('T')[0]}.xlsx`,
      };
    }),
    
    productionExcel: protectedProcedure.query(async () => {
      const productions = await db.getProductionOrders();
      const workbook = await exportUtils.exportProductionToExcel(productions);
      const buffer = await workbook.xlsx.writeBuffer();
      return {
        data: Buffer.from(buffer).toString('base64'),
        filename: `production_${new Date().toISOString().split('T')[0]}.xlsx`,
      };
    }),
    
    deliveriesExcel: protectedProcedure.query(async () => {
      const deliveries = await db.getDeliveries();
      const workbook = await exportUtils.exportDeliveriesToExcel(deliveries);
      const buffer = await workbook.xlsx.writeBuffer();
      return {
        data: Buffer.from(buffer).toString('base64'),
        filename: `deliveries_${new Date().toISOString().split('T')[0]}.xlsx`,
      };
    }),
  }),

  // ========== Admin Management ==========
  admin: router({
    checkAdmin: protectedProcedure.query(({ ctx }) => {
      return ctx.user?.role === 'admin';
    }),

    getAllUsers: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== 'admin') {
        throw new Error('Unauthorized: Only admins can view all users');
      }
      return await db.getAllUsers();
    }),

    getUsersByDepartment: protectedProcedure
      .input(z.object({ department: z.string() }))
      .query(async ({ input, ctx }) => {
        if (ctx.user?.role !== 'admin') {
          throw new Error('Unauthorized: Only admins can view users by department');
        }
        return await db.getUsersByDepartment(input.department);
      }),

    updateUser: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        role: z.enum(['admin', 'sales', 'production', 'delivery', 'user']).optional(),
        department: z.enum(['admin', 'sales', 'production', 'delivery']).optional(),
        canCreateOrder: z.boolean().optional(),
        canEditOrder: z.boolean().optional(),
        canDeleteOrder: z.boolean().optional(),
        canViewAllData: z.boolean().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== 'admin') {
          throw new Error('Unauthorized: Only admins can update users');
        }
        const { id, ...data } = input;
        await db.updateUser(id, data);
        return { success: true };
      }),

    deleteUser: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== 'admin') {
          throw new Error('Unauthorized: Only admins can delete users');
        }
        await db.deleteUser(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
