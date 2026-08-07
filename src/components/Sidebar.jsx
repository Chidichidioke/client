import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/", label: "Dashboard", end: true, icon: HomeIcon },
  { to: "/invoices", label: "Invoices", icon: InvoicesIcon },
  { to: "/invoices/new", label: "New Invoice", icon: NewInvoiceIcon },
  { to: "/companies", label: "Company Profiles", icon: CompaniesIcon },
];

const COLLAPSED_KEY = "ig_sidebar_collapsed";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Desktop: collapsed (icon-only) vs expanded. Persisted across visits.
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem(COLLAPSED_KEY) === "1";
  });
  // Mobile: off-canvas drawer open/closed.
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(COLLAPSED_KEY, collapsed ? "1" : "0");
  }, [collapsed]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-slate-800 text-white"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden sticky top-0 z-40 flex h-14 items-center justify-between bg-slate-900 px-4 text-white print:hidden">
        <div className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-brand-500" />
          Invoice Generator
        </div>
        <button
          className="rounded p-2 hover:bg-slate-800"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <MenuIcon />
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 md:hidden print:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar (drawer on mobile, fixed rail on desktop) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen flex-col bg-slate-900 text-white transition-transform duration-200 ease-in-out print:hidden
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0 md:sticky md:top-0
          ${collapsed ? "md:w-20" : "md:w-64"}
          w-64`}
      >
        {/* Brand row */}
        <div
          className={`flex h-14 items-center gap-2 px-4 ${collapsed ? "md:justify-center md:px-0" : ""}`}
        >
          <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500" />
          <span
            className={`font-semibold tracking-tight ${collapsed ? "md:hidden" : ""}`}
          >
            Invoice Generator
          </span>
          <button
            className="ml-auto rounded p-1 hover:bg-slate-800 md:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-2">
          {links.map((l) => {
            const Icon = l.icon;
            return (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                onClick={() => setMobileOpen(false)}
                className={linkClass}
                title={collapsed ? l.label : undefined}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${collapsed ? "md:mx-auto" : ""}`}
                />
                <span className={collapsed ? "md:hidden" : ""}>{l.label}</span>

                {/* Tooltip shown only when collapsed on desktop */}
                {collapsed && (
                  <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 hidden -translate-y-1/2 whitespace-nowrap rounded-md bg-slate-800 px-2 py-1 text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 md:block">
                    {l.label}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* User + logout */}
        <div className="border-t border-slate-800 p-2">
          <div
            className={`flex items-center gap-3 rounded-md px-3 py-2 ${collapsed ? "md:justify-center md:px-0" : ""}`}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-700 text-xs font-semibold uppercase">
              {user?.name?.[0] || "?"}
            </span>
            <span
              className={`min-w-0 flex-1 truncate text-sm text-slate-300 ${collapsed ? "md:hidden" : ""}`}
            >
              {user?.name}
            </span>
          </div>
          <button
            onClick={handleLogout}
            title={collapsed ? "Log out" : undefined}
            className={`group relative mt-1 flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white ${
              collapsed ? "md:justify-center md:px-0" : ""
            }`}
          >
            <LogoutIcon
              className={`h-5 w-5 shrink-0 ${collapsed ? "md:mx-auto" : ""}`}
            />
            <span className={collapsed ? "md:hidden" : ""}>Log out</span>
            {collapsed && (
              <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 hidden -translate-y-1/2 whitespace-nowrap rounded-md bg-slate-800 px-2 py-1 text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 md:block">
                Log out
              </span>
            )}
          </button>

          {/* Collapse toggle - desktop only */}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="mt-1 hidden w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white md:flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronIcon collapsed={collapsed} />
            <span className={collapsed ? "md:hidden" : ""}>Collapse</span>
          </button>
        </div>
      </aside>
    </>
  );
}

/* ---- Icons (inline SVG, no external deps) ---- */

function HomeIcon(props) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M3 11.5 12 4l9 7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InvoicesIcon(props) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M7 3h10a1 1 0 0 1 1 1v16l-3-2-2 2-2-2-2 2-3-2V4a1 1 0 0 1 1-1Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M9 8h6M9 12h6" strokeLinecap="round" />
    </svg>
  );
}

function NewInvoiceIcon(props) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M13 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9l-5-6Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M13 3v6h5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 17h5M12 14.5v5" strokeLinecap="round" />
    </svg>
  );
}

function CompaniesIcon(props) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 10h5a1 1 0 0 1 1 1v10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M7 8h2M7 12h2M7 16h2M17 14h1M17 18h1" strokeLinecap="round" />
    </svg>
  );
}

function LogoutIcon(props) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 17l5-5-5-5M21 12H9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
    </svg>
  );
}

function ChevronIcon({ collapsed }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={`transition-transform ${collapsed ? "rotate-180" : ""}`}
    >
      <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
