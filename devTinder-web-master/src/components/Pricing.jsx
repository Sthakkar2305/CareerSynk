/* eslint-disable react/prop-types */
import { CheckIcon } from "@heroicons/react/20/solid";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const Pricing = () => {
  const user = useSelector((store) => store.user);
  const navigate = useNavigate();

  const handleRedirect = () => {
    navigate(user ? "/premium" : "/login");
  };

  return (
    <div className="min-h-[85vh] px-6 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Simple Transparent Pricing
          </h1>
          <p className="text-gray-400 mt-4">
            Choose a plan that fits your ambition.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          <PlanCard
            title="Silver Plan"
            priceLabel="INR 300 / 3 Months"
            accentClass="from-gray-600 to-gray-800"
            features={[
              "Chat with other premium developers",
              "100 connection requests per day",
              "Blue verification badge",
              "3 months duration",
            ]}
            buttonLabel="Choose Silver"
            onSelect={handleRedirect}
          />

          <PlanCard
            title="Gold Plan"
            priceLabel="INR 700 / 6 Months"
            accentClass="from-yellow-600 to-yellow-800"
            features={[
              "Chat with other premium developers",
              "Unlimited connection requests",
              "Blue verification badge",
              "6 months duration",
            ]}
            buttonLabel="Choose Gold"
            onSelect={handleRedirect}
            featured
          />
        </div>
      </div>
    </div>
  );
};

const PlanCard = ({
  title,
  priceLabel,
  accentClass,
  features,
  buttonLabel,
  onSelect,
  featured = false,
}) => (
  <div
    className={`relative bg-white/5 backdrop-blur-xl rounded-3xl shadow-xl hover:scale-105 transition duration-300 overflow-hidden ${
      featured ? "border-2 border-purple-500" : "border border-white/10"
    }`}
  >
    {featured && (
      <div className="absolute top-4 right-4 bg-gradient-to-r from-purple-500 to-pink-500 text-xs px-3 py-1 rounded-full font-semibold">
        Most Popular
      </div>
    )}

    <div className={`bg-gradient-to-r ${accentClass} p-8 text-white text-center`}>
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-4 text-4xl font-extrabold">{priceLabel}</p>
    </div>

    <div className="p-8 space-y-4 text-sm">
      {features.map((feature) => (
        <div key={feature} className="flex items-center gap-3">
          <CheckIcon className="w-5 h-5 text-green-400" />
          <span>{feature}</span>
        </div>
      ))}

      <button
        onClick={onSelect}
        className="w-full mt-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-105 transition shadow-lg font-medium"
      >
        {buttonLabel}
      </button>
    </div>
  </div>
);

export default Pricing;
