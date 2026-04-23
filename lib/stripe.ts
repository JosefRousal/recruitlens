import Stripe from "stripe";

export function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2026-03-25.dahlia" as const,
  });
}

export const stripe = new Proxy({} as ReturnType<typeof getStripe>, {
  get(_, prop) {
    return getStripe()[prop as keyof ReturnType<typeof getStripe>];
  },
});
