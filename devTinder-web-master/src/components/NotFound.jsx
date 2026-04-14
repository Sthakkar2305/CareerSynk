import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="min-h-[85vh] flex items-center justify-center px-6">
      <div className="max-w-xl w-full text-center bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-12 shadow-2xl">
        <p className="text-sm uppercase tracking-[0.3em] text-gray-400">404</p>
        <h1 className="mt-4 text-4xl font-bold">Page not found</h1>
        <p className="mt-4 text-gray-400">
          The route you entered does not exist. Check the URL or go back to a known page.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            to="/"
            className="px-6 py-3 rounded-xl bg-white text-black font-semibold hover:scale-105 transition"
          >
            Go Home
          </Link>
          <Link
            to="/login"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 font-semibold hover:scale-105 transition"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
