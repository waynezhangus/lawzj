/**
 * Placeholder emblem drawn after the favicon: a navy diamond crossed by three
 * ice-blue strokes (one each for legal, financial and tax). Swap in the
 * official vector logo when one is available.
 */
export default function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <path d="M20 1.5 38.5 20 20 38.5 1.5 20Z" fill="#153154" />
      <path d="M20 1.5 38.5 20H1.5Z" fill="#1d588c" opacity="0.55" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.6">
        <path d="M17.5 8.5 10 18.5l5.5 11" stroke="#dfeef6" />
        <path d="M23 10.5 15.8 19.5l5 10" stroke="#afcedd" />
        <path d="M28.5 13 21.6 20.5l4.2 8" stroke="#79a3b9" />
      </g>
      <path d="M20 1.5 38.5 20 20 38.5 1.5 20Z" fill="none" stroke="#ffffff" strokeOpacity="0.2" />
    </svg>
  );
}
