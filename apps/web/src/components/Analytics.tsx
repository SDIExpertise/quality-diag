'use client'

import Script from 'next/script'
import { useEffect, useState } from 'react'

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID
const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID

export function Analytics() {
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false)

  useEffect(() => {
    function checkConsent() {
      try {
        const raw = localStorage.getItem('qd_cookie_consent_v2')
        if (raw) {
          const c = JSON.parse(raw)
          setAnalyticsEnabled(c.analytics === true)
          return
        }
        // Legacy
        const legacy = localStorage.getItem('qd_cookie_consent_v1')
        if (legacy === 'accepted') setAnalyticsEnabled(true)
      } catch { /* noop */ }
    }
    checkConsent()
    window.addEventListener('qd:consent-update', checkConsent)
    return () => window.removeEventListener('qd:consent-update', checkConsent)
  }, [])

  if (!analyticsEnabled || (!GTM_ID && !GA4_ID)) return null

  return (
    <>
      {GTM_ID && (
        <>
          <Script id="gtm-script" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
          </Script>
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        </>
      )}
      {GA4_ID && !GTM_ID && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA4_ID}');`}
          </Script>
        </>
      )}
    </>
  )
}
