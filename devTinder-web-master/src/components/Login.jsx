import axios from "axios";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { addUser } from "../utils/userSlice";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../utils/constants";
import validator from "validator";
import toast, { Toaster } from "react-hot-toast";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/20/solid";

const emptyErrorState = {
  firstNameErr: "",
  lastNameErr: "",
  emailIdErr: "",
  passwordErr: "",
  generalErr: "",
};

const Login = () => {
  const [isLogin, setIsLogin] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [emailId, setEmailId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(emptyErrorState);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const validateForm = () => {
    let isValid = true;
    const newError = { ...emptyErrorState };

    if (isForgotPassword) {
      if (!validator.isEmail(emailId)) {
        newError.emailIdErr = "Please enter a valid email address";
        isValid = false;
      }
      setError(newError);
      return isValid;
    }

    if (!isLogin) {
      if (!firstName) {
        newError.firstNameErr = "First name is required";
        isValid = false;
      }
      if (!lastName) {
        newError.lastNameErr = "Last name is required";
        isValid = false;
      }
    }

    if (!validator.isEmail(emailId)) {
      newError.emailIdErr = "Please enter a valid email address";
      isValid = false;
    }

    if (!password) {
      newError.passwordErr = "Password is required";
      isValid = false;
    } else if (password.length < 8) {
      newError.passwordErr = "Password should be at least 8 characters long";
      isValid = false;
    }

    setError(newError);
    return isValid;
  };

  const handleLogin = () => {
    if (!validateForm()) return;

    toast.promise(
      axios.post(BASE_URL + "/login", { emailId, password }, { withCredentials: true }),
      {
        loading: "Unlocking your account...",
        success: (response) => {
          dispatch(addUser(response.data.user));
          navigate("/home");
          return `Welcome back, ${response.data.user.firstName}`;
        },
        error: (err) => {
          const errorMsg = err?.response?.data?.message || "Something went wrong";
          setError((prevErr) => ({ ...prevErr, generalErr: errorMsg }));
          return `Login failed: ${errorMsg}`;
        },
      }
    );
  };

  const handleSignUp = () => {
    if (!validateForm()) return;

    toast.promise(
      axios.post(
        BASE_URL + "/signup",
        { firstName, lastName, emailId, password },
        { withCredentials: true }
      ),
      {
        loading: "Creating your membership...",
        success: (response) => {
          dispatch(addUser(response.data.data));
          navigate("/profile");
          return `Welcome, ${response.data.data.firstName}`;
        },
        error: (err) => {
          const errorMsg = err?.response?.data?.message || "Something went wrong";
          setError((prevErr) => ({ ...prevErr, generalErr: errorMsg }));
          return `Signup failed: ${errorMsg}`;
        },
      }
    );
  };

  const handleForgotPassword = () => {
    if (!validateForm()) return;

    toast.promise(
      axios.post(BASE_URL + "/forgot-password", { emailId }, { withCredentials: true }),
      {
        loading: "Sending reset link...",
        success: (response) => {
          setIsForgotPassword(false);
          setIsLogin(true);
          return response.data.message;
        },
        error: (err) => {
          const errorMsg = err?.response?.data?.message || "Something went wrong";
          setError((prevErr) => ({ ...prevErr, generalErr: errorMsg }));
          return errorMsg;
        },
      }
    );
  };

  return (
    <>
      <Toaster position="top-center" />

      <div className="px-4 py-8">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-[2.5rem] border border-[var(--line)] bg-[#2a1715]/80 p-8 sm:p-10">
            <p className="brand-kicker">Member Access</p>
            <h1 className="brand-title mt-4 text-5xl font-semibold leading-tight">
              {isForgotPassword
                ? "Reset your place in the circle."
                : isLogin
                ? "Return to CareerSynk."
                : "Step into CareerSynk."}
            </h1>
            <p className="mt-6 max-w-md leading-8 text-[var(--text-soft)]">
              A warmer developer network for talent discovery, premium conversations,
              and freelance momentum.
            </p>
          </section>

          <section className="brand-panel rounded-[2.5rem] p-8 sm:p-10">
            <div className="mb-8">
              <p className="brand-kicker">
                {isForgotPassword ? "Recovery" : isLogin ? "Welcome Back" : "New Membership"}
              </p>
              <h2 className="brand-title mt-3 text-4xl font-semibold text-[var(--text-main)]">
                {isForgotPassword
                  ? "Send a secure reset link"
                  : isLogin
                  ? "Open your workspace"
                  : "Create your profile"}
              </h2>
            </div>

            <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
              {!isLogin && !isForgotPassword && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-[var(--text-soft)]">First name</label>
                    <input
                      type="text"
                      className="w-full rounded-2xl border border-[var(--line)] bg-white/5 px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#d1a15f]"
                      placeholder="Ava"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                    {error.firstNameErr && <p className="mt-1 text-sm text-[#ffb8a2]">{error.firstNameErr}</p>}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-[var(--text-soft)]">Last name</label>
                    <input
                      type="text"
                      className="w-full rounded-2xl border border-[var(--line)] bg-white/5 px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#d1a15f]"
                      placeholder="Stone"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                    {error.lastNameErr && <p className="mt-1 text-sm text-[#ffb8a2]">{error.lastNameErr}</p>}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm text-[var(--text-soft)]">Email</label>
                <input
                  type="email"
                  className="w-full rounded-2xl border border-[var(--line)] bg-white/5 px-4 py-4 focus:outline-none focus:ring-2 focus:ring-[#d1a15f]"
                  placeholder="you@gmail.com"
                  value={emailId}
                  onChange={(e) => setEmailId(e.target.value)}
                />
                {error.emailIdErr && <p className="mt-1 text-sm text-[#ffb8a2]">{error.emailIdErr}</p>}
              </div>

              {!isForgotPassword && (
                <div className="relative">
                  <label className="mb-2 block text-sm text-[var(--text-soft)]">Password</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    className="w-full rounded-2xl border border-[var(--line)] bg-white/5 px-4 py-4 pr-12 focus:outline-none focus:ring-2 focus:ring-[#d1a15f]"
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-[3.45rem] text-[var(--text-soft)] hover:text-white"
                  >
                    {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                  </button>
                  {error.passwordErr && <p className="mt-1 text-sm text-[#ffb8a2]">{error.passwordErr}</p>}

                  {isLogin && (
                    <div className="mt-2 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setIsForgotPassword(true);
                          setError(emptyErrorState);
                        }}
                        className="text-sm text-[var(--accent)] transition hover:text-[var(--accent-glow)]"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}
                </div>
              )}

              {error.generalErr && (
                <p className="text-sm text-[#ffb8a2]">{error.generalErr}</p>
              )}

              <button
                onClick={isForgotPassword ? handleForgotPassword : isLogin ? handleLogin : handleSignUp}
                className="brand-button-primary w-full rounded-full px-6 py-4 text-sm font-extrabold uppercase tracking-[0.2em] transition hover:scale-[1.01]"
              >
                {isForgotPassword ? "Send Reset Link" : isLogin ? "Login" : "Create Account"}
              </button>
            </form>

            <div className="mt-7 text-sm text-[var(--text-soft)]">
              {isForgotPassword ? (
                <button
                  onClick={() => {
                    setIsForgotPassword(false);
                    setIsLogin(true);
                    setError(emptyErrorState);
                  }}
                  className="text-[var(--accent)] transition hover:text-[var(--accent-glow)]"
                >
                  Back to login
                </button>
              ) : isLogin ? (
                <>
                  Need an account?
                  <button
                    onClick={() => {
                      setIsLogin(false);
                      setError(emptyErrorState);
                    }}
                    className="ml-2 text-[var(--accent)] transition hover:text-[var(--accent-glow)]"
                  >
                    Join now
                  </button>
                </>
              ) : (
                <>
                  Already inside?
                  <button
                    onClick={() => {
                      setIsLogin(true);
                      setError(emptyErrorState);
                    }}
                    className="ml-2 text-[var(--accent)] transition hover:text-[var(--accent-glow)]"
                  >
                    Login
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

export default Login;
