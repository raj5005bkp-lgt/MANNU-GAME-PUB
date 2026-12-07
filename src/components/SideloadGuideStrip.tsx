export function SideloadGuideStrip() {
  const steps = [
    {
      index: '01.',
      title: 'Download the APK',
      body: 'Tap Install on any game card or details page to download the signed Android package directly from GitHub Releases.',
    },
    {
      index: '02.',
      title: 'Confirm Browser Prompt',
      body: 'Open the completed .apk file from your notification shade and allow installs from your browser when Android asks.',
    },
    {
      index: '03.',
      title: 'Play Offline Anytime',
      body: 'Launch straight from your home screen. Every Mannu Games release runs smoothly offline without ad SDK clutter.',
    },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 lg:p-10 transition-colors duration-200">
        <div className="max-w-2xl mb-7 sm:mb-8 space-y-1.5">
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Direct Android Installation
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Simple three-step installation with no third-party launcher or storefront account required.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {steps.map((step) => (
            <div key={step.index} className="space-y-2">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                <span className="font-mono text-blue-700 dark:text-blue-400 mr-1.5">
                  {step.index}
                </span>
                {step.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
