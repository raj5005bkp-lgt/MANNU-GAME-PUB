import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Copy, Mail } from 'lucide-react';

interface StaticPageProps {
  onBackHome: () => void;
}

export function AboutPage({ onBackHome }: StaticPageProps) {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-6 sm:space-y-8">
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onBackHome();
        }}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 transition-colors py-1"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to store</span>
      </a>

      <article className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 space-y-6 transition-colors duration-200">
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Independent Android Studio
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
            About Mannu Games
          </h1>
        </div>

        <div className="space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          <p>
            Mannu Games crafts tactile, illustration-led Android games designed for quiet moments and crisp touch responsiveness. Every title is built without intrusive video ads, energy timers, or bloated tracking SDKs.
          </p>
          <p>
            Instead of locking builds behind opaque storefronts, we publish our signed Android APKs directly via GitHub Releases and serve this lightweight catalogue as a static website.
          </p>
          <p>
            Our entire game catalogue is maintained in a single local{' '}
            <code className="font-mono text-sm bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-900 dark:text-slate-100">
              games.json
            </code>{' '}
            manifest so new builds, version updates, and release notes deploy cleanly in seconds.
          </p>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800 pt-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
              Illustration First
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Hand-painted worlds inspired by paper craft, sandstone ruins, and tactile miniatures.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
              Direct APKs
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Clean, self-contained Android packages distributed transparently through GitHub Releases.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
              Offline Playable
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Play on flights, commutes, or anywhere without persistent network checks.
            </p>
          </div>
        </div>
      </article>
    </main>
  );
}

export function ContactPage({ onBackHome }: StaticPageProps) {
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');

  const studioEmail = 'ytmannu12+contact@gmail.com';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(studioEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleComposeMailto = (event: React.FormEvent) => {
    event.preventDefault();
    const subject = encodeURIComponent(`Mannu Games Inquiry from ${senderName || 'Player'}`);
    const body = encodeURIComponent(
      `${message}\n\nReply-To: ${senderName} (${senderEmail})`
    );
    window.location.href = `mailto:${studioEmail}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-6 sm:space-y-8">
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onBackHome();
        }}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 transition-colors py-1"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to store</span>
      </a>

      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 space-y-8 transition-colors duration-200">
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Player Support &amp; Press
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Contact Mannu Games
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
            Need help installing an APK on your Android device or want to report a bug? Reach out directly by email.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 min-w-0">
            <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span className="font-mono text-sm text-slate-900 dark:text-slate-100 truncate">
              {studioEmail}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copied ? 'Copied address' : 'Copy email'}</span>
          </button>
        </div>

        <form onSubmit={handleComposeMailto} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="contact-name"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-email"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="contact-message"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us your Android device model, game version, or feedback..."
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-xl transition-colors cursor-pointer"
            >
              Open in Email Client
            </button>

            {submitted && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Draft opened in your default mail app.
              </span>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}

export function PrivacyPage({ onBackHome }: StaticPageProps) {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-6 sm:space-y-8">
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onBackHome();
        }}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 transition-colors py-1"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to store</span>
      </a>

      <article className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 space-y-6 transition-colors duration-200">
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Effective December 2026
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Privacy Policy
          </h1>
        </div>

        <div className="space-y-5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          <section className="space-y-1.5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              1. Zero Accounts &amp; No Tracking Cookies
            </h2>
            <p>
              The Mannu Games website is a static web storefront. We do not require user accounts, store passwords, set advertising cookies, or run third-party behavioral analytics trackers.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              2. APK Downloads via GitHub Releases
            </h2>
            <p>
              Android APK installers are served directly from GitHub Releases. Standard download request logs (such as IP address and requested release asset) are governed by GitHub&rsquo;s privacy practices when fetching the installer file.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              3. Offline Game Data
            </h2>
            <p>
              Our Android games save your progress locally on your device. We do not harvest contacts, location telemetry, or device advertising identifiers.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              4. Contact
            </h2>
            <p>
              If you have privacy questions about any Mannu Games title, please email{' '}
              <span className="font-mono text-sm text-slate-900 dark:text-slate-100">
                ytmannu12+contact@gmail.com
              </span>
              .
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
