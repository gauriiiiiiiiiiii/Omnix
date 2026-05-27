interface ModuleIconProps {
  name: string;
}

export function ModuleIcon({ name }: ModuleIconProps) {
  switch (name.toLowerCase()) {
    case 'tasks':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m4 12 5 5L20 6" />
        </svg>
      );
    case 'notes':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 3.5h10a2 2 0 0 1 2 2v13l-3-2.2-4 2.2-4-2.2-3 2.2v-13a2 2 0 0 1 2-2Z" />
          <path d="M9 8h6M9 11.5h6" />
        </svg>
      );
    case 'weather':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7.3 18.5h9a4.2 4.2 0 0 0 0-8.4 5.3 5.3 0 0 0-10-1.2A4.8 4.8 0 0 0 7.3 18.5Z" />
        </svg>
      );
    case 'analytics':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 20h16M7 17V9h3v8M12 17V4h3v13M17 17v-6h3v6" />
        </svg>
      );
    case 'calendar':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 5.5h14v14H5zM8 3.5v4M16 3.5v4M5 10h14" />
        </svg>
      );
    case 'automation':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3" />
          <circle cx="12" cy="12" r="3.5" />
        </svg>
      );
    case 'admin':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3.5 19 7v5.2c0 4-3 6.8-7 8.3-4-1.5-7-4.3-7-8.3V7l7-3.5Z" />
          <path d="M9.5 12 11 13.5l3.5-4" />
        </svg>
      );
    default:
      return null;
  }
}
