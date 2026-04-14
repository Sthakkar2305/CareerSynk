import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../utils/constants";
import toast, { Toaster } from "react-hot-toast";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/20/solid";

const ResetPassword = () => {
  const { token } = useParams(); // Grabs the token from the URL
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError("Password should be at least 8 characters long.");
      return;
    }
    setError("");

    const resetPromise = axios.post(
      `${BASE_URL}/reset-password/${token}`,
      { newPassword },
      { withCredentials: true }
    );

    toast.promise(
      resetPromise,
      {
        loading: "Resetting password...",
        success: (response) => {
          setTimeout(() => navigate("/login"), 2000); // Redirect to login after 2 seconds
          return response.data.message;
        },
        error: (err) => {
          return err?.response?.data?.message || "Something went wrong";
        },
      },
      {
        style: { borderRadius: "10px", background: "#333", color: "#fff" },
      }
    );
  };

  return (
    <>
      <Toaster />
      <div className="min-h-[85vh] flex items-center justify-center px-6">
        <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Set New Password
            </h2>
            <p className="text-gray-400 mt-2 text-sm">
              Please enter your new secure password below. Reset links expire in 5 minutes.
            </p>
          </div>

          <form onSubmit={handleResetPassword} className="space-y-6">
            <div className="relative">
              <label className="text-sm text-gray-400 block mb-2">New Password</label>
              <input
                type={showPassword ? "text" : "password"}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 focus:ring-2 focus:ring-purple-500 focus:outline-none transition pr-12 text-white"
                placeholder="Minimum 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[38px] text-gray-400 hover:text-white transition"
              >
                {showPassword ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
              </button>
            </div>

            {error && <p className="text-red-400 text-sm text-center">{error}</p>}

            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-105 transition duration-300 shadow-lg font-semibold text-white"
            >
              Update Password
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default ResetPassword;
