import { NextRequest, NextResponse } from 'next/server';
import { verifyPaymentSignature } from '@/lib/razorpay';
import { createAdminClient } from '@/lib/supabaseServer';

export async function POST(req: NextRequest) {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } =
      await req.json();

    const valid = verifyPaymentSignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    if (!valid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const supabase = createAdminClient();
    await supabase
      .from('orders')
      .update({
        payment_status: 'paid',
        status: 'processing',
        razorpay_payment_id: razorpayPaymentId,
      })
      .eq('id', orderId);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('[payments/verify]', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}