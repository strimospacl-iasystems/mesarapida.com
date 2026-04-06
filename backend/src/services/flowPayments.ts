/**
 * flowPayments.ts — Servicio centralizado de Flow.cl.
 * Usado tanto por el panel webmaster como por el signup público.
 *
 * Documentación: https://developers.flow.cl/api
 *
 * Flow.cl API usa:
 * - Autenticación: apiKey + secretKey para HMAC-SHA256 signatures
 * - Endpoints: https://www.flow.cl/api (producción) o https://sandbox.flow.cl/api (dev)
 * - Suscripciones: POST /subscription/create con firma
 * - Webhook: POST a urlConfirmation con parámetro token
 */

import crypto from 'crypto';

const FLOW_API_KEY = process.env.FLOW_API_KEY ?? '';
const FLOW_SECRET_KEY = process.env.FLOW_SECRET_KEY ?? '';
const FLOW_PLAN_ID = process.env.FLOW_PLAN_ID ?? '';
export const BASE_DOMAIN = process.env.BASE_DOMAIN ?? 'miapp.com';

export const BILLING_ENABLED = !!(FLOW_API_KEY && FLOW_SECRET_KEY && FLOW_PLAN_ID);

const FLOW_API_URL =
  process.env.NODE_ENV === 'production'
    ? 'https://www.flow.cl/api'
    : 'https://sandbox.flow.cl/api';

export interface BillingResult {
  customerId: string | null;
  subscriptionId: string | null;
  paymentLink: string | null;
}

/**
 * Calcula la firma HMAC-SHA256 para Flow API según documentación.
 * Parameters se ordenan alfabéticamente y se concatenan.
 * Formato: "parameterNamevalue" (sin separadores)
 */
function calculateFlowSignature(params: Record<string, string>): string {
  const sortedKeys = Object.keys(params).sort();
  const concatenated = sortedKeys.map(k => `${k}${params[k]}`).join('');
  return crypto.createHmac('sha256', FLOW_SECRET_KEY).update(concatenated).digest('hex');
}

/**
 * Realiza un request a Flow API con firma HMAC.
 */
async function flowRequest(
  method: 'GET' | 'POST',
  endpoint: string,
  params: Record<string, string>
): Promise<any> {
  const allParams = {
    ...params,
    apiKey: FLOW_API_KEY,
  };

  const signature = calculateFlowSignature(allParams);

  if (method === 'GET') {
    // GET: parámetros en query string
    const queryParams = new URLSearchParams({
      ...allParams,
      s: signature,
    });
    const url = `${FLOW_API_URL}${endpoint}?${queryParams}`;

    const res = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    if (!res.ok) {
      throw new Error(`Flow API error (GET ${endpoint}): ${res.status} ${res.statusText}`);
    }

    return res.json();
  } else {
    // POST: parámetros en form data
    const formData = new URLSearchParams({
      ...allParams,
      s: signature,
    });

    const res = await fetch(`${FLOW_API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    });

    if (!res.ok) {
      throw new Error(`Flow API error (POST ${endpoint}): ${res.status} ${res.statusText}`);
    }

    return res.json();
  }
}

/**
 * Crea una suscripción en Flow.cl.
 * Si billing no está configurado devuelve nulls (modo dev/demo).
 *
 * Parámetros:
 * - tenantId: ID interno del tenant
 * - tenantName: Nombre del restaurante
 * - email: Email del administrador
 * - slug: Slug único del tenant (usado en URL)
 * - country: País (es/cl para Chile)
 *
 * Retorna:
 * - customerId: ID del cliente en Flow
 * - subscriptionId: ID de la suscripción en Flow
 * - paymentLink: URL de checkout de Flow
 */
export async function createSubscription(params: {
  tenantId: string;
  tenantName: string;
  email: string;
  slug: string;
  country: string;
}): Promise<BillingResult> {
  if (!BILLING_ENABLED) {
    return { customerId: null, subscriptionId: null, paymentLink: null };
  }

  try {
    // Flow API: POST /subscription/create
    // Parámetros según documentación:
    // - planId: ID del plan (FLOW_PLAN_ID)
    // - customerId: ID del cliente (opcional, lo genera Flow si no existe)
    // - email: Email del cliente
    // - name: Nombre del cliente
    // - metadata: JSON string con datos adicionales
    // - urlConfirmation: URL donde Flow enviará el webhook de confirmación

    const metadata = {
      tenant_id: params.tenantId,
      tenant_slug: params.slug,
      tenant_name: params.tenantName,
    };

    const flowParams = {
      planId: FLOW_PLAN_ID,
      email: params.email,
      name: params.tenantName,
      urlConfirmation: `https://${BASE_DOMAIN}/flow/webhook`,
      metadata: JSON.stringify(metadata),
    };

    const result = await flowRequest('POST', '/subscription', flowParams);

    // Flow retorna estructura como:
    // {
    //   "code": 0,
    //   "data": {
    //     "subscriptionId": "sub_123456",
    //     "customerId": "cust_123456",
    //     "url": "https://pay.flow.cl/...",
    //     ...
    //   }
    // }

    if (result.code !== 0) {
      console.error('Flow subscription creation failed:', result);
      return { customerId: null, subscriptionId: null, paymentLink: null };
    }

    const data = result.data || {};

    return {
      customerId: data.customerId ?? data.customer_id ?? null,
      subscriptionId: data.subscriptionId ?? data.subscription_id ?? null,
      paymentLink: data.url ?? data.checkoutUrl ?? null,
    };
  } catch (err) {
    console.error('Error creating Flow subscription:', err);
    return { customerId: null, subscriptionId: null, paymentLink: null };
  }
}

/**
 * Valida un token de webhook de Flow.
 * El token es enviado por Flow al urlConfirmation.
 * Usamos GET /transaction/:token para validar y obtener detalles.
 */
export async function validateFlowToken(token: string): Promise<{ isValid: boolean; data: any }> {
  if (!BILLING_ENABLED) {
    return { isValid: false, data: null };
  }

  try {
    const result = await flowRequest('GET', `/transaction/${token}`, {});

    // Flow retorna:
    // {
    //   "code": 0,
    //   "data": {
    //     "token": "...",
    //     "subscriptionId": "...",
    //     "status": "success|pending|failed",
    //     "metadata": "{...}",
    //     ...
    //   }
    // }

    if (result.code !== 0) {
      return { isValid: false, data: null };
    }

    return { isValid: true, data: result.data || {} };
  } catch (err) {
    console.error('Error validating Flow token:', err);
    return { isValid: false, data: null };
  }
}

/**
 * Extrae tenant_id de metadata de Flow.
 * La metadata viene como JSON string.
 */
export function getTenantIdFromFlowMetadata(metadata: string | null): string | null {
  if (!metadata) return null;

  try {
    const parsed = typeof metadata === 'string' ? JSON.parse(metadata) : metadata;
    return parsed.tenant_id ?? null;
  } catch (err) {
    console.error('Error parsing Flow metadata:', err);
    return null;
  }
}
