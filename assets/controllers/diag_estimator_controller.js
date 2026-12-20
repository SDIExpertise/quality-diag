import { Controller } from '@hotwired/stimulus';

export default class extends Controller {
    static targets = [
        'range',
        'surfaceVal',
        'priceVal',
        'priceNote',
        'variantBtn',
        'modal',
        'modalPrice',
        'unitLink',
        'packLink',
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
        if (!this.hasModalTarget) return;
        this.updateModalLinks();
        this.modalTarget.hidden = false;
        document.body.style.overflow = 'hidden';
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
                ? 'Grande surface : devis personnalisé par un conseiller'
                : 'Tarif ferme TTC · déplacement inclus';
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
