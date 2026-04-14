import { CheckBadgeIcon } from "@heroicons/react/20/solid";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

const UserHome = () => {
  const user = useSelector((store) => store.user);

  return (
    <div className="px-4 py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <section className="brand-panel rounded-[2.5rem] px-8 py-12 sm:px-12">
          <p className="brand-kicker">Member Lounge</p>
          <div className="mt-4 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="brand-title flex flex-wrap items-center gap-3 text-5xl font-semibold text-[var(--text-main)]">
                Welcome back, {user?.firstName}
                {user?.isPremium && <CheckBadgeIcon className="h-9 w-9 text-[var(--accent)]" />}
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-[var(--text-soft)]">
                Your studio is ready. Discover new developers, review incoming requests,
                and publish freelance work from one polished command center.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/feed"
                className="brand-button-primary rounded-full px-6 py-4 text-sm font-extrabold uppercase tracking-[0.2em]"
              >
                Discover Talent
              </Link>
              <Link
                to="/freelance"
                className="brand-button-secondary rounded-full px-6 py-4 text-sm font-bold uppercase tracking-[0.16em]"
              >
                Post Work
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          {[
            ["Membership", user?.isPremium ? user.membershipType : "free"],
            ["Status", user?.isPremium ? "verified circle" : "open member"],
            ["Next move", "discover or publish"],
          ].map(([label, value]) => (
            <div key={label} className="brand-panel rounded-[2rem] p-7">
              <p className="brand-kicker">{label}</p>
              <p className="brand-title mt-4 text-3xl font-semibold capitalize">{value}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="brand-panel rounded-[2rem] p-8">
            <p className="brand-kicker">Fast Actions</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Link to="/connections" className="rounded-[1.5rem] border border-[var(--line)] bg-white/5 p-5">
                <p className="text-sm uppercase tracking-[0.18em] text-[var(--accent)]">Connections</p>
                <p className="mt-3 text-lg font-semibold text-white">View your circle</p>
              </Link>
              <Link to="/requests" className="rounded-[1.5rem] border border-[var(--line)] bg-white/5 p-5">
                <p className="text-sm uppercase tracking-[0.18em] text-[var(--accent)]">Requests</p>
                <p className="mt-3 text-lg font-semibold text-white">Review new interest</p>
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] border border-[var(--line)] bg-[#2a1715]/75 p-8">
            <p className="brand-kicker">House Style</p>
            <h2 className="brand-title mt-3 text-4xl font-semibold">Modern heat, classic polish.</h2>
            <p className="mt-4 max-w-xl leading-7 text-[var(--text-soft)]">
              CareerSynk now leans into a warmer, more premium visual tone so the product
              feels closer to a private members club than a generic swipe app.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default UserHome;
