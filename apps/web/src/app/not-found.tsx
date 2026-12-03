import Link from 'next/link'

export default function NotFound() {
  return (
    <div
      className="min-h-screen flex items-center justify-center py-20"
      style={{ backgroundColor: '#F4F6F8' }}
    >
      <div className="max-w-lg w-full mx-auto px-6 text-center">
        {/* Large 404 */}
        <p
          className="text-9xl font-bold leading-none"
          style={{ color: '#10243A', fontFamily: "'Plus Jakarta Sans', sans-serif", opacity: 0.08 }}
        >
          404
        </p>

        {/* Logo */}
        <div className="-mt-8 mb-8">
          <span
            className="text-2xl font-bold"
            style={{ color: '#10243A', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Quality<span style={{ color: '#21B8A8' }}>&apos;</span>Diag
          </span>
        </div>

        <h1
          className="text-3xl font-bold text-[#10243A] mb-4"
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          Page introuvable
        </h1>
        <p className="text-gray-600 leading-relaxed mb-10">
          La page que vous recherchez n&apos;existe pas ou a été déplacée. Revenez à l&apos;accueil pour trouver les informations dont vous avez besoin.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center rounded-lg px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#1769AA' }}
          >
            Retour à l&apos;accueil
          </Link>
          <Link
            href="/diagnostics"
            className="inline-flex items-center rounded-lg border border-[#1769AA] px-6 py-3 text-sm font-semibold text-[#1769AA] hover:bg-[#1769AA] hover:text-white transition-colors"
          >
            Nos diagnostics
          </Link>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Besoin d&apos;aide ? Appelez-nous au{' '}
            <a href="tel:0160434829" className="font-semibold text-[#1769AA] hover:underline">
              01 60 43 48 29
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
