import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS = [
  { label: "Rooms & Beds", to: "/dashboard" },
  { label: "Patients", to: "/patients" },
  { label: "Staff", to: "/staff" },
  { label: "Appointments", to: "/appointments" },
];

const NavBar = () => {
  const { user, logout } = useAuth();
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-2xs">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {NAV_LINKS.map(({ label, to }) => (
            <NavLink
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-medium transition ${isActive ? "bg-blue-50 text-blue-600 font-semibold" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`
              }
              key={to}
              to={to}
              end={to === "/"}
            >
              {label}
            </NavLink>
          ))}
        </div>
        <div className="flex items-center gap-3 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full text-xs text-slate-700">
          {user && (
            <>
              {user?.username} (<span className="">{user?.role}</span>)
            </>
          )}
          <button
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-rose-600 border border-rose-200 hover:bg-rose-50 cursor-pointer"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </nav>
    </header>
  );
};

export default NavBar;
