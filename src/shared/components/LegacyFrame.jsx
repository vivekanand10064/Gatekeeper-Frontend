/**
 * Hosts an existing static page inside the React shell.
 * Used until the page is rewritten as React components.
 */
export default function LegacyFrame({ src, title }) {
  return (
    <main className="legacy-page" aria-label={title}>
      <iframe title={title} src={src} />
    </main>
  );
}
