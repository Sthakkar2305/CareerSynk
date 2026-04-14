import axios from "axios";
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { BASE_URL } from "../utils/constants";
import { addFeed } from "../utils/feedSlice";
import UserCard from "./UserCard";
import ShimmerUserCard from "../utils/shimmer/ShimmerUserCard";

const Feed = () => {
  const dispatch = useDispatch();
  const [cards, setCards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFeed = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${BASE_URL}/feed`, {
        withCredentials: true,
      });

      const usersArray =
        response?.data?.user || response?.data?.data || response?.data || [];

      dispatch(addFeed(usersArray));
      setCards(
        usersArray.map((user) => ({
          id: user._id,
          user,
        }))
      );
    } catch (error) {
      console.error("Error fetching feed:", error);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchFeed();
  }, [fetchFeed]);

  return (
    <div className="px-4 py-8">
      <div className="mx-auto grid max-w-7xl gap-8 xl:grid-cols-[0.78fr_1.22fr]">
        <section className="brand-panel rounded-[2.5rem] p-8 sm:p-10">
          <p className="brand-kicker">Discover</p>
          <h1 className="brand-title mt-4 text-5xl font-semibold">Find the right builder.</h1>
          <p className="mt-6 leading-8 text-[var(--text-soft)]">
            Swipe right to connect, left to pass, and pull down to skip for now.
            The card stack is now framed inside a richer studio-like layout.
          </p>

          <div className="mt-10 grid gap-4">
            <div className="rounded-[1.5rem] border border-[var(--line)] bg-white/5 p-5">
              <p className="brand-kicker">Right Swipe</p>
              <p className="mt-2 text-[var(--text-soft)]">Send an interested request instantly.</p>
            </div>
            <div className="rounded-[1.5rem] border border-[var(--line)] bg-white/5 p-5">
              <p className="brand-kicker">Resume Ready</p>
              <p className="mt-2 text-[var(--text-soft)]">See which developers have uploaded a resume.</p>
            </div>
            <div className="rounded-[1.5rem] border border-[var(--line)] bg-white/5 p-5">
              <p className="brand-kicker">Freelance Flow</p>
              <p className="mt-2 text-[var(--text-soft)]">Jump into the work board when you need help fast.</p>
            </div>
          </div>
        </section>

        <section className="brand-panel flex min-h-[42rem] items-center justify-center rounded-[2.5rem] p-6 sm:p-10">
          {isLoading && cards.length === 0 ? (
            <ShimmerUserCard />
          ) : cards.length === 0 ? (
            <div className="w-full max-w-xl rounded-[2rem] border border-[var(--line)] bg-white/5 p-10 text-center">
              <p className="brand-kicker">Feed Clear</p>
              <h3 className="brand-title mt-4 text-4xl font-semibold text-[var(--text-main)]">
                No more profiles right now.
              </h3>
              <p className="mt-4 leading-7 text-[var(--text-soft)]">
                You have reviewed the current lineup. Check your requests or refresh later
                for new developers.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
                <Link
                  to="/requests"
                  className="brand-button-secondary rounded-full px-6 py-4 text-sm font-bold uppercase tracking-[0.16em]"
                >
                  View Requests
                </Link>
                <button
                  onClick={fetchFeed}
                  className="brand-button-primary rounded-full px-6 py-4 text-sm font-extrabold uppercase tracking-[0.18em]"
                >
                  Refresh Feed
                </button>
              </div>
            </div>
          ) : (
            <div className="relative h-[520px] w-[340px]">
              {cards.map((card, index) => (
                <UserCard
                  key={card.id}
                  id={card.id}
                  cards={cards}
                  setCards={setCards}
                  user={card.user}
                  index={index}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Feed;
