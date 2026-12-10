/**
 * Reusable loading indicator for invoice fetching and saving states.
 * Supports inline, card, and full-screen overlay presentations.
 */
export default function LoadingState({
  label = "Loading...",
  description = "Please wait a moment",
  overlay = false,
  card = false,
  className = "",
}) {
  const classes = [
    "invoices-loading-state",
    card ? "detail-loading" : "",
    overlay ? "saving-loading-card" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <div
      className={classes}
      role={overlay ? "alertdialog" : "status"}
      aria-modal={overlay ? "true" : undefined}
      aria-live="polite"
      aria-busy="true"
    >
      <div className="loading-orbit" aria-hidden="true">
        <span className="loading-ring loading-ring-outer" />
        <span className="loading-ring loading-ring-inner" />
      </div>
      <h3>{label}</h3>
      {description && <p>{description}</p>}
    </div>
  );

  if (overlay) {
    return (
      <div className="saving-loading-backdrop" role="presentation">
        {content}
      </div>
    );
  }

  return content;
}
