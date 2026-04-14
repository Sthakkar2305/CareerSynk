import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addConnections } from "../utils/connectionSlice";
import ShimmerConnections from "../utils/shimmer/ShimmerConnections";
import { useState } from "react";
import { ArrowDownTrayIcon, CheckBadgeIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";

const Connections = () => {
  const connections = useSelector((store) => store.connection);
  const user = useSelector((store) => store.user);
  const [isLoading, setIsLoading] = useState(true);
  const [expandAllSkills, setExpandAllSkills] = useState(false);

  const dispatch = useDispatch();

  const fetchConnections = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(BASE_URL + "/user/connections", {
        withCredentials: true,
      });
      dispatch(addConnections(response.data.data));
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching connections:", error);
      setIsLoading(false);
    }
  }, [dispatch]);

  const toggleAllSkills = () => {
    setExpandAllSkills((prev) => !prev);
  };

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  const canChat = (connection) => {
    return user?.isPremium && connection?.isPremium;
  };

  const safeConnections = (connections || []).filter(
    (connection) => connection && connection._id
  );

  return (
    <div className="min-h-[80vh] px-6">
      <div className="text-center mt-6 mb-10">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Your Connections
        </h1>
        <p className="text-gray-400 mt-2">
          Collaborate with developers who matched your vibe.
        </p>
      </div>

      <div className="mx-auto w-full max-w-5xl space-y-8">
        {isLoading ? (
          <>
            <ShimmerConnections />
            <ShimmerConnections />
            <ShimmerConnections />
          </>
        ) : safeConnections.length > 0 ? (
          safeConnections.map((connection, index) => (
            <div
              key={connection._id || index}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl hover:shadow-2xl transition duration-300"
            >
              <div className="flex flex-col md:flex-row gap-6">

                {/* Profile Image */}
                <div className="flex justify-center md:justify-start">
                  <img
                    src={connection.photoUrl}
                    alt="Profile"
                    className="w-28 h-28 rounded-full object-cover border-2 border-white/20"
                  />
                </div>

                {/* Info Section */}
                <div className="flex-1 flex flex-col justify-between space-y-4">

                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <h2 className="text-2xl font-semibold">
                        {connection.firstName} {connection.lastName}
                      </h2>

                      {connection?.isPremium && (
                        <CheckBadgeIcon className="w-6 h-6 text-blue-400" />
                      )}
                    </div>

                    {(connection.age || connection.gender) && (
                      <p className="text-sm text-gray-400 mt-1">
                        {connection.age ? connection.age : ""}
                        {connection.age && connection.gender ? ", " : ""}
                        {connection.gender ? connection.gender : ""}
                      </p>
                    )}

                    {connection.about && (
                      <p className="text-gray-300 mt-3 leading-relaxed">
                        {connection.about}
                      </p>
                    )}
                  </div>

                  {connection.skills && connection.skills.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-400 mb-2">
                        Skills
                      </h3>

                      <div
                        className="flex flex-wrap gap-2 cursor-pointer"
                        onClick={toggleAllSkills}
                      >
                        {(expandAllSkills
                          ? connection.skills
                          : connection.skills.slice(0, 4)
                        ).map((skill, skillIndex) => (
                          <span
                            key={skillIndex}
                            className="px-3 py-1 text-xs rounded-full bg-white/10 border border-white/10 hover:bg-white/20 transition"
                          >
                            {skill}
                          </span>
                        ))}

                        {connection.skills.length > 4 && !expandAllSkills && (
                          <span className="px-3 py-1 text-xs rounded-full bg-white/10 border border-white/10">
                            +{connection.skills.length - 4}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3 pt-2">
                    {canChat(connection) ? (
                      <Link
                        to={"/chat/" + connection._id}
                        className="w-full md:w-fit"
                      >
                        <button className="mt-3 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-105 transition duration-300 shadow-lg text-white font-medium">
                          Start Chat
                        </button>
                      </Link>
                    ) : (
                      <p className="text-sm text-gray-400">
                        Chat unlocks when both you and this connection have premium.
                      </p>
                    )}

                    {connection.resume && (
                      <a
                        href={connection.resume.dataUrl}
                        download={connection.resume.fileName}
                        className="mt-3 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-medium transition hover:bg-white/20"
                      >
                        <ArrowDownTrayIcon className="h-4 w-4" />
                        Resume
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center text-gray-400 py-20">
            No connections yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default Connections;
