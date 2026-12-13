import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CHECKY // ADMIN - Cámaras',
  description: 'Administración del listado de cámaras de monitoreo',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
