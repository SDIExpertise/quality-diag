import { Controller } from '@hotwired/stimulus';

export default class extends Controller {
    static targets = [
        'range',
        'surfaceVal',
        'priceVal',
        'priceNote',
        'ctaBtn',
        'variantBtn',
        'modal',
        'modalPrice',
        'unitLink',
        'packLink',
        'callbackSection',
        'callbackSurface',
        'callbackForm',
        'callbackStatus',
    ];

    static values = {
        config: Object,
        unitUrl: String,
        packUrl: String,
    };

    connect() {
        this.kind = this.configValue?.kind || 'formula';
        this.variant = this.kind === 'assainissement' ? 'apartment' : 'unfurnished';
        this.render();

        this.boundKeydown = (e) => {
            if (e.key === 'Escape') this.closeModal();
        };
        document.addEventListener('keydown', this.boundKeydown);
    }

    disconnect() {
        document.removeEventListener('keydown', this.boundKeydown);
        document.body.style.overflow = '';
    }

    onInput() {
        this.render();
    }

    selectVariant(event) {
        const next = event.currentTarget.dataset.variant;
        if (!next) return;
        this.variant = next;
        this.variantBtnTargets.forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.variant === this.variant);
        });
        this.render();
    }

    openModal(event) {
        event.preventDefault();
        const surface = this.currentSurface();
        const price = this.lookupPrice(surface);

        if (price === null && this.hasCallbackSectionTarget) {
            if (this.hasCallbackSurfaceTarget) {
                const max = this.hasRangeTarget ? parseInt(this.rangeTarget.max, 10) : 200;
                this.callbackSurfaceTarget.value = surface >= max ? `${max}+` : String(surface);
            }
            this.callbackSectionTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
            const phoneInput = this.callbackSectionTarget.querySelector('input[name="phone"]');
            if (phoneInput) {
                window.setTimeout(() => phoneInput.focus({ preventScroll: true }), 450);
            }
            return;
        }

        if (!this.hasModalTarget) return;
        this.updateModalLinks();
        this.modalTarget.hidden = false;
        document.body.style.overflow = 'hidden';
    }

    async submitCallback(event) {
        event.preventDefault();
        if (!this.hasCallbackFormTarget) return;
        const form = this.callbackFormTarget;
        const btn = form.querySelector('button[type="submit"]');
        if (btn) btn.disabled = true;

        if (this.hasCallbackStatusTarget) {
            this.callbackStatusTarget.hidden = true;
            this.callbackStatusTarget.className = 'qd-cb-status';
        }

        try {
            const res = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json' },
            });
            const data = await res.json();
            if (this.hasCallbackStatusTarget) {
                this.callbackStatusTarget.hidden = false;
                if (res.ok && data.ok) {
                    this.callbackStatusTarget.classList.add('is-ok');
                    this.callbackStatusTarget.textContent = data.message;
                    form.reset();
                    window.dispatchEvent(new CustomEvent('qd:track', {
                        detail: { event: 'generate_lead', params: { lead_type: 'callback_large_surface' } },
                    }));
                } else {
                    this.callbackStatusTarget.classList.add('is-error');
                    this.callbackStatusTarget.textContent = data.error || 'Une erreur est survenue.';
                }
            }
        } catch {
            if (this.hasCallbackStatusTarget) {
                this.callbackStatusTarget.hidden = false;
                this.callbackStatusTarget.classList.add('is-error');
                this.callbackStatusTarget.textContent = 'Impossible d’envoyer la demande. Appelez le 01 60 43 48 29.';
            }
        } finally {
            if (btn) btn.disabled = false;
        }
    }

    closeModal() {
        if (!this.hasModalTarget) return;
        this.modalTarget.hidden = true;
        document.body.style.overflow = '';
    }

    currentSurface() {
        return this.hasRangeTarget ? parseInt(this.rangeTarget.value, 10) : 60;
    }

    lookupPrice(surface) {
        const tiers = this.configValue?.tiers;
        if (!tiers) return null;

        let list = [];
        if (Array.isArray(tiers)) {
            list = tiers;
        } else {
            list = tiers[this.variant] || [];
        }

        for (const tier of list) {
            if (surface >= tier.min && (tier.max === null || surface <= tier.max)) {
                return tier.price;
            }
        }
        return null;
    }

    render() {
        if (!this.hasRangeTarget) return;
        const surface = this.currentSurface();
        const min = parseInt(this.rangeTarget.min, 10);
        const max = parseInt(this.rangeTarget.max, 10);

        if (this.hasSurfaceValTarget) {
            this.surfaceValTarget.textContent = surface >= max ? `${max}+` : String(surface);
        }

        const pct = max > min ? ((surface - min) / (max - min)) * 100 : 0;
        this.rangeTarget.style.background = `linear-gradient(90deg, #173B68 0%, #173B68 ${pct}%, #E2E0D8 ${pct}%, #E2E0D8 100%)`;

        const price = this.lookupPrice(surface);
        if (this.hasPriceValTarget) {
            this.priceValTarget.textContent = price === null
                ? 'Sur devis'
                : `${new Intl.NumberFormat('fr-FR').format(price)} €`;
        }
        if (this.hasPriceNoteTarget) {
            this.priceNoteTarget.textContent = price === null
                ? 'Grande surface : on établit un devis personnalisé et un diagnostiqueur vous rappelle.'
                : 'Tarif ferme TTC · déplacement inclus';
        }
        if (this.hasCtaBtnTarget) {
            this.ctaBtnTarget.textContent = price === null ? 'Être rappelé.e →' : 'Prendre rendez-vous →';
            this.ctaBtnTarget.setAttribute('href', price === null ? '#rappel-devis' : this.unitUrlValue);
        }

        this.updateModalLinks();
    }

    updateModalLinks() {
        const surface = this.currentSurface();
        const price = this.lookupPrice(surface);

        if (this.hasModalPriceTarget) {
            this.modalPriceTarget.textContent = price === null
                ? 'Sur devis'
                : `${new Intl.NumberFormat('fr-FR').format(price)} €`;
        }

        const extra = new URLSearchParams();
        extra.set('surface', String(surface));
        if (this.kind === 'assainissement') {
            extra.set('property_type', this.variant);
        }

        const appendParams = (baseUrl) => {
            if (!baseUrl) return '#';
            const sep = baseUrl.includes('?') ? '&' : '?';
            return `${baseUrl}${sep}${extra.toString()}`;
        };

        this.unitLinkTargets.forEach((el) => {
            el.setAttribute('href', appendParams(this.unitUrlValue));
        });
        this.packLinkTargets.forEach((el) => {
            el.setAttribute('href', appendParams(this.packUrlValue));
        });
    }
}
