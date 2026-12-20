import { Controller } from '@hotwired/stimulus';

export default class extends Controller {
    static targets = ['copyBtn', 'copyIcon', 'checkIcon', 'votePrompt', 'voteThanks'];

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

    vote() {
        if (this.hasVotePromptTarget) {
            this.votePromptTarget.hidden = true;
        }
        if (this.hasVoteThanksTarget) {
            this.voteThanksTarget.hidden = false;
        }
    }

    disconnect() {
        window.clearTimeout(this.copyTimer);
    }
}
