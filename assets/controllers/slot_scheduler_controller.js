import { Controller } from '@hotwired/stimulus';

const MONTHS_FR = [
    'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
    'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];
const DAYS_FR = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

const CLASSIC_WINDOWS = [
    { start: '09:30', end: '13:30', label: '09h30 – 13h30' },
    { start: '13:30', end: '17:30', label: '13h30 – 17h30' },
];

const ASSAIN_WINDOWS = [
    { start: '09:00', end: '12:00', label: '09h00 – 12h00' },
    { start: '14:00', end: '17:00', label: '14h00 – 17h00' },
];

const MAX_CLASSIC = 2;

export default class extends Controller {
    static targets = [
        'monthLabel',
        'calendarGrid',
        'candidatesList',
        'emptyHint',
        'requestedInput',
        'assainInput',
        'slotDateInput',
        'slotPeriodInput',
        'modeClassicBtn',
        'modeAssainBtn',
        'countClassic',
        'countAssain',
        'modeHint',
        'progressDot',
        'progressLabel',
        'progressNudge',
    ];

    static values = {
        hasAssainissement: { type: Boolean, default: false },
    };

    connect() {
        const now = new Date();
        this.minDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        this.viewYear = this.minDate.getFullYear();
        this.viewMonth = this.minDate.getMonth();

        this.mode = 'classic';
        this.classicSlots = [];
        this.assainSlot = null;

        this.renderCalendar();
        this.renderCandidates();
        this.syncHiddenInputs();
    }

    prevMonth() {
        const prev = new Date(this.viewYear, this.viewMonth - 1, 1);
        const minMonth = new Date(this.minDate.getFullYear(), this.minDate.getMonth(), 1);
        if (prev < minMonth) return;
        this.viewYear = prev.getFullYear();
        this.viewMonth = prev.getMonth();
        this.renderCalendar();
    }

    nextMonth() {
        const next = new Date(this.viewYear, this.viewMonth + 1, 1);
        this.viewYear = next.getFullYear();
        this.viewMonth = next.getMonth();
        this.renderCalendar();
    }

    setMode(event) {
        const nextMode = event.currentTarget.dataset.mode;
        if (nextMode !== 'classic' && nextMode !== 'assain') return;
        this.mode = nextMode;
        if (this.hasModeClassicBtnTarget) {
            this.modeClassicBtnTarget.classList.toggle('is-active', this.mode === 'classic');
        }
        if (this.hasModeAssainBtnTarget) {
            this.modeAssainBtnTarget.classList.toggle('is-active', this.mode === 'assain');
        }
        if (this.hasModeHintTarget) {
            this.modeHintTarget.textContent = this.mode === 'assain'
                ? 'Cliquez la date souhaitée pour le diagnostic assainissement (créneau dédié en bleu).'
                : `Cliquez jusqu’à ${MAX_CLASSIC} dates qui vous arrangent pour vos diagnostics.`;
        }
        this.renderCalendar();
    }

    pickDate(event) {
        const iso = event.currentTarget.dataset.date;
        if (!iso) return;

        if (this.mode === 'assain') {
            if (this.assainSlot && this.assainSlot.date === iso) {
                this.assainSlot = null;
            } else {
                this.assainSlot = {
                    date: iso,
                    start: ASSAIN_WINDOWS[0].start,
                    end: ASSAIN_WINDOWS[0].end,
                };
            }
        } else {
            const idx = this.classicSlots.findIndex((s) => s.date === iso);
            if (idx >= 0) {
                this.classicSlots.splice(idx, 1);
            } else if (this.classicSlots.length < MAX_CLASSIC) {
                this.classicSlots.push({
                    date: iso,
                    start: CLASSIC_WINDOWS[0].start,
                    end: CLASSIC_WINDOWS[0].end,
                });
                this.classicSlots.sort((a, b) => a.date.localeCompare(b.date));
            }
        }

        this.renderCalendar();
        this.renderCandidates();
        this.syncHiddenInputs();
    }

    pickWindow(event) {
        const kind = event.currentTarget.dataset.kind;
        const iso = event.currentTarget.dataset.date;
        const start = event.currentTarget.dataset.start;
        const end = event.currentTarget.dataset.end;

        if (kind === 'assain' && this.assainSlot && this.assainSlot.date === iso) {
            this.assainSlot.start = start;
            this.assainSlot.end = end;
        } else {
            const found = this.classicSlots.find((s) => s.date === iso);
            if (found) {
                found.start = start;
                found.end = end;
            }
        }

        this.renderCandidates();
        this.syncHiddenInputs();
    }

    removeSlot(event) {
        const kind = event.currentTarget.dataset.kind;
        const iso = event.currentTarget.dataset.date;

        if (kind === 'assain') {
            this.assainSlot = null;
        } else {
            this.classicSlots = this.classicSlots.filter((s) => s.date !== iso);
        }

        this.renderCalendar();
        this.renderCandidates();
        this.syncHiddenInputs();
    }

    renderCalendar() {
        if (this.hasMonthLabelTarget) {
            const label = `${MONTHS_FR[this.viewMonth]} ${this.viewYear}`;
            this.monthLabelTarget.textContent = label.charAt(0).toUpperCase() + label.slice(1);
        }

        if (!this.hasCalendarGridTarget) return;

        const firstDay = new Date(this.viewYear, this.viewMonth, 1);
        const daysInMonth = new Date(this.viewYear, this.viewMonth + 1, 0).getDate();
        // Monday = 0 ... Sunday = 6
        const offset = (firstDay.getDay() + 6) % 7;

        const classicDates = new Set(this.classicSlots.map((s) => s.date));
        const assainDate = this.assainSlot ? this.assainSlot.date : null;

        let html = '';
        for (let i = 0; i < offset; i++) {
            html += '<span class="slot-cal__blank" aria-hidden="true"></span>';
        }

        for (let d = 1; d <= daysInMonth; d++) {
            const dateObj = new Date(this.viewYear, this.viewMonth, d);
            const iso = this.toIso(dateObj);
            const isSunday = dateObj.getDay() === 0;
            const isPast = dateObj < this.minDate;
            const disabled = isSunday || isPast;

            const isClassic = classicDates.has(iso);
            const isAssain = assainDate === iso;

            const classes = ['slot-cal__day'];
            if (disabled) classes.push('is-disabled');
            if (isClassic && isAssain) classes.push('is-both');
            else if (isAssain) classes.push('is-assain');
            else if (isClassic) classes.push('is-classic');

            html += `<button type="button" class="${classes.join(' ')}" data-date="${iso}" ${disabled ? 'disabled' : 'data-action="click->slot-scheduler#pickDate"'}>${d}</button>`;
        }

        this.calendarGridTarget.innerHTML = html;

        if (this.hasCountClassicTarget) {
            this.countClassicTarget.textContent = `${this.classicSlots.length}/${MAX_CLASSIC}`;
        }
        if (this.hasCountAssainTarget) {
            this.countAssainTarget.textContent = `${this.assainSlot ? 1 : 0}/1`;
        }

        this.updateProgress();
    }

    updateProgress() {
        const count = this.classicSlots.length;

        if (this.hasProgressDotTarget) {
            this.progressDotTargets.forEach((dot, i) => {
                dot.classList.toggle('is-filled', i < count);
            });
        }

        if (this.hasProgressLabelTarget) {
            if (count === 0) {
                this.progressLabelTarget.textContent = 'Sélectionnez jusqu\'à 2 dates';
            } else if (count === 1) {
                this.progressLabelTarget.textContent = '1 / 2 créneaux sélectionnés';
            } else {
                this.progressLabelTarget.textContent = '2 / 2 créneaux — parfait !';
            }
        }

        if (this.hasProgressNudgeTarget) {
            this.progressNudgeTarget.hidden = count !== 1;
        }
    }

    renderCandidates() {
        if (!this.hasCandidatesListTarget) return;

        const hasAny = this.classicSlots.length > 0 || this.assainSlot !== null;
        if (this.hasEmptyHintTarget) {
            this.emptyHintTarget.hidden = hasAny;
        }

        let html = '';

        this.classicSlots.forEach((slot, idx) => {
            const prefix = idx === 0 ? 'Créneau souhaité' : 'Alternative';
            const dateLabel = this.formatFr(slot.date);
            html += this.renderCard('classic', `${prefix} — ${dateLabel}`, slot, CLASSIC_WINDOWS);
        });

        if (this.assainSlot) {
            const dateLabel = this.formatFr(this.assainSlot.date);
            html += this.renderCard('assain', `💧 Assainissement — ${dateLabel}`, this.assainSlot, ASSAIN_WINDOWS);
        }

        this.candidatesListTarget.innerHTML = html;
    }

    renderCard(kind, title, slot, windows) {
        const mod = kind === 'assain' ? ' slot-card--assain' : '';
        const rows = windows.map((w) => {
            const selected = slot.start === w.start && slot.end === w.end;
            return `
                <button type="button"
                        class="slot-card__win${selected ? ' is-selected' : ''}"
                        data-kind="${kind}"
                        data-date="${slot.date}"
                        data-start="${w.start}"
                        data-end="${w.end}"
                        data-action="click->slot-scheduler#pickWindow">
                    <span>${w.label}</span>
                    <span class="slot-card__avail">Disponible</span>
                </button>
            `;
        }).join('');

        return `
            <div class="slot-card${mod}">
                <div class="slot-card__head">
                    <strong>${title}</strong>
                    <button type="button" class="slot-card__remove" aria-label="Retirer ce créneau"
                            data-kind="${kind}" data-date="${slot.date}"
                            data-action="click->slot-scheduler#removeSlot">×</button>
                </div>
                <div class="slot-card__wins">${rows}</div>
            </div>
        `;
    }

    syncHiddenInputs() {
        if (this.hasRequestedInputTarget) {
            this.requestedInputTarget.value = JSON.stringify(this.classicSlots);
        }
        if (this.hasAssainInputTarget) {
            this.assainInputTarget.value = this.assainSlot ? JSON.stringify(this.assainSlot) : '';
        }
        if (this.classicSlots.length > 0) {
            const first = this.classicSlots[0];
            if (this.hasSlotDateInputTarget) this.slotDateInputTarget.value = first.date;
            if (this.hasSlotPeriodInputTarget) {
                this.slotPeriodInputTarget.value = first.start.startsWith('09') ? 'morning' : 'afternoon';
            }
        } else {
            if (this.hasSlotDateInputTarget) this.slotDateInputTarget.value = '';
            if (this.hasSlotPeriodInputTarget) this.slotPeriodInputTarget.value = '';
        }
    }

    toIso(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    formatFr(iso) {
        const [y, m, d] = iso.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        const dayName = DAYS_FR[dt.getDay()];
        const monthName = MONTHS_FR[dt.getMonth()];
        return `${dayName.charAt(0).toUpperCase() + dayName.slice(1)} ${d} ${monthName}`;
    }
}
