/* eslint-disable react/prop-types */
import { motion, useMotionValue, useTransform } from "framer-motion";
import { useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { CheckBadgeIcon } from "@heroicons/react/20/solid";
import { ArrowDownTrayIcon } from "@heroicons/react/24/outline";
import { BASE_URL } from "../utils/constants";

const UserCard = ({ id, user, setCards, cards, index }) => {
  const [showAllSkills, setShowAllSkills] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateRaw = useTransform(x, [-150, 150], [-10, 10]);
  const isFront = index === 0;

  const rotate = useTransform(() => {
    const offset = isFront ? 0 : index % 2 === 0 ? 3 : -3;
    return `${rotateRaw.get() + offset}deg`;
  });

  const handleSendRequest = async (status) => {
    try {
      await axios.post(
        `${BASE_URL}/request/send/${status}/${user._id}`,
        {},
        { withCredentials: true }
      );
    } catch (error) {
      console.error("Error sending request:", error);
    }
  };

  const handleDragEnd = () => {
    const swipeThreshold = 100;
    const skipThreshold = 120;

    if (Math.abs(x.get()) > Math.abs(y.get())) {
      if (x.get() > swipeThreshold) {
        handleSendRequest("interested");
        toast.success(`Interested in ${user.firstName}`, {
          duration: 1000,
          style: { borderRadius: "10px", background: "#333", color: "#fff" },
        });
        setCards((prevCards) => prevCards.filter((card) => card.id !== id));
      } else if (x.get() < -swipeThreshold) {
        handleSendRequest("ignored");
        toast.error(`Passed on ${user.firstName}`, {
          duration: 1000,
          style: { borderRadius: "10px", background: "#333", color: "#fff" },
        });
        setCards((prevCards) => prevCards.filter((card) => card.id !== id));
      } else {
        x.set(0);
        y.set(0);
      }
    } else if (y.get() > skipThreshold) {
      toast("Skipped for now", {
        icon: "↓",
        duration: 1000,
        style: { borderRadius: "10px", background: "#333", color: "#fff" },
      });
      setCards((prevCards) => prevCards.filter((card) => card.id !== id));
    } else {
      x.set(0);
      y.set(0);
    }
  };

  const displayedSkills = showAllSkills ? user?.skills : user?.skills?.slice(0, 3);

  const handleSkillsClick = (event) => {
    event.stopPropagation();
    setShowAllSkills(!showAllSkills);
  };

  return (
    <>
      <Toaster />
      <motion.div
        className="h-[520px] w-[340px] origin-bottom absolute rounded-[2rem] overflow-hidden border border-white/10"
        style={{
          x,
          y,
          rotate,
          zIndex: cards.length - index,
          boxShadow: isFront
            ? "0 25px 50px -12px rgba(0, 0, 0, 0.8)"
            : "0 10px 30px -10px rgba(0, 0, 0, 0.5)",
          cursor: isFront ? "grab" : "default",
        }}
        animate={{
          top: index * 14,
          left: 0,
          scale: 1 - index * 0.04,
        }}
        drag={isFront}
        dragConstraints={{ left: -180, right: 180, top: -50, bottom: 250 }}
        onDragEnd={handleDragEnd}
        whileDrag={{ scale: 1.02, cursor: "grabbing" }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 25,
        }}
      >
        <div className="relative h-full w-full bg-gradient-to-b from-gray-800 to-gray-950">
          <img
            src={user.photoUrl}
            alt="User Profile"
            className="absolute inset-0 h-full w-full object-cover object-center z-0"
          />

          <div className="absolute inset-0 z-10 bg-gradient-to-t from-black via-black/70 to-transparent" />

          <motion.div
            className="absolute top-8 left-6 z-20 text-green-400 border-[3px] border-green-400 px-5 py-1.5 rounded-xl font-black text-xl tracking-widest bg-black/50 backdrop-blur-md shadow-lg"
            style={{ opacity: useTransform(x, [0, 100], [0, 1]) }}
          >
            CONNECT
          </motion.div>

          <motion.div
            className="absolute top-8 right-6 z-20 text-red-400 border-[3px] border-red-400 px-5 py-1.5 rounded-xl font-black text-xl tracking-widest bg-black/50 backdrop-blur-md shadow-lg"
            style={{ opacity: useTransform(x, [0, -100], [0, 1]) }}
          >
            PASS
          </motion.div>

          <motion.div
            className="absolute top-8 left-1/2 -translate-x-1/2 z-20 text-gray-300 border-[3px] border-gray-300 px-5 py-1.5 rounded-xl font-black text-xl tracking-widest bg-black/50 backdrop-blur-md shadow-lg"
            style={{ opacity: useTransform(y, [0, 120], [0, 1]) }}
          >
            SKIP
          </motion.div>

          <div className="absolute bottom-0 left-0 w-full p-6 z-20 text-white flex flex-col justify-end">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-3xl font-extrabold tracking-tight drop-shadow-md truncate">
                {user.firstName} {user.lastName}
              </h2>
              {user?.isPremium && (
                <CheckBadgeIcon className="w-6 h-6 text-blue-400 drop-shadow-md shrink-0" />
              )}
            </div>

            <div className="text-[13px] font-semibold text-purple-300 uppercase tracking-widest drop-shadow-md mb-3">
              {user.age && <span>{user.age} YRS • </span>}
              {user.gender && <span>{user.gender}</span>}
            </div>

            <p className="text-sm text-gray-200 line-clamp-2 font-light leading-relaxed mb-4">
              {user.about || "No bio available. Swipe to explore."}
            </p>

            {user.skills?.length > 0 && (
              <div className="mb-5">
                <ul className="flex flex-wrap gap-2" onClick={handleSkillsClick}>
                  {(displayedSkills || []).map((skill, skillIndex) => (
                    <li
                      key={skillIndex}
                      className="bg-white/10 border border-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-medium tracking-wide shadow-sm"
                    >
                      {skill}
                    </li>
                  ))}
                  {user.skills.length > 3 && !showAllSkills && (
                    <li className="text-[11px] text-gray-400 cursor-pointer flex items-center px-1 hover:text-white transition">
                      +{user.skills.length - 3} more
                    </li>
                  )}
                </ul>
              </div>
            )}

            {user.resume && (
              <div className="flex gap-3">
                <a
                  href={user.resume.dataUrl}
                  download={user.resume.fileName}
                  onPointerDownCapture={(event) => event.stopPropagation()}
                  className="flex flex-1 items-center justify-center gap-2 text-center py-3 text-xs font-bold text-white bg-white/15 hover:bg-white/25 backdrop-blur-xl border border-white/10 rounded-xl transition shadow-lg"
                >
                  <ArrowDownTrayIcon className="h-4 w-4" />
                  Resume
                </a>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default UserCard;
