import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const getCustomerId = (obj: unknown): string | null => {
    if (typeof obj === "object" && obj !== null && "customer" in obj) {
      const val = (obj as { customer: unknown }).customer;
      return typeof val === "string" ? val : null;
    }
    return null;
  };

  async function getUserIdFromCustomer(customerId: string): Promise<string | null> {
    const { data } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("stripe_customer_id", customerId)
      .single();
    return data?.id ?? null;
  }

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const customerId = getCustomerId(sub);
      if (!customerId) break;
      const userId = await getUserIdFromCustomer(customerId);
      if (!userId) break;

      await supabaseAdmin.from("users").update({
        stripe_subscription_id: sub.id,
        subscription_status: sub.status === "active" || sub.status === "trialing" ? "active" : "inactive",
        subscription_period_end: new Date((sub as unknown as { current_period_end: number }).current_period_end * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      }).eq("id", userId);
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const customerId = getCustomerId(sub);
      if (!customerId) break;
      const userId = await getUserIdFromCustomer(customerId);
      if (!userId) break;

      await supabaseAdmin.from("users").update({
        subscription_status: "inactive",
        updated_at: new Date().toISOString(),
      }).eq("id", userId);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
