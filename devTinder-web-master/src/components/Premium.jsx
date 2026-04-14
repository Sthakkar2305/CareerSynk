/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from "react";
import { CheckIcon } from "@heroicons/react/20/solid";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../utils/constants";
import { addUser } from "../utils/userSlice";

const Premium = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((store) => store.user);
  const [loadingPlan, setLoadingPlan] = useState("");

  const premiumFeatures = useMemo(
    () => ({
      silver: [
        "Chat with other premium developers",
        "100 connection requests per day",
        "Blue verification tick",
        "3 months duration",
      ],
      gold: [
        "Chat with other premium developers",
        "Unlimited connection requests",
        "Blue verification tick",
        "6 months duration",
      ],
    }),
    []
  );

  useEffect(() => {
    if (!user) {
      return;
    }

    axios
      .get(`${BASE_URL}/premium/verify`, {
        withCredentials: true,
      })
      .then((response) => {
        dispatch(addUser(response.data.user));
      })
      .catch(() => {});
  }, [dispatch, user]);

  const handleBuyClick = async (membershipType) => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      setLoadingPlan(membershipType);
      const { data } = await axios.post(
        `${BASE_URL}/payment/create`,
        { membershipType },
        { withCredentials: true }
      );

      window.location.href = data.checkoutUrl;
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Payment failed");
    } finally {
      setLoadingPlan("");
    }
  };

  const formatExpirationDate = (date) => {
    if (!date) {
      return "N/A";
    }

    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-[85vh] px-6 py-16">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            {user?.isPremium ? "Your Premium Membership" : "Unlock Premium Features"}
          </h1>
          <p className="text-gray-400 mt-4">Elevate your CareerSynk experience.</p>
        </div>

        {user?.isPremium ? (
          <div className="max-w-lg mx-auto bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden">
            <div
              className={`p-8 text-white ${
                user.membershipType === "silver"
                  ? "bg-gradient-to-r from-gray-600 to-gray-800"
                  : "bg-gradient-to-r from-yellow-600 to-yellow-800"
              }`}
            >
              <span className="inline-block mb-4 px-3 py-1 text-xs font-semibold bg-black/30 rounded-full">
                Active Premium
              </span>

              <h2 className="text-2xl font-bold capitalize">
                {user.membershipType} Membership
              </h2>

              <p className="mt-3 text-sm opacity-90">
                Valid until{" "}
                <span className="font-semibold">
                  {formatExpirationDate(user.membershipExpiresAt)}
                </span>
              </p>
            </div>

            <div className="p-8 space-y-4">
              {premiumFeatures[user.membershipType].map((feature) => (
                <Feature key={feature} text={feature} />
              ))}
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-10">
            <PlanCard
              name="Silver"
              priceLabel="INR 300 / 3 Months"
              gradient="from-gray-600 to-gray-800"
              features={premiumFeatures.silver}
              loading={loadingPlan === "silver"}
              onSelect={() => handleBuyClick("silver")}
            />
            <PlanCard
              name="Gold"
              priceLabel="INR 700 / 6 Months"
              gradient="from-yellow-600 to-yellow-800"
              features={premiumFeatures.gold}
              loading={loadingPlan === "gold"}
              onSelect={() => handleBuyClick("gold")}
            />
          </div>
        )}
      </div>
    </div>
  );
};

const Feature = ({ text }) => (
  <div className="flex items-center gap-3">
    <CheckIcon className="w-5 h-5 text-green-400" />
    <span>{text}</span>
  </div>
);

const PlanCard = ({ name, priceLabel, gradient, features, loading, onSelect }) => (
  <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-xl hover:scale-105 transition duration-300 overflow-hidden">
    <div className={`bg-gradient-to-r ${gradient} p-8 text-white text-center`}>
      <h2 className="text-2xl font-bold">{name}</h2>
      <p className="mt-4 text-4xl font-extrabold">{priceLabel}</p>
    </div>

    <div className="p-8 space-y-4 text-sm">
      {features.map((feature) => (
        <Feature key={feature} text={feature} />
      ))}

      <button
        onClick={onSelect}
        disabled={loading}
        className="w-full mt-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-105 transition shadow-lg font-medium disabled:opacity-70 disabled:hover:scale-100"
      >
        {loading ? "Redirecting..." : `Get ${name} Plan`}
      </button>
    </div>
  </div>
);

export default Premium;
