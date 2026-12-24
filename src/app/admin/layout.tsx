import { AdminGate } from "@/components/layout/AdminGate";
import { AdminSidebar } from "@/components/layout/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminGate>
      <div className="flex">
        <AdminSidebar />
        <div className="flex-1 p-8">{children}</div>
      </div>
    </AdminGate>
  );
}
