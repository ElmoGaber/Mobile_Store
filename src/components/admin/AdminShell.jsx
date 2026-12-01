import { Link, Outlet, useRouter } from "@tanstack/react-router";
import { ExternalLink, LayoutDashboard, LogOut, Package, Percent, Store, Tags } from "lucide-react";
import { BrandMark } from "@/components/site/SiteHeader";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";

const NAV = [
  { to: "/admin", label: "نظرة عامة", icon: LayoutDashboard, exact: true },
  { to: "/admin/products", label: "المنتجات", icon: Package },
  { to: "/admin/offers", label: "العروض", icon: Percent },
  { to: "/admin/branches", label: "الفروع والمخزون", icon: Store },
  { to: "/admin/catalog", label: "التصنيفات والماركات", icon: Tags },
];

export default function AdminShell({ user }) {
  const { logout } = useAuth();
  const router = useRouter();

  return (
    <div dir="rtl" className="min-h-screen bg-surface">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col lg:flex-row">
        <aside className="border-b border-border/70 bg-card lg:min-h-screen lg:w-[248px] lg:shrink-0 lg:border-b-0 lg:border-e">
          <div className="flex items-center justify-between gap-3 px-5 py-4">
            <Link to="/admin" className="flex items-center gap-2.5">
              <BrandMark className="h-9 w-9" />
              <span className="leading-none">
                <span className="block text-sm font-extrabold">لوحة التحكم</span>
                <span className="mt-1 block text-[10px] font-semibold tracking-[0.18em] text-muted-foreground">
                  MADAR TECH
                </span>
              </span>
            </Link>
            <Link to="/" className="text-muted-foreground hover:text-primary" aria-label="زيارة المتجر">
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>

          <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:pb-6">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.exact }}
                className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-bold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary" }}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden border-t border-border/70 px-4 py-4 lg:block">
            <p className="text-[11px] font-bold text-muted-foreground">مسجل الدخول</p>
            <p className="mt-0.5 truncate text-xs font-extrabold">{user?.full_name || user?.email}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full rounded-full text-xs font-bold"
              onClick={async () => {
                await logout();
                router.navigate({ to: "/" });
              }}
            >
              <LogOut className="me-1.5 h-3.5 w-3.5" />
              تسجيل الخروج
            </Button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}