import { Controller } from '@hotwired/stimulus';
import { pushEvent, pushEcommerce, pushPurchaseOnce } from '../lib/tracking.js';

/**
 * Global Stimulus controller mounted on <body>.
 * - Captures declarative `data-track-event` clicks & `tel:` clicks (`phone_click`).
 * - Consumes server-rendered JSON payloads `<script type="application/json" data-qd-track-payload>`.
 * - Listens to custom events dispatched by interactive components (promo scratch, quote PDF, callback).
 */
export default class extends Controller {
    connect() {
        this._onClick = this.handleClick.bind(this);
        this._onCustomEvent = this.handleCustomEvent.bind(this);

        this.element.addEventListener('click', this._onClick);
        window.addEventListener('qd:track', this._onCustomEvent);

        this.flushServerPayloads();
    }

    disconnect() {
        this.element.removeEventListener('click', this._onClick);
        window.removeEventListener('qd:track', this._onCustomEvent);
    }

    flushServerPayloads() {
        const nodes = this.element.querySelectorAll('script[type="application/json"][data-qd-track-payload]');
        nodes.forEach((node) => {
            if (node.dataset.qdTracked === '1') {
                return;
            }
            node.dataset.qdTracked = '1';
            try {
                const payload = JSON.parse(node.textContent || '{}');
                this.dispatchPayload(payload);
            } catch {
                // Ignore malformed JSON
            }
        });
    }

    dispatchPayload(payload) {
        if (!payload || !payload.event) {
            return;
        }
        if (payload.event === 'purchase' && payload.ecommerce) {
            pushPurchaseOnce({
                ...payload.ecommerce,
                user_data: payload.user_data,
            });
            return;
        }
        if (payload.ecommerce) {
            pushEcommerce(payload.event, payload.ecommerce, payload.params || {});
            return;
        }
        pushEvent(payload.event, payload.params || {});
    }

    handleCustomEvent(event) {
        if (event.detail) {
            this.dispatchPayload(event.detail);
        }
    }

    handleClick(event) {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) {
            return;
        }

        // 1. Automatic phone_click tracking on all tel: links
        const telLink = target.closest('a[href^="tel:"]');
        if (telLink) {
            const location = this.inferPlacement(telLink);
            pushEvent('phone_click', {
                link_location: location,
            });
            return;
        }

        // 2. Explicit declarative tracking via data-track-event
        const trackedEl = target.closest('[data-track-event]');
        if (trackedEl) {
            const eventName = trackedEl.getAttribute('data-track-event');
            const params = {};
            if (trackedEl.dataset.trackLeadType) {
                params.lead_type = trackedEl.dataset.trackLeadType;
            }
            if (trackedEl.dataset.trackLocation) {
                params.link_location = trackedEl.dataset.trackLocation;
            }
            if (trackedEl.dataset.trackValue) {
                params.value = Number(trackedEl.dataset.trackValue) || 0;
            }
            pushEvent(eventName, params);
        }
    }

    inferPlacement(el) {
        if (el.dataset.trackLocation) {
            return el.dataset.trackLocation;
        }
        if (el.closest('header, .site-header')) {
            return 'header';
        }
        if (el.closest('footer, .site-footer')) {
            return 'footer';
        }
        if (el.closest('.checkout-shell, .checkout-sidebar, .checkout-step')) {
            return 'checkout';
        }
        if (el.closest('.diag-hero, .home-hero')) {
            return 'hero';
        }
        return 'page';
    }
}
