import { Controller } from "@hotwired/stimulus";

/*
 * Checklist interactive — animation tick + barré + réordonnancement
 * Chaque item doit avoir :
 *   data-checklist-target="item"
 *   data-action="click->checklist#toggle"
 *   data-id="<unique-id>"
 */
export default class extends Controller {
  static targets = ["item", "counter", "progress"];

  connect() {
    this._restore();
    this._updateProgress();
  }

  toggle(event) {
    const item = event.currentTarget.closest("[data-checklist-target='item']");
    if (!item) return;

    const wasChecked = item.dataset.checked === "true";
    const nowChecked = !wasChecked;

    item.dataset.checked = String(nowChecked);

    if (nowChecked) {
      this._animateCheck(item);
    } else {
      this._animateUncheck(item);
    }

    this._persist(item.dataset.id, nowChecked);
    this._reorder();
    this._updateProgress();
  }

  _animateCheck(item) {
    item.classList.add("is-checking");
    item.classList.remove("is-unchecking");

    const svg = item.querySelector(".checklist-icon");
    const ring = item.querySelector(".checklist-ring");
    const fill = item.querySelector(".checklist-fill");
    const tick = item.querySelector(".checklist-tick");
    const label = item.querySelector(".checklist-label");

    // 1. fill circle
    fill && fill.classList.add("is-visible");
    ring && ring.classList.add("is-hidden");

    // 2. draw tick (delay via CSS)
    tick && tick.classList.add("is-drawn");

    // 3. pop scale on svg
    svg && svg.classList.add("is-popped");
    svg && svg.addEventListener("animationend", () => svg.classList.remove("is-popped"), { once: true });

    // 4. strikethrough label
    label && label.classList.add("is-struck");
  }

  _animateUncheck(item) {
    item.classList.add("is-unchecking");
    item.classList.remove("is-checking");

    const ring = item.querySelector(".checklist-ring");
    const fill = item.querySelector(".checklist-fill");
    const tick = item.querySelector(".checklist-tick");
    const label = item.querySelector(".checklist-label");

    tick && tick.classList.remove("is-drawn");
    fill && fill.classList.remove("is-visible");
    ring && ring.classList.remove("is-hidden");
    label && label.classList.remove("is-struck");
  }

  _reorder() {
    const items = [...this.itemTargets];
    const parent = items[0]?.parentElement;
    if (!parent) return;

    const open = items.filter(i => i.dataset.checked !== "true");
    const done = items.filter(i => i.dataset.checked === "true");

    // move done items to end with a smooth CSS transition
    [...open, ...done].forEach((item, idx) => {
      item.style.order = String(idx);
    });
  }

  _updateProgress() {
    const total = this.itemTargets.length;
    const done = this.itemTargets.filter(i => i.dataset.checked === "true").length;

    if (this.hasCounterTarget) {
      this.counterTarget.textContent = `${done} / ${total}`;
    }
    if (this.hasProgressTarget) {
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      this.progressTarget.style.setProperty("--progress", `${pct}%`);
      this.progressTarget.setAttribute("aria-valuenow", String(pct));
    }
  }

  _persist(id, checked) {
    try {
      const key = `qd_checklist_${id}`;
      checked ? localStorage.setItem(key, "1") : localStorage.removeItem(key);
    } catch {}
  }

  _restore() {
    this.itemTargets.forEach(item => {
      try {
        const saved = localStorage.getItem(`qd_checklist_${item.dataset.id}`);
        if (saved === "1") {
          item.dataset.checked = "true";
          this._animateCheck(item);
        }
      } catch {}
    });
    this._reorder();
  }
}
