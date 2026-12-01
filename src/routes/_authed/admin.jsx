import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/admin")({
  ssr: false,
  component: AdminLayout,
});

function AdminLayout() {
  const { user } = Route.useRouteContext();
  const { logout } = useAuth();

  if (user?.role !== "admin") {
    return (
      <div dir="rtl" className="grid min-h-screen place-items-center bg-surface p-6">
        <div className="monolith w-full max-w-md p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber-500/10 text-amber-600">
            <ShieldAlert className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-xl font-extrabold">لوحة التحكم للمسؤولين فقط</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            حسابك مسجل لكنه لا يملك صلاحية الإدارة. اطلب من مالك المتجر ترقية حسابك إلى مسؤول من صفحة مستخدمي التطبيق.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <Button asChild className="rounded-full font-bold">
              <Link to="/">العودة للمتجر</Link>
            </Button>
            <Button variant="outline" className="rounded-full font-bold" onClick={() => logout()}>
              تسجيل الخروج
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <AdminShell user={user} />;
}

export function AdminOutlet() {
  return <Outlet />;
}