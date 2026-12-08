
type DashboardSidebarProps = {
  email: string;
  activeSection: string;
  sidebarOpen: boolean;
  onNavigate: (id: string) => void;
  onClose: () => void;
  onLogout: () => void;
};

const navItems = [
  { id: "overview", label: "Overview", icon: "▦" },
  { id: "orders", label: "Orders", icon: "▤" },
  { id: "reservations", label: "Reservations", icon: "▣" },
  { id: "menu", label: "Menu Management", icon: "☷" },
  { id: "settings", label: "Restaurant Settings", icon: "⚙" },
];

export default function DashboardSidebar({
  email,
  activeSection,
  sidebarOpen,
  onNavigate,
  onClose,
  onLogout,
}: DashboardSidebarProps) {
  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 shrink-0 flex-col overflow-y-auto bg-[#1c2a22] text-white shadow-xl transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="shrink-0 border-b border-white/10 px-6 py-7">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#d6b77a]">
            Saffron & Sage
          </p>
          <h1 className="mt-2 text-xl font-semibold tracking-tight">
            Admin Panel
          </h1>
          <p className="mt-1 text-xs text-white/45">
            Restaurant management
          </p>
        </div>

        <div className="px-5 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
            Workspace
          </p>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={
                  activeSection === item.id ? "page" : undefined
                }
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                  activeSection === item.id
                    ? "bg-[#d6b77a] text-[#1c2a22] shadow-sm"
                    : "text-white/65 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="w-6 text-center text-base">
                  {item.icon}
                </span>
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-7 border-t border-white/10 px-5 pt-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
            Account
          </p>

          <a
            href="/admin/staff"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/65 transition hover:bg-white/5 hover:text-white"
          >
            <span className="w-6 text-center">♙</span>
            Manage Employees
          </a>

          <a
            href="/admin/password"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/65 transition hover:bg-white/5 hover:text-white"
          >
            <span className="w-6 text-center">⚿</span>
            Change Password
          </a>

          <a
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/65 transition hover:bg-white/5 hover:text-white"
          >
            <span className="w-6 text-center">↗</span>
            View Website
          </a>
        </div>

        <div className="mt-auto shrink-0 border-t border-white/10 p-5">
          <div className="mb-4 rounded-xl bg-white/5 p-3">
            <p className="text-[10px] uppercase tracking-wider text-white/40">
              Signed in as
            </p>

            <p className="mt-1 break-all text-xs font-medium text-white/85">
              {email}
            </p>

            <span className="mt-2 inline-flex rounded-full bg-green-400/10 px-2.5 py-1 text-[10px] font-semibold text-green-300">
              Administrator
            </span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full rounded-xl border border-red-300/20 px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-400/10"
          >
            Sign Out
          </button>

          <p className="mt-4 text-center text-[10px] text-white/30">
            Saffron & Sage · Admin
          </p>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}
    </>
  );
}
