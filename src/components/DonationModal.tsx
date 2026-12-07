import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Heart, Loader2, RefreshCw, ShieldCheck, X } from 'lucide-react';

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RAZORPAY_SCRIPT_SRC = 'https://checkout.razorpay.com/v1/payment-button.js';
const RAZORPAY_PAYMENT_BUTTON_ID = 'pl_TpS6nujA2lEU8I';

export function DonationModal({ isOpen, onClose }: DonationModalProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const form = formRef.current;
    if (!isOpen || !form) return;

    setStatus('loading');
    form.innerHTML = '';

    const observer = new MutationObserver(() => {
      const hasRenderedButton = form.querySelector(
        'a, button, .razorpay-payment-button, iframe'
      );
      if (hasRenderedButton) {
        setStatus('ready');
      }
    });
    observer.observe(form, { childList: true, subtree: true });

    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_SRC;
    script.async = true;
    script.setAttribute('data-payment_button_id', RAZORPAY_PAYMENT_BUTTON_ID);

    script.onload = () => {
      setStatus((prev) => (prev === 'error' ? 'error' : 'ready'));
    };
    script.onerror = () => {
      setStatus('error');
    };

    form.appendChild(script);

    return () => {
      observer.disconnect();
      form.innerHTML = '';
    };
  }, [isOpen, retryCount]);

  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="donation-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 text-slate-900 dark:text-slate-100">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#F7FF00] text-black flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="donation-modal-title"
                className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white"
              >
                Support Mannu Games
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Help keep indie Android APKs free and updated
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close donation dialog"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mt-2 -mr-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Every contribution directly supports new Android game builds, bug
          fixes, and server hosting. Click below to donate securely via Razorpay.
        </p>

        <div className="mt-5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 p-5 flex flex-col items-center justify-center min-h-[104px]">
          {status === 'loading' && (
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Loading Razorpay button...</span>
            </div>
          )}

          {status === 'error' && (
            <div className="text-center space-y-2.5 mb-2">
              <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                Unable to load the Razorpay checkout button. Check your connection
                or disable content blockers and try again.
              </p>
              <button
                type="button"
                onClick={() => setRetryCount((c) => c + 1)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Retry
              </button>
            </div>
          )}

          <form
            ref={formRef}
            className="w-full flex items-center justify-center min-h-[44px]"
          />
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span>Secured by Razorpay Checkout</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
