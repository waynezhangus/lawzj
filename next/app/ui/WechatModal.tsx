'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import BrandMark from './BrandMark';
import { Close } from './icons';
import { lockScroll, unlockScroll } from './scrollLock';

export interface WechatLabels {
  title: string;
  description: string;
  qrAlt: string;
  close: string;
}

interface WechatModalProps {
  buttonText: string;
  buttonClassName: string;
  labels: WechatLabels;
  /** Optional custom button content (e.g. text plus an icon). Defaults to buttonText. */
  children?: ReactNode;
}

const corners = [
  'left-0 top-0 border-l-2 border-t-2 rounded-tl-xl',
  'right-0 top-0 border-r-2 border-t-2 rounded-tr-xl',
  'left-0 bottom-0 border-l-2 border-b-2 rounded-bl-xl',
  'right-0 bottom-0 border-r-2 border-b-2 rounded-br-xl',
];

export default function WechatModal({
  buttonText,
  buttonClassName,
  labels,
  children,
}: WechatModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const trigger = triggerRef.current;
    lockScroll();
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      unlockScroll();
      trigger?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        className={buttonClassName}
      >
        {children ?? buttonText}
      </button>

      {/* Portalled so headers with backdrop-filter or transformed ancestors can't trap it. */}
      {isOpen &&
        createPortal(
          <div
            className="anim-fade fixed inset-0 z-100 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-md [animation-duration:0.3s]"
            onClick={() => setIsOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="anim-modal relative w-full max-w-sm overflow-hidden rounded-4xl bg-white text-center shadow-2xl shadow-black/40"
              onClick={e => e.stopPropagation()}
            >
              <div className="relative overflow-hidden bg-brand-900 px-8 pb-20 pt-9 text-white">
                <div aria-hidden="true" className="bg-grid absolute inset-0" />
                <div
                  aria-hidden="true"
                  className="absolute -right-16 -top-16 size-48 rounded-full bg-[radial-gradient(closest-side,rgb(121_163_185/0.45),transparent)]"
                />
                <BrandMark className="relative mx-auto size-10" />
                <h3 id={titleId} className="heading relative mt-4 text-2xl">
                  {labels.title}
                </h3>
                <p className="relative mx-auto mt-2 max-w-68 text-sm leading-6 text-brand-100/80">
                  {labels.description}
                </p>
              </div>

              <div className="relative -mt-14 px-8 pb-9">
                <div className="relative mx-auto w-full max-w-60 rounded-3xl bg-white p-4 shadow-xl shadow-brand-900/15 ring-1 ring-brand-100">
                  {corners.map(corner => (
                    <span
                      key={corner}
                      aria-hidden="true"
                      className={`absolute size-6 border-brand-700 ${corner}`}
                    />
                  ))}
                  <div className="relative aspect-square w-full">
                    <Image
                      src="/wechat-qr.jpg"
                      alt={labels.qrAlt}
                      fill
                      sizes="240px"
                      className="object-contain"
                    />
                  </div>
                </div>
              </div>

              <button
                ref={closeRef}
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={labels.close}
                className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <Close className="size-5" />
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
