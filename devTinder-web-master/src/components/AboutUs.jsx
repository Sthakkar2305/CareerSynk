import { Link } from "react-router-dom";

const AboutUs = () => {
  return (
    <div className="px-4 py-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <section className="brand-panel rounded-[2.5rem] px-8 py-14 sm:px-12">
          <p className="brand-kicker">The Story</p>
          <h1 className="brand-title mt-4 text-6xl font-semibold leading-[0.95]">
            Why CareerSynk
            <span className="block text-[var(--accent)]">exists now.</span>
          </h1>
          <p className="mt-7 max-w-3xl text-lg leading-8 text-[var(--text-soft)]">
            The product began as a simple developer matching idea and evolved into a
            sharper platform for talent discovery, direct collaboration, and freelance momentum.
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="brand-panel rounded-[2rem] p-8">
            <p className="brand-kicker">Build Philosophy</p>
            <p className="mt-5 leading-8 text-[var(--text-soft)]">
              CareerSync is built around one belief: developers should meet in a space that
              feels thoughtful, premium, and practical. The swipe mechanic helps surface
              chemistry quickly, while profile depth, premium chat, and a freelance board
              turn that chemistry into execution.
            </p>
            <p className="mt-5 leading-8 text-[var(--text-soft)]">
              React powers the client experience, Node and Express drive the APIs,
              MongoDB stores user and project data, and Socket.io keeps live interactions moving.
            </p>
          </div>

          <div className="rounded-[2rem] border border-[var(--line)] bg-[#2a1715]/78 p-8">
            <p className="brand-kicker">Direction</p>
            <h2 className="brand-title mt-3 text-4xl font-semibold">Classic confidence.</h2>
            <p className="mt-4 leading-8 text-[var(--text-soft)]">
              The redesign moves away from a generic neon network aesthetic into something
              warmer and more editorial, with stronger hierarchy and better atmosphere.
            </p>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          {[
            ["React", "A smooth client for discovery, editing, and chat."],
            ["Node + Express", "Clean APIs for auth, profiles, requests, and freelance posts."],
            ["MongoDB + Socket.io", "Persistent profiles and live communication support."],
          ].map(([title, description]) => (
            <div key={title} className="brand-panel rounded-[2rem] p-8">
              <p className="brand-kicker">{title}</p>
              <p className="mt-4 leading-7 text-[var(--text-soft)]">{description}</p>
            </div>
          ))}
        </section>

        <section className="rounded-[2.5rem] border border-[var(--line)] bg-[#2a2217]/78 p-10 text-center">
          <p className="brand-kicker">Join In</p>
          <h2 className="brand-title mt-3 text-5xl font-semibold">Build your next collaboration here.</h2>
          <p className="mx-auto mt-5 max-w-2xl leading-8 text-[var(--text-soft)]">
            Discover developers, share freelance work, and move from profile to project
            inside one unified product.
          </p>
          <Link
            to="/login"
            className="brand-button-primary mt-8 inline-flex rounded-full px-7 py-4 text-sm font-extrabold uppercase tracking-[0.2em]"
          >
            Enter CareerSynk
          </Link>
        </section>
      </div>
    </div>
  );
};

export default AboutUs;
