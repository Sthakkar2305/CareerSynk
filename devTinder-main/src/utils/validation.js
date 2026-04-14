const validator = require("validator");

const BLOCKED_GMAIL_LOCAL_PARTS = new Set([
  "abc",
  "admin",
  "demo",
  "example",
  "gmail",
  "qwerty",
  "sample",
  "test",
  "testing",
  "user",
  "xyz",
]);

const isValidHttpUrl = (url) => {
  if (!url) {
    return true;
  }

  if (!validator.isURL(url, { require_protocol: true })) {
    return false;
  }

  return true;
};

const isDataUrl = (value, prefix) => {
  if (!value || typeof value !== "string") {
    return false;
  }

  return value.startsWith(prefix) && value.includes(";base64,");
};

const isValidPhotoUrl = (value) => {
  if (!value) {
    return false;
  }

  return isValidHttpUrl(value) || isDataUrl(value, "data:image/");
};

const isValidResume = (resume) => {
  if (!resume) {
    return true;
  }

  if (typeof resume !== "object" || Array.isArray(resume)) {
    return false;
  }

  const { fileName, dataUrl, mimeType, size } = resume;

  if (
    !fileName ||
    !dataUrl ||
    !mimeType ||
    typeof fileName !== "string" ||
    typeof dataUrl !== "string" ||
    typeof mimeType !== "string"
  ) {
    return false;
  }

  const allowedMimeTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  if (!allowedMimeTypes.includes(mimeType)) {
    return false;
  }

  if (!isDataUrl(dataUrl, `data:${mimeType}`)) {
    return false;
  }

  if (typeof size !== "number" || size <= 0 || size > 2 * 1024 * 1024) {
    return false;
  }

  return true;
};

const isAcceptableGmailAddress = (emailId) => {
  if (!validator.isEmail(emailId)) {
    return false;
  }

  const normalizedEmail = emailId.trim().toLowerCase();

  if (!normalizedEmail.endsWith("@gmail.com")) {
    return false;
  }

  const [localPart] = normalizedEmail.split("@");

  if (!localPart || localPart.length < 6) {
    return false;
  }

  if (BLOCKED_GMAIL_LOCAL_PARTS.has(localPart)) {
    return false;
  }

  if (!/[a-z]/.test(localPart)) {
    return false;
  }

  return true;
};

const validateSignUpData = (req) => {
  const { firstName, lastName, emailId, password, skills } = req.body;
  if (!firstName || !lastName) {
    throw new Error("Please Enter Valid Name");
  } else if (!isAcceptableGmailAddress(emailId)) {
    throw new Error("Please enter a valid personal Gmail address");
  } else if (!validator.isStrongPassword(password)) {
    throw new Error("Please Enter Strong Password");
  }
};

const validateEditProfileData = (req) => {
  const {
    firstName,
    lastName,
    photoUrl,
    skills = [],
    about = "",
    gender,
    age,
    resume,
  } = req.body;
    
  if (!firstName || !lastName) {
    throw new Error("Please Enter Valid Name");
  } else if (!isValidPhotoUrl(photoUrl)) {
    throw new Error("Please upload a valid profile image");
  }
  if (skills.length > 10) {
    throw new Error("You can only add 10 skills");
  }
  if (about.length > 100) {
    throw new Error("You can only add 100 characters in about");
  }
  const validGenders = ["male", "female", "other"];
  if (gender && !validGenders.includes(gender)) {
    throw new Error(`${gender} is not a valid gender`);
  }
  if (age < 18) {
    throw new Error("Age should be at least 18");
  }
  if (!isValidResume(resume)) {
    throw new Error("Please upload a valid resume file under 2 MB");
  }
  
  const ALLOWEDUPDATES = [
    "firstName",
    "lastName",
    "photoUrl",
    "skills",
    "about",
    "gender",
    "age",
    "resume",
  ];
  
  const isUpdateDataValid = Object.keys(req.body).every((field) =>
    ALLOWEDUPDATES.includes(field)
  );
  return isUpdateDataValid;
};

module.exports = {
  validateSignUpData,
  validateEditProfileData,
  isAcceptableGmailAddress,
  isValidHttpUrl,
  isValidPhotoUrl,
  isValidResume,
};
