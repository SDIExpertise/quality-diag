import { Controller } from '@hotwired/stimulus';

const DISMISS_KEY = 'qd_social_proof_dismissed';

export default class extends Controller {
    static targets = ['label', 'city', 'action', 'time'];
    static values = { endpoint: String };

    connect() {
        try {
            if (window.sessionStorage.getItem(DISMISS_KEY) === '1') return;
        } catch {
            // ignore storage errors
        }

        this.items = [];
        this.index = 0;
        this.load();
    }

    disconnect() {
        window.clearTimeout(this.showTimer);
        window.clearTimeout(this.hideTimer);
    }

    async load() {
        if (!this.hasEndpointValue || !this.endpointValue) return;
        try {
            const res = await fetch(this.endpointValue, { headers: { Accept: 'application/json' } });
            if (!res.ok) return;
            const data = await res.json();
            if (!Array.isArray(data.items) || data.items.length === 0) return;
            this.items = data.items;
            this.showTimer = window.setTimeout(() => this.cycle(), 4000);
        } catch {
            // silent fail
        }
    }

    cycle() {
        if (this.items.length === 0) return;
        const item = this.items[this.index % this.items.length];
        this.index += 1;

        if (this.hasLabelTarget) this.labelTarget.textContent = item.label || '';
        if (this.hasCityTarget) this.cityTarget.textContent = item.city || '';
        if (this.hasActionTarget) this.actionTarget.textContent = item.action || '';
        if (this.hasTimeTarget) this.timeTarget.textContent = this.relativeTime(item.createdAt);

        this.element.hidden = false;

        this.hideTimer = window.setTimeout(() => {
            this.element.hidden = true;
            this.showTimer = window.setTimeout(() => this.cycle(), 9000);
        }, 6500);
    }

    dismiss() {
        window.clearTimeout(this.showTimer);
        window.clearTimeout(this.hideTimer);
        this.element.hidden = true;
        try {
            window.sessionStorage.setItem(DISMISS_KEY, '1');
        } catch {
            // ignore
        }
    }

    relativeTime(iso) {
        if (!iso) return 'récemment';
        const diffSec = Math.max(60, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
        if (diffSec < 3600) {
            const mins = Math.max(1, Math.round(diffSec / 60));
            return `il y a ${mins} minute${mins > 1 ? 's' : ''}`;
        }
        if (diffSec < 86400) {
            const hours = Math.round(diffSec / 3600);
            return `il y a ${hours} heure${hours > 1 ? 's' : ''}`;
        }
        const days = Math.round(diffSec / 86400);
        return `il y a ${days} jour${days > 1 ? 's' : ''}`;
    }
}
