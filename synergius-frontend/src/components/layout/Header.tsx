import { Bell, Search } from 'lucide-react';
import { MobileMenuButton } from './Sidebar';

interface HeaderProps {
  onMenuOpen: () => void;
  pageTitle: string;
  breadcrumb?: string[];
}

export function Header({ onMenuOpen, pageTitle, breadcrumb = [] }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 sm:px-6 py-3.5">
      <div className="flex items-center gap-4">
        <MobileMenuButton onClick={onMenuOpen} />

        {/* Page title */}
        <div className="flex-1 min-w-0">
          {breadcrumb.length > 0 && (
            <p className="text-xs text-gray-400 mb-0.5">
              {breadcrumb.join(' › ')}
            </p>
          )}
          <h1 className="text-lg font-semibold text-gray-900 truncate">{pageTitle}</h1>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Search shortcut (non-functional, visual only) */}
          <button className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-400 hover:border-violet-300 hover:text-gray-600 transition-colors">
            <Search className="w-4 h-4" />
            <span className="text-xs">Quick search</span>
            <span className="text-xs bg-gray-100 px-1.5 py-0.5 rounded font-mono">⌘K</span>
          </button>

          {/* Notifications */}
          <button className="relative p-2 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors">
            <Bell className="w-5 h-5 text-gray-500" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-violet-600 ring-2 ring-white" />
          </button>
        </div>
      </div>
    </header>
  );
}
