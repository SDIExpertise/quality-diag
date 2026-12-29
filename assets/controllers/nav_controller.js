import { Controller } from '@hotwired/stimulus'

export default class extends Controller {
  static targets = ['mega', 'drawer', 'diagTrigger']

  connect() {
    this._applyPixelDelays()
    this._initScroll()
  }

  disconnect() {
    if (this._scrollCleanup) this._scrollCleanup()
  }

  _applyPixelDelays() {
    this.element.querySelectorAll('.qd-nav-pixel-grid').forEach(grid => {
      grid.querySelectorAll('.qd-nav-pixel').forEach((px, i) => {
        const col = i % 10
        const delay = Math.floor(col * 15 + Math.random() * 70)
        px.style.setProperty('--nav-pixel-delay', `${delay}ms`)
      })
    })
  }

  _initScroll() {
    const header = this.element
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    this._scrollCleanup = () => window.removeEventListener('scroll', onScroll)
  }

  openDiag() {
    if (this.hasMegaTarget) this.megaTarget.classList.add('is-open')
    if (this.hasDiagTriggerTarget) this.diagTriggerTarget.dataset.active = 'true'
  }

  closeDiag() {
    if (this.hasMegaTarget) this.megaTarget.classList.remove('is-open')
    if (this.hasDiagTriggerTarget) delete this.diagTriggerTarget.dataset.active
  }

  toggleMobile() {
    if (this.hasDrawerTarget) this.drawerTarget.classList.toggle('is-open')
  }

  closeMobile() {
    if (this.hasDrawerTarget) this.drawerTarget.classList.remove('is-open')
  }

  toggleAccordion(event) {
    const btn = event.currentTarget
    const item = btn.closest('.drawer-accordion')
    if (!item) return
    const open = item.classList.toggle('is-open')
    btn.setAttribute('aria-expanded', open ? 'true' : 'false')
  }
}
