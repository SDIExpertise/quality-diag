'use client'

import Script from 'next/script'

declare global {
  interface Window {
    tarteaucitron: {
      init: (config: Record<string, unknown>) => void
      job: string[]
      user: Record<string, string>
      userInterface: { openPanel: () => void }
    }
  }
}

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID
const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID

function initTarteaucitron() {
  window.tarteaucitron.init({
    privacyUrl: '/politique-confidentialite#cookies',
    bodyPosition: 'bottom',
    hashtag: '#tarteaucitron',
    cookieName: 'tarteaucitron',
    orientation: 'bottom',
    groupServices: false,
    showDetailsOnClick: true,
    serviceDefaultState: 'wait',
    showAlertSmall: false,
    cookieslist: false,
    closePopup: false,
    showIcon: true,
    iconPosition: 'BottomRight',
    adblocker: false,
    DenyAllCta: true,
    AcceptAllCta: true,
    highPrivacy: true,
    handleBrowserDNTRequest: false,
    removeCredit: false,
    moreInfoLink: true,
    useExternalCss: false,
    useExternalJs: false,
    mandatory: false,
    googleConsentMode: 'advanced',
  })

  window.tarteaucitron.job = window.tarteaucitron.job || []

  if (GTM_ID) {
    window.tarteaucitron.user.gtmId = GTM_ID
    window.tarteaucitron.job.push('gtm')
  } else if (GA4_ID) {
    window.tarteaucitron.user.gtagUa = GA4_ID
    window.tarteaucitron.job.push('gtag')
  }
}

export function TarteaucitronInit() {
  return (
    <>
      <link rel="stylesheet" href="/tarteaucitron/css/tarteaucitron.css" />
      <Script src="/tarteaucitron/lang/tarteaucitron.fr.js" strategy="beforeInteractive" />
      <Script
        src="/tarteaucitron/tarteaucitron.js"
        strategy="afterInteractive"
        onLoad={initTarteaucitron}
      />
    </>
  )
}
