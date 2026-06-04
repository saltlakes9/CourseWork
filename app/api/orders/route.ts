import { NextRequest, NextResponse } from 'next/server';
import { orderRepository, OrderCreatePayload } from '../../repositories/orderRepository';

export async function GET() {
  try {
    const orders = await orderRepository.getAllOrders();
    return NextResponse.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      couponId,
      status,
      paymentStatus,
      shippingStatus,
      subtotal,
      shippingCost = 0,
      discountAmount = 0,
      totalAmount,
      currency = 'USD',
      shippingAddressId,
      billingAddressId,
      paymentMethod,
      notes,
      items,
    } = body;

    if (subtotal == null || totalAmount == null) {
      return NextResponse.json({ error: 'subtotal and totalAmount are required' }, { status: 400 });
    }

    const payload: OrderCreatePayload = {
      userId,
      couponId,
      status,
      paymentStatus,
      shippingStatus,
      subtotal,
      shippingCost,
      discountAmount,
      totalAmount,
      currency,
      shippingAddressId,
      billingAddressId,
      paymentMethod,
      notes,
      items,
    };

    const order = await orderRepository.createOrder(payload);

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}