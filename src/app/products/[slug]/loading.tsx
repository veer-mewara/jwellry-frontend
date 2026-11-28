/**
 * Shown the moment a shopper opens a piece, while its page loads: a turning, glinting gem over a
 * shimmering outline of the product page. Motion stops for people who ask for reduced motion.
 */
export default function Loading() {
  return (
    <div className="productLoading container" role="status" aria-live="polite">
      <div className="productLoadingGallery">
        <span className="productLoadingGem" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="64" height="64">
            <path d="M14 22 24 10h16l10 12-18 32z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M14 22h36M24 10l8 12 8-12M24 22l8 32 8-32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="productLoadingText">Bringing your piece into the light…</span>
      </div>
      <div className="productLoadingDetails" aria-hidden="true">
        <span className="productLoadingLine productLoadingShort" />
        <span className="productLoadingLine productLoadingTitle" />
        <span className="productLoadingLine productLoadingPrice" />
        <span className="productLoadingLine" />
        <span className="productLoadingLine" />
        <span className="productLoadingLine productLoadingButton" />
      </div>
    </div>
  );
}
