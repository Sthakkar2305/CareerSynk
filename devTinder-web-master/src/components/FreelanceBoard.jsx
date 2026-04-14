import { useEffect, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { BASE_URL } from "../utils/constants";
const initialForm = {
  title: "",
  description: "",
  budget: "",
  timeline: "",
  skillsInput: "",
};

const FreelanceBoard = () => {
  const user = useSelector((store) => store.user);
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchPosts = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${BASE_URL}/freelance-posts`, {
        withCredentials: true,
      });
      setPosts(response.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load freelance posts");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleCreatePost = async () => {
    const skills = form.skillsInput
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    if (!form.title.trim() || !form.description.trim()) {
      toast.error("Add a title and description first");
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await axios.post(
        `${BASE_URL}/freelance-posts`,
        {
          title: form.title,
          description: form.description,
          budget: form.budget,
          timeline: form.timeline,
          skills,
        },
        { withCredentials: true }
      );

      setPosts((prev) => [response.data.data, ...prev]);
      setForm(initialForm);
      toast.success("Freelance work posted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to create post");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConnect = async (targetUserId, firstName) => {
    try {
      await axios.post(
        `${BASE_URL}/request/send/interested/${targetUserId}`,
        {},
        { withCredentials: true }
      );
      toast.success(`Connection request sent to ${firstName}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to send request");
    }
  };

  return (
    <div className="min-h-[85vh] px-6 py-10">
      <Toaster position="top-center" />

      <div className="mx-auto max-w-7xl">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Freelance Work Board
          </h1>
          <p className="mt-3 text-gray-400">
            One developer can post a project, and another developer can connect for that work.
          </p>
        </div>

        <div className="grid gap-8 xl:grid-cols-[26rem_minmax(0,1fr)]">
          <section className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-2xl">
            <h2 className="text-2xl font-semibold text-white">Post Freelance Work</h2>
            <p className="mt-2 text-sm text-gray-400">
              Share a short brief so developers can reach out and collaborate.
            </p>

            <div className="mt-6 space-y-4">
              <input
                value={form.title}
                onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                placeholder="Need a React dashboard for a startup MVP"
                className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />

              <textarea
                rows={5}
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, description: event.target.value }))
                }
                placeholder="Describe the work, expected deliverables, and who would be a good fit."
                className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />

              <div className="grid gap-4 md:grid-cols-2">
                <input
                  value={form.budget}
                  onChange={(event) => setForm((prev) => ({ ...prev, budget: event.target.value }))}
                  placeholder="Budget, e.g. $800-$1200"
                  className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />

                <input
                  value={form.timeline}
                  onChange={(event) => setForm((prev) => ({ ...prev, timeline: event.target.value }))}
                  placeholder="Timeline, e.g. 2 weeks"
                  className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <input
                value={form.skillsInput}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, skillsInput: event.target.value }))
                }
                placeholder="Skills needed, comma separated"
                className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleCreatePost}
                className="w-full rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 px-4 py-3 font-semibold text-white transition hover:scale-[1.01] disabled:opacity-70"
              >
                {isSubmitting ? "Posting..." : "Publish Work"}
              </button>
            </div>
          </section>

          <section className="space-y-6">
            {isLoading ? (
              <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-gray-400">
                Loading freelance posts...
              </div>
            ) : posts.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-gray-400">
                No freelance posts yet. Publish the first one.
              </div>
            ) : (
              posts.map((post) => {
                const isOwnPost = post.userId?._id === user?._id;

                return (
                  <article
                    key={post._id}
                    className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-xl"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex gap-4">
                        <img
                          src={post.userId?.photoUrl}
                          alt={post.userId?.firstName || "Developer"}
                          className="h-16 w-16 rounded-2xl object-cover"
                        />

                        <div>
                          <h3 className="text-2xl font-semibold text-white">{post.title}</h3>
                          <p className="mt-1 text-sm text-gray-400">
                            Posted by {post.userId?.firstName} {post.userId?.lastName}
                          </p>
                          <p className="mt-3 max-w-3xl text-gray-300">{post.description}</p>
                        </div>
                      </div>

                      <div className="grid gap-2 text-sm text-gray-300 lg:text-right">
                        {post.budget ? <p>Budget: {post.budget}</p> : null}
                        {post.timeline ? <p>Timeline: {post.timeline}</p> : null}
                        <p>Posted: {new Date(post.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {post.skills?.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {post.skills.map((skill) => (
                          <span
                            key={`${post._id}-${skill}`}
                            className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs text-gray-100"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={isOwnPost}
                        onClick={() =>
                          handleConnect(post.userId?._id, post.userId?.firstName || "this developer")
                        }
                        className="rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 px-5 py-3 text-sm font-semibold text-white transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isOwnPost ? "Your Post" : "Connect For This Work"}
                      </button>

                      {post.userId?.resume && (
                        <a
                          href={post.userId.resume.dataUrl}
                          download={post.userId.resume.fileName}
                          className="rounded-2xl border border-white/10 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                        >
                          Download Resume
                        </a>
                      )}

                      {!isOwnPost && (
                        <Link
                          to={`/chat/${post.userId?._id}`}
                          className="rounded-2xl border border-white/10 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                        >
                          Open Chat
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default FreelanceBoard;
