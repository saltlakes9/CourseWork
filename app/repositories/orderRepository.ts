import { prisma } from '../lib/prisma';
import type { OrderStatus, PaymentStatus, ShippingStatus } from '../generated/prisma/enums';

export type OrderItemCreatePayload = {
  productVariantId?: string;
  productName: string;
  brandName?: string;
  variantSizeMl?: number;
  sku?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
};

export type OrderCreatePayload = {
  userId?: string;
  couponId?: string;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  shippingStatus?: ShippingStatus;
  subtotal: number;
  shippingCost?: number;
  discountAmount?: number;
  totalAmount: number;
  currency?: string;
  shippingAddressId?: string;
  billingAddressId?: string;
  paymentMethod?: string;
  notes?: string;
  items?: OrderItemCreatePayload[];
};

class OrderRepository {
  async getAllOrders() {
    return prisma.order.findMany({
      include: {
        user: true,
        coupon: true,
        shippingAddress: true,
        billingAddress: true,
        orderItems: true,
      },
    });
  }

  async createOrder(data: OrderCreatePayload) {
    return prisma.order.create({
      data: {
        userId: data.userId,
        couponId: data.couponId,
        status: data.status,
        paymentStatus: data.paymentStatus,
        shippingStatus: data.shippingStatus,
        subtotal: data.subtotal,
        shippingCost: data.shippingCost,
        discountAmount: data.discountAmount,
        totalAmount: data.totalAmount,
        currency: data.currency ?? 'USD',
        shippingAddressId: data.shippingAddressId,
        billingAddressId: data.billingAddressId,
        paymentMethod: data.paymentMethod,
        notes: data.notes,
        orderItems: data.items?.length
          ? {
              create: data.items.map((item) => ({
                productVariantId: item.productVariantId,
                productName: item.productName,
                brandName: item.brandName,
                variantSizeMl: item.variantSizeMl,
                sku: item.sku,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                totalPrice: item.totalPrice,
              })),
            }
          : undefined,
      },
      include: {
        orderItems: true,
      },
    });
  }
}

export const orderRepository = new OrderRepository();
