/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { CheckBadgeIcon, DocumentTextIcon, XMarkIcon } from "@heroicons/react/20/solid";
import { ArrowDownTrayIcon } from "@heroicons/react/24/outline";
import toast, { Toaster } from "react-hot-toast";
import { addUser } from "../utils/userSlice";
import { BASE_URL } from "../utils/constants";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const MAX_COMBINED_UPLOAD_SIZE = 4 * 1024 * 1024;
const SUPPORTED_RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Unable to read file"));
    reader.readAsDataURL(file);
  });

const EditProfile = ({ user }) => {
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [photoUrl, setPhotoUrl] = useState(user?.photoUrl || "");
  const [age, setAge] = useState(user?.age || "");
  const [gender, setGender] = useState(user?.gender || "male");
  const [about, setAbout] = useState(user?.about || "");
  const [skills, setSkills] = useState(user?.skills || []);
  const [newSkill, setNewSkill] = useState("");
  const [resume, setResume] = useState(user?.resume || null);
  const [error, setError] = useState("");
  const [showAllSkills, setShowAllSkills] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!user) {
      return;
    }

    setFirstName(user.firstName || "");
    setLastName(user.lastName || "");
    setPhotoUrl(user.photoUrl || "");
    setAge(user.age || "");
    setGender(user.gender || "male");
    setAbout(user.about || "");
    setSkills(user.skills || []);
    setResume(user.resume || null);
  }, [user]);

  const handleAddSkill = () => {
    const nextSkill = newSkill.trim();

    if (!nextSkill || skills.includes(nextSkill)) {
      setNewSkill("");
      return;
    }

    if (skills.length >= 10) {
      setError("You can only add up to 10 skills");
      return;
    }

    setSkills([...skills, nextSkill]);
    setNewSkill("");
    setError("");
  };

  const handleRemoveSkill = (index) => {
    const nextSkills = [...skills];
    nextSkills.splice(index, 1);
    setSkills(nextSkills);
  };

  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file for your profile");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Profile image must be under 2 MB");
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPhotoUrl(dataUrl);
      setError("");
    } catch (uploadError) {
      setError(uploadError.message);
    }
  };

  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!SUPPORTED_RESUME_TYPES.includes(file.type)) {
      setError("Please upload a PDF, DOC, or DOCX resume");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Resume must be under 2 MB");
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setResume({
        fileName: file.name,
        dataUrl,
        mimeType: file.type,
        size: file.size,
      });
      setError("");
    } catch (uploadError) {
      setError(uploadError.message);
    }
  };

  const successMessage = () =>
    toast.success(`${firstName}, your profile was saved successfully`, {
      style: {
        borderRadius: "10px",
        background: "#333",
        color: "#fff",
      },
    });

  const saveProfile = async () => {
    setError("");

    const estimatedPhotoSize = photoUrl?.startsWith("data:") ? photoUrl.length : 0;
    const estimatedResumeSize = resume?.dataUrl?.startsWith("data:")
      ? resume.dataUrl.length
      : 0;

    if (estimatedPhotoSize + estimatedResumeSize > MAX_COMBINED_UPLOAD_SIZE * 1.37) {
      setError(
        "Your profile image and resume together are too large. Use smaller files and try again."
      );
      return;
    }

    try {
      const res = await axios.patch(
        `${BASE_URL}/profile/edit`,
        {
          firstName,
          lastName,
          photoUrl,
          age,
          gender,
          about,
          skills,
          resume,
        },
        {
          withCredentials: true,
        }
      );

      dispatch(addUser(res?.data?.data));
      successMessage();
    } catch (err) {
      if (err.response?.status === 413) {
        setError(
          "Uploaded files are too large for the server. Use a smaller profile image or resume."
        );
        return;
      }

      setError(err.response?.data?.message || "An error occurred");
    }
  };

  const displayedSkills = showAllSkills ? skills : skills.slice(0, 3);

  const UserCardPreview = () => (
    <div className="h-[30rem] w-80 rounded-[2rem] bg-white overflow-hidden hidden md:flex items-center justify-center shadow-2xl">
      <div className="relative h-full w-full">
        <img
          src={photoUrl}
          alt="User Profile"
          className="h-full w-full object-cover pointer-events-none"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent text-white p-6 flex flex-col justify-end">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            {firstName} {lastName}
            {user?.isPremium ? (
              <CheckBadgeIcon className="w-6 h-6 text-blue-500" />
            ) : null}
          </h2>

          <div className="flex gap-2 text-sm text-gray-200 mt-2">
            {age ? <p>{age}</p> : null}
            {age && gender ? <p>|</p> : null}
            {gender ? <p className="capitalize">{gender}</p> : null}
          </div>

          <p className="text-sm mt-3">{about || "No bio available"}</p>

          {skills.length > 0 && (
            <div className="mt-4">
              <h3 className="text-xs font-medium mb-2 uppercase tracking-[0.2em] text-purple-200">
                Skills
              </h3>
              <ul
                className="flex flex-wrap gap-2"
                onClick={() => setShowAllSkills((prev) => !prev)}
              >
                {displayedSkills.map((skill, index) => (
                  <li
                    key={index}
                    className="bg-gray-700/70 rounded-full px-3 py-1 text-xs"
                  >
                    {skill}
                  </li>
                ))}
                {skills.length > 3 && !showAllSkills && (
                  <li className="text-xs cursor-pointer px-2 py-1 text-gray-200">
                    +{skills.length - 3} more
                  </li>
                )}
              </ul>
            </div>
          )}

          {resume && (
            <a
              href={resume.dataUrl}
              download={resume.fileName}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold transition hover:bg-white/20"
            >
              <ArrowDownTrayIcon className="h-4 w-4" />
              Download Resume
            </a>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-[85vh] flex justify-center px-6 py-12">
      <Toaster />

      <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-12">
        <div className="flex-1 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          <h2 className="text-3xl font-bold mb-8 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Edit Profile
          </h2>

          <div className="space-y-6">
            <div>
              <label className="block text-sm text-gray-400 mb-2">First Name</label>
              <input
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 focus:ring-2 focus:ring-purple-500 focus:outline-none transition"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Last Name</label>
              <input
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 focus:ring-2 focus:ring-purple-500 focus:outline-none transition"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Profile Image Upload</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="w-full rounded-xl border border-dashed border-white/20 bg-white/5 px-4 py-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-purple-500 file:px-4 file:py-2 file:text-white"
                />
                <p className="mt-2 text-xs text-gray-500">Upload JPG, PNG, or WebP up to 2 MB.</p>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Resume Upload</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleResumeUpload}
                  className="w-full rounded-xl border border-dashed border-white/20 bg-white/5 px-4 py-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-pink-500 file:px-4 file:py-2 file:text-white"
                />
                <p className="mt-2 text-xs text-gray-500">Upload PDF, DOC, or DOCX up to 2 MB.</p>
                {resume && (
                  <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                    <DocumentTextIcon className="h-5 w-5 text-pink-300" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">{resume.fileName}</p>
                      <p className="text-xs text-gray-400">{Math.round(resume.size / 1024)} KB</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setResume(null)}
                      className="rounded-lg border border-white/10 p-2 transition hover:bg-white/10"
                    >
                      <XMarkIcon className="h-4 w-4 text-red-300" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Age</label>
                <input
                  type="number"
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 focus:ring-2 focus:ring-purple-500 focus:outline-none transition"
                  value={age}
                  onChange={(event) => setAge(event.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Gender</label>
                <select
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 focus:ring-2 focus:ring-purple-500 focus:outline-none transition"
                  value={gender}
                  onChange={(event) => setGender(event.target.value)}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">About</label>
              <textarea
                rows={3}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 focus:ring-2 focus:ring-purple-500 focus:outline-none transition"
                value={about}
                onChange={(event) => setAbout(event.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Skills</label>

              <div className="flex gap-3 mb-4">
                <input
                  placeholder="Add a skill"
                  className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/10 focus:ring-2 focus:ring-purple-500 focus:outline-none transition"
                  value={newSkill}
                  onChange={(event) => setNewSkill(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && handleAddSkill()}
                />
                <button
                  onClick={handleAddSkill}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-105 transition shadow-lg text-white"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {skills.map((skill, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10"
                  >
                    <span className="text-sm">{skill}</span>
                    <button type="button" onClick={() => handleRemoveSkill(index)}>
                      <XMarkIcon className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <button
              onClick={saveProfile}
              className="w-full mt-6 py-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-105 transition shadow-xl text-lg font-medium text-white"
            >
              Save Changes
            </button>
          </div>
        </div>

        <div className="hidden lg:flex justify-center sticky top-32 h-fit">
          <UserCardPreview />
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
