import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "./NavBar.module.css";

const NAV_LINKS = [
  { label: "Rooms & Beds", to: "/dashboard" },
  { label: "Patients", to: "/patients" },
  { label: "Staff", to: "/staff" },
  { label: "Appointments", to: "/appointments" },
];

const NavBar = () => {
  const { user, logout } = useAuth();
  return (
    <header className={styles.navbar}>
      <nav className={styles["navbar-links"]}>
        {NAV_LINKS.map(({ label, to }) => (
          <NavLink
            className={styles["nav-link"]}
            key={to}
            to={to}
            end={to === "/"}
          >
            {label}
          </NavLink>
        ))}
        <div className={styles['navbar-actions']}>
            { user && <>user?.username {" "} (<span className={styles['role-tag']}>{user?.role}</span>)</>}
          <button className={styles['logout-btn']} onClick={logout}>Logout</button>
        </div>
      </nav>
    </header>
  );
};

export default NavBar;
