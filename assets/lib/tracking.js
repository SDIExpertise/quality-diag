/**
 * Quality'Diag — Unified Tracking Helper (dataLayer GA4 / Google Ads / sGTM + Umami)
 *
 * Rules enforced:
 * - Strict snake_case event & parameter names (<= 40 chars for event names).
 * - Parameter string values capped at 100 chars (GA4 limit).
 * - Zero plain PII sent to GA4 (emails/phones/names stripped if accidentally passed).
 * - Always pushes { ecommerce: null } before any GA4 ecommerce event.
 * - Forces monetary amounts to Number and currency to 'EUR'.
 * - Deduplicates `purchase` by transaction_id via sessionStorage.
 */

const MAX_EVENT_LEN = 40;
const MAX_VALUE_LEN = 100;
const PII_KEYS = new Set([
    'email', 'e_mail', 'phone', 'telephone', 'tel',
    'first_name', 'last_name', 'firstname', 'lastname', 'name', 'full_name',
    'address', 'street', 'street_address',
]);

function ensureDataLayer() {
    window.dataLayer = window.dataLayer || [];
    return window.dataLayer;
}

function sanitizeEventName(name) {
    return String(name || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, MAX_EVENT_LEN);
}

function sanitizeScalar(val) {
    if (val === null || val === undefined) {
        return undefined;
    }
    if (typeof val === 'number') {
        return Number.isFinite(val) ? Math.round(val * 100) / 100 : undefined;
    }
    if (typeof val === 'boolean') {
        return val;
    }
    const str = String(val).trim();
    if (!str) {
        return undefined;
    }
    return str.slice(0, MAX_VALUE_LEN);
}

function sanitizeParams(params = {}) {
    const clean = {};
    for (const [rawKey, rawVal] of Object.entries(params || {})) {
        const key = sanitizeEventName(rawKey);
        if (!key || PII_KEYS.has(key)) {
            continue;
        }
        const value = sanitizeScalar(rawVal);
        if (value !== undefined) {
            clean[key] = value;
        }
    }
    return clean;
}

function normalizeItem(item = {}) {
    const price = Number(item.price ?? 0);
    const quantity = Math.max(1, Number(item.quantity ?? 1) || 1);
    const normalized = {
        item_id: sanitizeScalar(item.item_id ?? item.reference ?? item.id) || 'diagnostic',
        item_name: sanitizeScalar(item.item_name ?? item.name ?? item.label) || 'Diagnostic',
        price: Number.isFinite(price) ? Math.round(price * 100) / 100 : 0,
        quantity,
    };
    if (item.item_category) {
        normalized.item_category = sanitizeScalar(item.item_category);
    }
    if (item.item_variant) {
        normalized.item_variant = sanitizeScalar(item.item_variant);
    }
    if (item.discount !== undefined && Number(item.discount) > 0) {
        normalized.discount = Math.round(Number(item.discount) * 100) / 100;
    }
    return normalized;
}

function trackUmami(eventName, data = {}) {
    try {
        if (window.umami && typeof window.umami.track === 'function') {
            window.umami.track(eventName, data);
        }
    } catch {
        // Ignore Umami errors (blocked or not loaded)
    }
}

/**
 * Push a standard non-ecommerce event to dataLayer + Umami.
 */
export function pushEvent(event, params = {}) {
    const eventName = sanitizeEventName(event);
    if (!eventName) {
        return;
    }
    const cleanParams = sanitizeParams(params);
    ensureDataLayer().push({
        event: eventName,
        ...cleanParams,
    });
    trackUmami(eventName, cleanParams);
}

/**
 * Push a GA4 ecommerce event with mandatory `{ ecommerce: null }` reset first.
 */
