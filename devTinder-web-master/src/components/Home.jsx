/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

const FeatureCard = ({ title, description, accent }) => (
  <div className="brand-panel rounded-[2rem] p-8 transition hover:-translate-y-1">
    <p className="brand-kicker">{accent}</p>
    <h3 className="brand-title mt-3 text-3xl font-semibold text-[var(--text-main)]">
      {title}
    </h3>
    <p className="mt-4 leading-7 text-[var(--text-soft)]">{description}</p>
  </div>
);

const Home = () => {
  return (
    <div className="px-4 pb-16 pt-8">
      <section className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="brand-panel rounded-[2.5rem] px-8 py-16 sm:px-14">
            <p className="brand-kicker">Modern. Hot. Classic.</p>
            <h1 className="brand-title mt-5 max-w-4xl text-6xl font-semibold leading-[0.94] text-[var(--text-main)] sm:text-7xl">
              Meet developers with
              <span className="block text-[var(--accent)]">taste, timing, and talent.</span>
            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-[var(--text-soft)]">
              CareerSynk is a new-era developer network where matching feels editorial,
              freelance discovery feels premium, and every profile is built to start
              real work.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/login"
                className="brand-button-primary rounded-full px-7 py-4 text-sm font-extrabold uppercase tracking-[0.22em] transition hover:scale-[1.02]"
              >
                Enter CareerSynk
              </Link>
              <Link
                to="/about"
                className="brand-button-secondary rounded-full px-7 py-4 text-sm font-bold uppercase tracking-[0.18em] transition hover:bg-white/10"
              >
                Read The Story
              </Link>
            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-3">
              {[
                ["Premium profiles", "Warm introductions"],
                ["Freelance board", "Fast project discovery"],
                ["Direct chat", "Move from match to build"],
              ].map(([title, text]) => (
                <div
                  key={title}
                  className="rounded-[1.75rem] border border-[var(--line)] bg-black/10 px-5 py-5"
                >
                  <p className="text-xs uppercase tracking-[0.24em] text-[var(--accent)]">{title}</p>
                  <p className="mt-3 text-sm leading-6 text-[var(--text-soft)]">{text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            <div className="brand-panel rounded-[2.5rem] p-8">
              <p className="brand-kicker">Inside The Circle</p>
              <div className="mt-6 space-y-6">
                {[
                  "Swipe through profiles built like polished studio cards.",
                  "Save a resume, publish freelance briefs, and surface serious talent faster.",
                  "Unlock premium chat when both sides are ready to build.",
                ].map((item) => (
                  <div key={item} className="rounded-[1.5rem] border border-[var(--line)] bg-white/5 p-5">
                    <p className="text-base leading-7 text-[var(--text-soft)]">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-[2rem] border border-[var(--line)] bg-[#2a1715]/85 p-7">
                <p className="brand-kicker">Energy</p>
                <p className="brand-title mt-3 text-4xl font-semibold">Curated over chaotic</p>
              </div>
              <div className="rounded-[2rem] border border-[var(--line)] bg-[#2a2217]/85 p-7">
                <p className="brand-kicker">Mood</p>
                <p className="brand-title mt-3 text-4xl font-semibold">Editorial, not generic</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-7xl">
        <div className="grid gap-8 md:grid-cols-3">
          <FeatureCard
            accent="Discover"
            title="Swipe with intent"
            description="Profiles put skills, story, and readiness up front, so every decision feels sharper."
          />
          <FeatureCard
            accent="Connect"
            title="Talk when it matters"
            description="Premium chat keeps conversations focused on collaboration instead of noise."
          />
          <FeatureCard
            accent="Deploy"
            title="Post freelance briefs"
            description="Turn the app into a live work board where developers can pitch, connect, and move."
          />
        </div>
      </section>
    </div>
  );
};

export default Home;
