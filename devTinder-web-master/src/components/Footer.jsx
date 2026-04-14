import { FaTwitter, FaLinkedin, FaFacebook, FaEnvelope } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="relative z-10 mt-24 px-4 pb-8">
      <div className="brand-panel mx-auto max-w-7xl rounded-[2rem] px-6 py-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="brand-kicker">Crafted For Builders</p>
            <h4 className="brand-title mt-2 text-4xl font-semibold text-[var(--text-main)]">
              CareerSynk
            </h4>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[var(--text-soft)]">
              A warmer way to discover developers, pitch freelance work, and move
              from chemistry to collaboration.
            </p>
            <p className="mt-6 text-xs uppercase tracking-[0.24em] text-[var(--accent)]">
              © {new Date().getFullYear()} CareerSynk. All rights reserved.
            </p>
          </div>

          <div>
            <p className="brand-kicker">Spaces</p>
            <div className="mt-4 space-y-3 text-sm text-[var(--text-soft)]">
              <p>Discover curated developers</p>
              <p>Build meaningful connections</p>
              <p>Post freelance opportunities</p>
              <p>Upgrade to premium access</p>
            </div>
          </div>

          <div>
            <p className="brand-kicker">Signals</p>
            <div className="mt-4 flex gap-4 text-[var(--text-main)]">
              {[FaTwitter, FaLinkedin, FaFacebook, FaEnvelope].map((Icon, index) => (
                <a
                  key={index}
                  href="#"
                  className="rounded-full border border-[var(--line)] bg-white/5 p-4 transition hover:-translate-y-0.5 hover:bg-white/10"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
            <p className="mt-5 text-sm text-[var(--text-soft)]">
              Designed to feel timeless, fast, and confident.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
