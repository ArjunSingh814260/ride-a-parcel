import { loadStripe } from "@stripe/stripe-js";

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ?? "";

/** Null when `VITE_STRIPE_PUBLISHABLE_KEY` is unset — payment pages must guard before using `Elements`. */
export const stripePromise = publishableKey.trim() ? loadStripe(publishableKey.trim()) : null;
