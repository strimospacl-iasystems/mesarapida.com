/**
 * paymentService.ts — Servicio agnóstico de pagos.
 * Elige automáticamente entre Flow.cl y DodoPayments.
 *
 * Prioridad:
 * 1. Flow.cl (si FLOW_API_KEY + FLOW_SECRET_KEY + FLOW_PLAN_ID están configurados)
 * 2. DodoPayments (si DODO_API_KEY + DODO_PRODUCT_ID están configurados)
 * 3. Sin pagos (modo dev/demo)
 */

import { createSubscription as createFlowSubscription, BILLING_ENABLED as flowEnabled, BASE_DOMAIN as flowBaseDomain } from './flowPayments';
import { createSubscription as createDodoSubscription, BILLING_ENABLED as dodoEnabled, BASE_DOMAIN as dodoBaseDomain } from './billing';

export interface BillingResult {
  customerId: string | null;
  subscriptionId: string | null;
  paymentLink: string | null;
  provider: 'flow' | 'dodo' | null;
}

export const BASE_DOMAIN = flowEnabled ? flowBaseDomain : dodoBaseDomain;

export async function createSubscription(params: {
  tenantId: string;
  tenantName: string;
  email: string;
  slug: string;
  country: string;
}): Promise<BillingResult> {
  // Prioridad: Flow > Dodo > ninguno
  if (flowEnabled) {
    const result = await createFlowSubscription(params);
    return {
      ...result,
      provider: result.paymentLink ? 'flow' : null,
    };
  }

  if (dodoEnabled) {
    const result = await createDodoSubscription(params);
    return {
      ...result,
      provider: result.paymentLink ? 'dodo' : null,
    };
  }

  // Sin pagos
  return {
    customerId: null,
    subscriptionId: null,
    paymentLink: null,
    provider: null,
  };
}

export const BILLING_ENABLED = flowEnabled || dodoEnabled;
