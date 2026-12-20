import { Controller } from '@hotwired/stimulus';

export default class extends Controller {
    static targets = [
        'copyBtn',
        'copyIcon',
        'checkIcon',
        'votePrompt',
        'voteThanks',
        'voteChart',
        'yesBar',
        'noBar',
        'yesStat',
        'noStat',
        'totalStat',
    ];

    static values = {
        voteUrl: String,
        slug: String,
    };

    connect() {
        if (this.hasSlugValue && this.slugValue) {
            try {
                if (window.localStorage.getItem(`qd_article_vote_${this.slugValue}`)) {
                    if (this.hasVotePromptTarget) this.votePromptTarget.hidden = true;
                    if (this.hasVoteThanksTarget) this.voteThanksTarget.hidden = false;
                }
            } catch {
                // ignore storage restrictions
            }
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
            window.clearTimeout(this.copyTimer);
            this.copyTimer = window.setTimeout(() => {
                this.copyIconTarget.hidden = false;
                this.checkIconTarget.hidden = true;
            }, 2000);
        }
    }

    async vote(event) {
        const choice = event.currentTarget.dataset.choice;
        if (choice !== 'yes' && choice !== 'no') return;

        if (this.hasVotePromptTarget) this.votePromptTarget.hidden = true;
        if (this.hasVoteThanksTarget) this.voteThanksTarget.hidden = false;

        try {
            if (this.hasSlugValue && this.slugValue) {
                window.localStorage.setItem(`qd_article_vote_${this.slugValue}`, choice);
            }
        } catch {
            // ignore storage restrictions
        }

        if (!this.hasVoteUrlValue || !this.voteUrlValue) return;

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
            this.updateChart(data);
        } catch {
            // keep thank-you state even if offline
        }
    }

    updateChart(data) {
        const total = Number(data.total || 0);
        const yes = Number(data.yes || 0);
        const no = Number(data.no || 0);
        const yesPct = Number(data.yesPct || 0);
        const noPct = Number(data.noPct || 0);

        if (this.hasVoteChartTarget) {
            this.voteChartTarget.hidden = total <= 0;
        }
        if (this.hasYesBarTarget) {
            this.yesBarTarget.style.width = `${yesPct}%`;
        }
        if (this.hasNoBarTarget) {
            this.noBarTarget.style.width = `${noPct}%`;
        }
        if (this.hasYesStatTarget) {
            this.yesStatTarget.textContent = `Oui : ${yesPct} % (${yes})`;
        }
        if (this.hasNoStatTarget) {
            this.noStatTarget.textContent = `Non : ${noPct} % (${no})`;
        }
        if (this.hasTotalStatTarget) {
            this.totalStatTarget.textContent = `${total} avis lecteur${total > 1 ? 's' : ''}`;
        }
    }

    disconnect() {
        window.clearTimeout(this.copyTimer);
    }
}
