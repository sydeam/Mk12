export default function FounderInstagramLink({ handle, href }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`@${handle} on Instagram (opens in a new tab)`}
      className="mt-1 inline-flex min-h-8 max-w-full items-center gap-2 rounded-sm text-sm font-semibold text-accent-text transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
    >
      <span className="min-w-0 [overflow-wrap:anywhere]">@{handle}</span>
      <span aria-hidden="true">↗</span>
    </a>
  );
}
