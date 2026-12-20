import { Controller } from '@hotwired/stimulus';

const RING_CIRCUMFERENCE = 138.23;

export default class extends Controller {
    static targets = [
        'shareAnchor',
        'shareTrigger',
        'sharePopover',
        'copyIcon',
        'checkIcon',
        'copyLabel',
        'votePrompt',
        'voteThanks',
        'voteBtn',
        'voteChart',
        'gaugeArc',
        'gaugePct',
        'yesStat',
    ];

    static values = {
        voteUrl: String,
        slug: String,
    };

    connect() {
        this.voted = false;
        this.isVoting = false;

        if (this.hasSlugValue && this.slugValue) {
            try {
                if (window.localStorage.getItem(`qd_article_vote_${this.slugValue}`)) {
                    this.markVoted();
                }
            } catch {
                // ignore storage restrictions
            }
        }

        this.boundOutsideClick = (event) => {
            if (!this.hasSharePopoverTarget || this.sharePopoverTarget.hidden) return;
            if (this.hasShareAnchorTarget && !this.shareAnchorTarget.contains(event.target)) {
                this.closeShare();
            }
        };
        this.boundKeydown = (event) => {
            if (event.key === 'Escape') this.closeShare();
        };
        document.addEventListener('click', this.boundOutsideClick);
        document.addEventListener('keydown', this.boundKeydown);
    }

    disconnect() {
        window.clearTimeout(this.copyTimer);
        document.removeEventListener('click', this.boundOutsideClick);
        document.removeEventListener('keydown', this.boundKeydown);
    }

    toggleShare(event) {
        event.stopPropagation();
        if (!this.hasSharePopoverTarget) return;
        const willOpen = this.sharePopoverTarget.hidden;
        this.sharePopoverTarget.hidden = !willOpen;
        if (this.hasShareTriggerTarget) {
            this.shareTriggerTarget.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        }
    }

    closeShare() {
        if (!this.hasSharePopoverTarget) return;
        this.sharePopoverTarget.hidden = true;
        if (this.hasShareTriggerTarget) {
            this.shareTriggerTarget.setAttribute('aria-expanded', 'false');
        }
    }

    async copyLink(event) {
        const url = event.currentTarget.dataset.url || window.location.href;
        try {
            await navigator.clipboard.writeText(url);
        } catch {
            return;
        }

        if (this.hasCopyIconTarget && this.hasCheckIconTarget) {
            this.copyIconTarget.hidden = true;
            this.checkIconTarget.hidden = false;
            if (this.hasCopyLabelTarget) this.copyLabelTarget.textContent = 'Lien copié !';
            window.clearTimeout(this.copyTimer);
            this.copyTimer = window.setTimeout(() => {
                this.copyIconTarget.hidden = false;
                this.checkIconTarget.hidden = true;
                if (this.hasCopyLabelTarget) this.copyLabelTarget.textContent = 'Copier le lien';
            }, 2000);
        }
    }

    async vote(event) {
        if (this.voted || this.isVoting) return;
        const choice = event.currentTarget.dataset.choice;
        if (choice !== 'yes' && choice !== 'no') return;

        this.isVoting = true;
        this.markVoted();

        try {
            if (this.hasSlugValue && this.slugValue) {
                window.localStorage.setItem(`qd_article_vote_${this.slugValue}`, choice);
            }
        } catch {
            // ignore storage restrictions
        }

        if (!this.hasVoteUrlValue || !this.voteUrlValue) {
            this.isVoting = false;
            return;
        }

        try {
            const response = await fetch(this.voteUrlValue, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ choice }),
            });
            if (!response.ok) return;
            const data = await response.json();
            this.updateGauge(data);
        } catch {
            // keep thank-you state even if offline
        } finally {
            this.isVoting = false;
        }
    }

    markVoted() {
        this.voted = true;
        this.voteBtnTargets.forEach((btn) => { btn.disabled = true; });
        if (this.hasVotePromptTarget) this.votePromptTarget.hidden = true;
        if (this.hasVoteThanksTarget) this.voteThanksTarget.hidden = false;
    }

    updateGauge(data) {
        const total = Number(data.total || 0);
        const yesPct = Math.max(0, Math.min(100, Number(data.yesPct || 0)));

        if (this.hasVoteChartTarget) {
            this.voteChartTarget.hidden = total <= 0;
        }
        if (this.hasGaugeArcTarget) {
            const offset = RING_CIRCUMFERENCE * (1 - yesPct / 100);
            this.gaugeArcTarget.setAttribute('stroke-dashoffset', offset.toFixed(2));
        }
        if (this.hasGaugePctTarget) {
            this.gaugePctTarget.textContent = `${yesPct} %`;
        }
        if (this.hasYesStatTarget) {
            this.yesStatTarget.textContent = `${yesPct} %`;
        }
    }
}
