export default function ThemeToggle({ theme, onToggle, className = 'theme-toggle theme-toggle--inline' }) {
  const isDark = theme === 'dark';
  return (
    <button
      className={className}
      onClick={onToggle}
      aria-label={isDark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
      title={isDark ? 'Tema terang' : 'Tema gelap'}
    >
      {isDark ? '☀️ Terang' : '🌙 Gelap'}
    </button>
  );
}
