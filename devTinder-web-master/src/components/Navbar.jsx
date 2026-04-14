import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { BASE_URL } from "../utils/constants";
import { removeUser } from "../utils/userSlice";

const brandName = "CareerSynk";

const Navbar = () => {
  const user = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 28);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await toast.promise(
        axios.post(BASE_URL + "/logout", {}, { withCredentials: true }),
        {
          loading: "Logging out...",
          success: "Logged out successfully",
          error: "Logout failed",
        }
      );

      dispatch(removeUser());
      navigate("/");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <Toaster position="top-center" />

      <nav
        className={`relative z-50 px-4 pt-4 transition-all duration-300 ${
          isSticky ? "sticky top-0" : ""
        }`}
      >
        <div className="brand-panel mx-auto max-w-7xl rounded-[2rem] px-6 py-4">
          <div className="flex items-center justify-between gap-6">
            <Link to="/" className="min-w-fit">
              <p className="brand-kicker">Developer Society</p>
              <h1 className="brand-title text-3xl font-semibold text-[var(--text-main)]">
                {brandName}
              </h1>
            </Link>

            <div className="hidden md:flex items-center gap-8 text-sm text-[var(--text-soft)]">
              <Link to="/" className="hover:text-[var(--accent-glow)] transition">
                Home
              </Link>
              {user && (
                <Link to="/feed" className="hover:text-[var(--accent-glow)] transition">
                  Discover
                </Link>
              )}
              {user && (
                <Link to="/freelance" className="hover:text-[var(--accent-glow)] transition">
                  Freelance
                </Link>
              )}
              <Link to="/about" className="hover:text-[var(--accent-glow)] transition">
                Story
              </Link>
              <Link to="/premium" className="hover:text-[var(--accent-glow)] transition">
                Membership
              </Link>
            </div>

            <div className="hidden md:flex items-center gap-3">
              {!user && (
                <Link
                  to="/login"
                  className="brand-button-primary rounded-full px-5 py-3 text-sm font-bold transition hover:scale-[1.02]"
                >
                  Enter CareerSynk
                </Link>
              )}

              {user && (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen((prev) => !prev)}
                    className="flex items-center gap-3 rounded-full border border-[var(--line)] bg-white/5 px-3 py-2"
                  >
                    <img
                      src={user.photoUrl}
                      alt="user"
                      className="h-10 w-10 rounded-full object-cover border border-[var(--line)]"
                    />
                    <div className="text-left">
                      <p className="text-xs uppercase tracking-[0.24em] text-[var(--accent)]">
                        Signed In
                      </p>
                      <p className="text-sm font-semibold text-[var(--text-main)]">
                        {user.firstName}
                      </p>
                    </div>
                  </button>

                  {dropdownOpen && (
                    <div className="brand-panel absolute right-0 mt-3 w-56 overflow-hidden rounded-3xl">
                      {[
                        { to: "/profile", label: "Profile" },
                        { to: "/connections", label: "Connections" },
                        { to: "/freelance", label: "Freelance" },
                        { to: "/requests", label: "Requests" },
                        { to: "/premium", label: "Membership" },
                      ].map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="block px-5 py-3 text-sm text-[var(--text-soft)] transition hover:bg-white/10 hover:text-white"
                          onClick={() => setDropdownOpen(false)}
                        >
                          {item.label}
                        </Link>
                      ))}

                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-5 py-3 text-sm text-[#ffcab7] transition hover:bg-white/10"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="md:hidden">
              <button
                onClick={() => setMobileOpen((prev) => !prev)}
                className="rounded-full border border-[var(--line)] p-2 text-[var(--text-main)]"
              >
                {mobileOpen ? (
                  <XMarkIcon className="w-6 h-6" />
                ) : (
                  <Bars3Icon className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <div className="mt-5 space-y-3 border-t border-[var(--line)] pt-5 md:hidden">
              {[
                { to: "/", label: "Home" },
                ...(user ? [{ to: "/feed", label: "Discover" }] : []),
                ...(user ? [{ to: "/freelance", label: "Freelance" }] : []),
                { to: "/about", label: "Story" },
                { to: "/premium", label: "Membership" },
                ...(user
                  ? [
                      { to: "/profile", label: "Profile" },
                      { to: "/connections", label: "Connections" },
                      { to: "/requests", label: "Requests" },
                    ]
                  : [{ to: "/login", label: "Enter CareerSynk" }]),
              ].map((item) => (
                <Link
                  key={item.to + item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-2xl border border-[var(--line)] bg-white/5 px-4 py-3 text-[var(--text-soft)]"
                >
                  {item.label}
                </Link>
              ))}

              {user && (
                <button
                  onClick={handleLogout}
                  className="w-full rounded-2xl border border-[var(--line)] bg-white/5 px-4 py-3 text-left text-[#ffcab7]"
                >
                  Logout
                </button>
              )}
            </div>
          )}
        </div>
      </nav>
    </>
  );
};

export default Navbar;
