import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

// Initialize the Stripe instance
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');

// Define the incoming cart item interface
export interface CheckoutItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export async function POST(request: NextRequest) {
  try {
    const { items, userId } = await request.json();

    // 1. Validation check
    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

    // 2. Map items explicitly matching Stripe's nested type definitions
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map((item: CheckoutItem) => {
      
      // Ensure image URLs are absolute so Stripe's servers don't reject them
      let imageUrls: string[] | undefined = undefined;
      if (item.image) {
        imageUrls = item.image.startsWith('http') 
          ? [item.image] 
          : [`${baseUrl}${item.image}`];
      }

      return {
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name,
            images: imageUrls,
            metadata: {
              productId: item.productId,
            },
          },
          // Convert dollar/main currency amount safely to an integer in cents
          unit_amount: Math.round(item.price * 100), 
        },
        quantity: item.quantity,
      };
    });

    // 3. Construct the session parameters explicitly using SessionCreateParams
    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      line_items: lineItems,
      mode: 'payment',
      success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/cart`,
      metadata: {
        userId: userId || 'anonymous',
      },
    };

    // 4. Create the session payload
    const session = await stripe.checkout.sessions.create(sessionParams);

    // Return the secure checkout redirect URL back to the frontend
    return NextResponse.json({ url: session.url }, { status: 200 });

  } catch (error) {
    // Check your Visual Studio terminal console for this exact debug payload
    console.error('Stripe Checkout Session Error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `Failed to create checkout session: ${errorMessage}` },
      { status: 500 }
    );
  }
}