import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useDispatch, useSelector } from "react-redux";
import { addRequests, removeRequest } from "../utils/requestSlice";
import { useCallback, useEffect, useState } from "react";
import ShimmerConnections from "../utils/shimmer/ShimmerConnections";
import toast, { Toaster } from "react-hot-toast";
import { CheckBadgeIcon } from "@heroicons/react/20/solid";

const Requests = () => {
  const requests = useSelector((store) => store.requests);
  const [isLoading, setIsLoading] = useState(true);
  const [expandAllSkills, setExpandAllSkills] = useState(false);
  const dispatch = useDispatch();

  const reviewRequest = async (status, _id) => {
    const reviewPromise = axios.post(
      BASE_URL + "/request/review/" + status + "/" + _id,
      {},
      { withCredentials: true }
    );

    toast.promise(
      reviewPromise,
      {
        loading: "Processing...",
        success: () => {
          dispatch(removeRequest(_id));
          return `Request ${status} successfully!`;
        },
        error: (err) => {
          console.error("Error reviewing request:", err);
          return `Failed to ${status} request: ${
            err?.response?.data?.message || "Something went wrong"
          }`;
        },
      },
      {
        style: {
          borderRadius: "10px",
          background: "#333",
          color: "#fff",
        },
        success: {
          duration: 3000, 
        },
        error: {
          duration: 4000, 
        },
        position: "top-center",
      }
    );
  };

  const fetchRequests = useCallback(async () => {
    try {
      const response = await axios.get(BASE_URL + "/user/requests/received", {
        withCredentials: true,
      });
      dispatch(addRequests(response.data.data));
    } catch (error) {
      console.error("Failed to fetch requests", error);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  const toggleAllSkills = () => {
    setExpandAllSkills((prev) => !prev);
  };

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return (
  <>
    <Toaster position="top-right" />

    <div className="min-h-[85vh] px-6 py-16">

      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Connection Requests
        </h1>
        <p className="text-gray-400 mt-3">
          Review developers who want to connect with you.
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-8">

        {isLoading ? (
          <>
            <ShimmerConnections showButtons />
            <ShimmerConnections showButtons />
            <ShimmerConnections showButtons />
          </>
        ) : requests && requests.length > 0 ? (

          requests.map((request, index) => {
            // Safety Check: If the user data doesn't exist, don't render this broken card
            if (!request?.fromUserId) return null;

            return (
              <div
                key={index}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl hover:scale-[1.02] transition duration-300"
              >

                <div className="flex flex-col md:flex-row md:items-start gap-6">

                  {/* Avatar - ADDED OPTIONAL CHAINING HERE */}
                  <div className="flex justify-center md:justify-start">
                    <img
                      src={request.fromUserId?.photoUrl || "https://upload.wikimedia.org/wikipedia/commons/7/72/Default-welcomer.png"}
                      alt="Profile"
                      className="w-24 h-24 rounded-full object-cover border-2 border-purple-500"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1">

                    {/* Name - ADDED OPTIONAL CHAINING */}
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                      {request.fromUserId?.firstName || "Unknown User"}{" "}
                      {request.fromUserId?.lastName || ""}
                      {request.fromUserId?.isPremium && (
                        <CheckBadgeIcon className="w-5 h-5 text-blue-500" />
                      )}
                    </h2>

                    {/* Age / Gender - ADDED OPTIONAL CHAINING */}
                    <div className="text-gray-400 text-sm mt-1 capitalize">
                      {request.fromUserId?.age && (
                        <span>{request.fromUserId.age}, </span>
                      )}
                      {request.fromUserId?.gender && (
                        <span>{request.fromUserId.gender}</span>
                      )}
                    </div>

                    {/* Bio */}
                    <p className="text-gray-300 text-sm mt-3 line-clamp-2">
                      {request.fromUserId?.about || "No bio available"}
                    </p>

                    {/* Skills - ADDED SAFETY CHECK FOR ARRAY */}
                    {request.fromUserId?.skills && request.fromUserId.skills.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs text-gray-400 mb-2">Skills</p>

                        <ul
                          onClick={toggleAllSkills}
                          className="flex flex-wrap gap-2 cursor-pointer"
                        >
                          {(expandAllSkills
                            ? request.fromUserId.skills
                            : request.fromUserId.skills.slice(0, 3)
                          ).map((skill, skillIndex) => (
                            <li
                              key={skillIndex}
                              className="bg-white/10 border border-white/10 text-[10px] px-3 py-1 rounded-full"
                            >
                              {skill}
                            </li>
                          ))}

                          {request.fromUserId.skills.length > 3 &&
                            !expandAllSkills && (
                              <li className="text-[10px] text-gray-400 flex items-center">
                                +{request.fromUserId.skills.length - 3} more
                              </li>
                            )}
                        </ul>
                      </div>
                    )}

                    {/* Buttons */}
                    <div className="mt-6 flex gap-4">

                      <button
                        onClick={() =>
                          reviewRequest("rejected", request._id)
                        }
                        className="flex-1 py-2 rounded-xl bg-red-500/20 border border-red-500/40 hover:bg-red-500/30 transition text-red-400 font-medium text-sm"
                      >
                        Reject
                      </button>

                      <button
                        onClick={() =>
                          reviewRequest("accepted", request._id)
                        }
                        className="flex-1 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-105 transition shadow-md font-medium text-sm text-white"
                      >
                        Accept
                      </button>

                    </div>

                  </div>
                </div>
              </div>
            );
          })

        ) : (
          <div className="text-center text-gray-400 text-lg">
            No requests available
          </div>
        )}

      </div>
    </div>
  </>
);
};

export default Requests;
