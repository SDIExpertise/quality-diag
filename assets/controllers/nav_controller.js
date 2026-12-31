import { Controller } from '@hotwired/stimulus'

export default class extends Controller {
  static targets = ['mega', 'megaEtudes', 'megaTravaux', 'drawer', 'diagTrigger', 'etudesTrigger', 'travauxTrigger']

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
    if (this.hasMegaEtudesTarget) this.megaEtudesTarget.classList.remove('is-open')
    if (this.hasEtudesTriggerTarget) delete this.etudesTriggerTarget.dataset.active
    if (this.hasMegaTravauxTarget) this.megaTravauxTarget.classList.remove('is-open')
    if (this.hasTravauxTriggerTarget) delete this.travauxTriggerTarget.dataset.active
  }

  closeDiag() {
    if (this.hasMegaTarget) this.megaTarget.classList.remove('is-open')
    if (this.hasDiagTriggerTarget) delete this.diagTriggerTarget.dataset.active
  }

  openEtudes() {
    if (this.hasMegaEtudesTarget) this.megaEtudesTarget.classList.add('is-open')
    if (this.hasEtudesTriggerTarget) this.etudesTriggerTarget.dataset.active = 'true'
    if (this.hasMegaTarget) this.megaTarget.classList.remove('is-open')
    if (this.hasDiagTriggerTarget) delete this.diagTriggerTarget.dataset.active
    if (this.hasMegaTravauxTarget) this.megaTravauxTarget.classList.remove('is-open')
    if (this.hasTravauxTriggerTarget) delete this.travauxTriggerTarget.dataset.active
  }

  closeEtudes() {
    if (this.hasMegaEtudesTarget) this.megaEtudesTarget.classList.remove('is-open')
    if (this.hasEtudesTriggerTarget) delete this.etudesTriggerTarget.dataset.active
  }

  openTravaux() {
    if (this.hasMegaTravauxTarget) this.megaTravauxTarget.classList.add('is-open')
    if (this.hasTravauxTriggerTarget) this.travauxTriggerTarget.dataset.active = 'true'
    if (this.hasMegaTarget) this.megaTarget.classList.remove('is-open')
    if (this.hasDiagTriggerTarget) delete this.diagTriggerTarget.dataset.active
    if (this.hasMegaEtudesTarget) this.megaEtudesTarget.classList.remove('is-open')
    if (this.hasEtudesTriggerTarget) delete this.etudesTriggerTarget.dataset.active
  }

  closeTravaux() {
    if (this.hasMegaTravauxTarget) this.megaTravauxTarget.classList.remove('is-open')
    if (this.hasTravauxTriggerTarget) delete this.travauxTriggerTarget.dataset.active
  }

  closeAll() {
    this.closeDiag()
    this.closeEtudes()
    this.closeTravaux()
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
