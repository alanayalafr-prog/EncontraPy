import AdminDashboard from '@/components/AdminDashboard';

export const metadata = {
  title: { absolute: 'Admin | DirectorioPY' },
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return <AdminDashboard businesses={[]} />;
}