export function pushEcommerce(event, ecommercePayload = {}, extraParams = {}) {
    const eventName = sanitizeEventName(event);
    if (!eventName) {
        return;
    }

    const items = Array.isArray(ecommercePayload.items)
        ? ecommercePayload.items.map(normalizeItem)
        : [];

    const ecommerce = {
        currency: 'EUR',
    };

    if (ecommercePayload.value !== undefined && ecommercePayload.value !== null) {
        const val = Number(ecommercePayload.value);
        if (Number.isFinite(val)) {
            ecommerce.value = Math.round(val * 100) / 100;
        }
    }
    if (ecommercePayload.transaction_id) {
        ecommerce.transaction_id = sanitizeScalar(ecommercePayload.transaction_id);
    }
    if (ecommercePayload.tax !== undefined && ecommercePayload.tax !== null) {
        const tax = Number(ecommercePayload.tax);
        if (Number.isFinite(tax)) {
            ecommerce.tax = Math.round(tax * 100) / 100;
        }
    }
    if (ecommercePayload.shipping !== undefined && ecommercePayload.shipping !== null) {
        const ship = Number(ecommercePayload.shipping);
        if (Number.isFinite(ship)) {
            ecommerce.shipping = Math.round(ship * 100) / 100;
        }
    }
    if (ecommercePayload.coupon) {
        ecommerce.coupon = sanitizeScalar(ecommercePayload.coupon);
    }
    if (ecommercePayload.payment_type) {
        ecommerce.payment_type = sanitizeScalar(ecommercePayload.payment_type);
    }
    if (ecommercePayload.item_list_name) {
        ecommerce.item_list_name = sanitizeScalar(ecommercePayload.item_list_name);
    }
    if (items.length > 0) {
        ecommerce.items = items;
    }

    const dl = ensureDataLayer();
    dl.push({ ecommerce: null });

    const payload = {
        event: eventName,
        ...sanitizeParams(extraParams),
        ecommerce,
    };

    // Optional hashed user_data for Google Ads Enhanced Conversions via sGTM ONLY (never plain PII)
    if (ecommercePayload.user_data && typeof ecommercePayload.user_data === 'object') {
        const hashed = {};
        if (typeof ecommercePayload.user_data.sha256_email_address === 'string' && /^[a-f0-9]{64}$/i.test(ecommercePayload.user_data.sha256_email_address)) {
            hashed.sha256_email_address = ecommercePayload.user_data.sha256_email_address.toLowerCase();
        }
        if (typeof ecommercePayload.user_data.sha256_phone_number === 'string' && /^[a-f0-9]{64}$/i.test(ecommercePayload.user_data.sha256_phone_number)) {
            hashed.sha256_phone_number = ecommercePayload.user_data.sha256_phone_number.toLowerCase();
        }
        if (Object.keys(hashed).length > 0) {
            payload.user_data = hashed;
        }
    }

    dl.push(payload);

    // Send aggregated (non-PII) event to Umami
    trackUmami(eventName, {
        value: ecommerce.value ?? 0,
        items_count: items.length,
        ...(ecommerce.payment_type ? { payment_type: ecommerce.payment_type } : {}),
    });
}

/**
 * Push a `purchase` event at most once per transaction_id (deduplicated via sessionStorage).
 */
export function pushPurchaseOnce(orderPayload = {}) {
    const txId = sanitizeScalar(orderPayload.transaction_id);
    if (!txId) {
        return false;
    }
    const storageKey = `qd_tracked_purchase_${txId}`;
    try {
        if (window.sessionStorage && window.sessionStorage.getItem(storageKey) === '1') {
            return false;
        }
    } catch {
        // Ignore storage restrictions
    }

    pushEcommerce('purchase', orderPayload);

    try {
        if (window.sessionStorage) {
            window.sessionStorage.setItem(storageKey, '1');
        }
    } catch {
        // Ignore storage restrictions
    }
    return true;
}

// Expose safe helpers globally for inline Twig JSON event scripts
window.qdTrack = {
    pushEvent,
    pushEcommerce,
    pushPurchaseOnce,
};
