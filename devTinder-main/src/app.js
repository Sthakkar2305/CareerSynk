require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const http = require("http");

const connectDB = require("./config/database");
const initializeSocket = require("./utils/socket");

// Route imports
const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const requestRouter = require("./routes/request");
const userRouter = require("./routes/user");
const { paymentRouter, stripeWebhookHandler } = require("./routes/payment");
const chatRouter = require("./routes/chat");
const freelanceRouter = require("./routes/freelance");

const app = express();

// ===============================
// Middleware
// ===============================

app.post(
  "/payment/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhookHandler
);

app.use(express.json({ limit: "12mb" }));
app.use(express.urlencoded({ extended: true, limit: "12mb" }));
app.use(cookieParser());

app.use(
  cors({
    origin: [
      "https://devtinder-web.vercel.app",
      "https://devtinder-dhruv.vercel.app",
      "http://localhost:5173",
    ],
    credentials: true,
  })
);

// ===============================
// Routes
// ===============================

app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", requestRouter);
app.use("/", userRouter);
app.use("/", paymentRouter);
app.use("/", chatRouter);
app.use("/", freelanceRouter);

app.use((err, req, res, next) => {
  if (err?.type === "entity.too.large") {
    return res.status(413).json({
      message:
        "Uploaded files are too large. Please use a smaller profile image or resume.",
    });
  }

  if (err) {
    console.error("Unhandled server error:", err);
    return res.status(500).json({ message: "Something went wrong on the server." });
  }

  next();
});

// ===============================
// Server & DB
// ===============================

const server = http.createServer(app);

initializeSocket(server);

connectDB()
  .then(() => {
    console.log("Database Connection Established...");
    server.listen(process.env.PORT || 8000, () => {
      console.log(`Server listening on port ${process.env.PORT || 8000}`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err);
  });
