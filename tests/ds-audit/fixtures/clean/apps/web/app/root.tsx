// href="#main" e comentário #abcdef não contam
export function Root() {
  return (
    <a href="#main" style={{ opacity: 0.5, zIndex: 2, padding: 'var(--space-4)', margin: 0 }}>
      ir
    </a>
  );
}
