import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { addUser } from "../utils/userSlice";
import { BASE_URL } from "../utils/constants";

const PaymentSuccess = () => {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    if (!sessionId) {
      navigate("/premium");
      return;
    }

    axios
      .post(
        `${BASE_URL}/payment/verify-session`,
        { sessionId },
        { withCredentials: true }
      )
      .then((res) => {
        dispatch(addUser(res.data.user));
        toast.success("Premium unlocked successfully");
        setTimeout(() => {
          navigate("/home");
        }, 1500);
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || "Unable to verify payment");
        navigate("/premium");
      });
  }, [dispatch, navigate, sessionId]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <h1 className="text-3xl font-bold">Verifying payment...</h1>
    </div>
  );
};

export default PaymentSuccess;
