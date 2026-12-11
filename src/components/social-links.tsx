export function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TikTokIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M14.2 3c.4 2.5 1.9 4.3 4.3 4.6v2.6c-1.5-.1-2.8-.6-4-1.4v6.7c0 3.3-2.6 5.9-5.9 5.9S2.7 18.8 2.7 15.5c0-3.2 2.5-5.8 5.7-5.9v2.7c-1.7.1-3 1.5-3 3.2 0 1.8 1.4 3.2 3.2 3.2s3.2-1.4 3.2-3.2V3h2.4Z" />
    </svg>
  );
}

export function SocialLinks({
  instagramUrl,
  tiktokUrl,
  instagramLabel,
  tiktokLabel,
  className = "",
  labelled = false,
}: {
  instagramUrl?: string;
  tiktokUrl?: string;
  instagramLabel: string;
  tiktokLabel: string;
  className?: string;
  labelled?: boolean;
}) {
  if (!instagramUrl && !tiktokUrl) return null;
  const item = labelled
    ? "inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.16em] hover:text-accent"
    : "icon-btn";
  return (
    <div className={`flex items-center gap-5 ${className}`}>
      {instagramUrl ? (
        <a href={instagramUrl} target="_blank" rel="noreferrer" aria-label={instagramLabel} className={item}>
          <InstagramIcon />
          {labelled ? <span>{instagramLabel}</span> : null}
        </a>
      ) : null}
      {tiktokUrl ? (
        <a href={tiktokUrl} target="_blank" rel="noreferrer" aria-label={tiktokLabel} className={item}>
          <TikTokIcon />
          {labelled ? <span>{tiktokLabel}</span> : null}
        </a>
      ) : null}
    </div>
  );
}
