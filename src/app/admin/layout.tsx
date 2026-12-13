import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ARGUS // ADMIN - Cámaras',
  description: 'Administración del listado de cámaras de monitoreo',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
