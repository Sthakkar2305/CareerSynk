import { Outlet, useNavigate, useLocation, matchPath } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ChatBot from "./ChatBot";
import { BASE_URL } from "../utils/constants";
import { addUser } from "../utils/userSlice";

const PUBLIC_ROUTE_PATTERNS = [
  "/",
  "/about",
  "/login",
  "/pricing",
  "/premium",
  "/payment-success",
  "/reset-password/:token",
];

const PROTECTED_ROUTE_PATTERNS = [
  "/home",
  "/feed",
  "/profile",
  "/connections",
  "/requests",
  "/freelance",
  "/chat/:targetUserId",
];

const matchesRoutePattern = (pathname, patterns) =>
  patterns.some((pattern) =>
    pattern === pathname || matchPath({ path: pattern, end: true }, pathname)
  );

const Body = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((store) => store.user);

  useEffect(() => {
    if (user) {
      return;
    }

    const fetchUser = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/profile/view`, {
          withCredentials: true,
        });

        dispatch(addUser(res.data.user));
      } catch (err) {
        const isProtectedRoute = matchesRoutePattern(
          location.pathname,
          PROTECTED_ROUTE_PATTERNS
        );
        const isPublicRoute = matchesRoutePattern(location.pathname, PUBLIC_ROUTE_PATTERNS);

        if (!isPublicRoute && isProtectedRoute && err.response?.status === 401) {
          navigate("/login");
        }
      }
    };

    fetchUser();
  }, [dispatch, location.pathname, navigate, user]);

  return (
    <div className="brand-shell brand-grid-line min-h-screen">
      <div className="relative z-10 min-h-screen flex flex-col text-[var(--text-main)]">
        <Navbar />
        <main className="flex-grow px-0">
          <Outlet />
        </main>
        <Footer />
        {location.pathname !== "/connections" && <ChatBot />}
      </div>
    </div>
  );
};

export default Body;
