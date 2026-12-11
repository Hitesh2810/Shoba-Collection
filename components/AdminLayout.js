import Link from "next/link";
import { Grid2x2, Images, LogOut, Tag, Upload } from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/admin/dashboard", icon: Grid2x2 },
  { name: "Upload Images", href: "/admin/dashboard/upload", icon: Upload },
  { name: "Manage Images", href: "/admin/dashboard/images", icon: Images },
  { name: "Categories", href: "/admin/dashboard/categories", icon: Tag },
];

export default function AdminLayout({ children, activeItem = "Dashboard", heading, subheading }) {
  return (
    <div className="min-h-screen bg-[#fffdf8] text-[#292522]">
      <div className="mx-auto flex max-w-[1600px] gap-6 p-4 lg:p-6">
        <aside className="hidden w-72 shrink-0 rounded-[30px] border border-[#f0dcc0] bg-[linear-gradient(180deg,#fff7eb,#fffdf8)] p-5 lg:block">
          <div className="mb-8 flex items-center gap-3 px-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#f8dde5] via-[#fff7eb] to-[#d4af66] shadow-sm">
              <span className="text-sm font-semibold tracking-[0.2em] text-[#37413f]">A</span>
            </div>
            <div>
              <p className="text-sm font-semibold tracking-[0.2em]">AURELIA</p>
              <p className="text-[10px] uppercase tracking-[0.35em] text-[#7a5e36]">admin</p>
            </div>
          </div>

          <nav className="space-y-2">
            {navItems.map(({ name, href, icon: Icon }) => {
              const isActive = name === activeItem;
              return (
                <Link
                  key={name}
                  href={href}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-[#fff1d7] text-[#292522] shadow-sm"
                      : "text-[#5c544d] hover:bg-white hover:text-[#292522]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {name}
                </Link>
              );
            })}
          </nav>

          <form action="/api/admin/logout" method="POST" className="mt-8 border-t border-[#f0dcc0] pt-6">
            <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#f0dcc0] bg-white px-3 py-2.5 text-sm font-medium text-[#5c544d] hover:bg-[#fffaf3]">
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </form>
        </aside>

        <main className="flex-1">
          <header className="mb-6 flex items-center justify-between rounded-[28px] border border-[#f0dcc0] bg-white/90 p-4 shadow-[0_16px_40px_rgba(45,37,27,0.06)]">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#7a5e36]">Admin Portal</p>
              <h1 className="mt-2 text-2xl font-semibold text-[#292522]">{heading}</h1>
              {subheading ? <p className="mt-1 text-sm text-[#5c544d]">{subheading}</p> : null}
            </div>
            <form action="/api/admin/logout" method="POST" className="lg:hidden">
              <button type="submit" className="rounded-full border border-[#f0dcc0] bg-[#fff7eb] px-4 py-2 text-sm font-medium text-[#5c544d]">
                Logout
              </button>
            </form>
          </header>

          {children}
        </main>
      </div>
    </div>
  );
}
