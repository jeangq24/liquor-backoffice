import { useState } from 'react';
import { Sidebar, type NavModule } from '@/components/organisms/Sidebar';
import { TopBar } from '@/components/organisms/TopBar';

export type { NavModule };

export interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
  modules: NavModule[];
}

export function AdminLayout({ children, title, modules }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar - fixed width, full height */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        modules={modules}
      />

      {/* Main content area - fills remaining space */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top bar */}
        <TopBar
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          title={title}
        />

        {/* Page content - scrollable */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
