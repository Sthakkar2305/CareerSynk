/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { format, isToday, isYesterday } from "date-fns";
import {
  ArrowLeftIcon,
  PaperAirplaneIcon,
  PaperClipIcon,
  MicrophoneIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { MicrophoneIcon as MicrophoneIconSolid } from "@heroicons/react/24/solid";
import { CheckBadgeIcon } from "@heroicons/react/20/solid";
import { createSocketConnection } from "../utils/socket";
import { BASE_URL } from "../utils/constants";

const formatMongoTime = (mongoDate) =>
  format(new Date(mongoDate), "h:mm a").toLowerCase();

const getDateLabel = (mongoDate) => {
  const date = new Date(mongoDate);

  if (isToday(date)) {
    return "Today";
  }

  if (isYesterday(date)) {
    return "Yesterday";
  }

  return format(date, "MMMM d, yyyy");
};

const formatLastSeen = (lastSeen) => {
  const date = new Date(lastSeen);
  const time = format(date, "h:mm a").toLowerCase();

  if (isToday(date)) {
    return `Last seen at ${time}`;
  }

  if (isYesterday(date)) {
    return `Last seen yesterday at ${time}`;
  }

  return `Last seen on ${format(date, "dd/MM/yyyy")} at ${time}`;
};

const Chat = () => {
  const { targetUserId } = useParams();
  const navigate = useNavigate();
  const user = useSelector((store) => store.user);
  const userId = user?._id;

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [targetUserData, setTargetUserData] = useState(null);
  const [loadingTargetUser, setLoadingTargetUser] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [connectionError, setConnectionError] = useState(null);
  const [targetUserStatus, setTargetUserStatus] = useState(null);
  const [isListening, setIsListening] = useState(false);

  const chatContainerRef = useRef(null);
  const socketRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      return undefined;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let finalTranscript = "";

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        if (event.results[index].isFinal) {
          finalTranscript += event.results[index][0].transcript;
        }
      }

      if (finalTranscript) {
        setNewMessage((prev) => prev + (prev ? " " : "") + finalTranscript);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Your browser does not support speech recognition.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (error) {
      console.error("Could not start speech recognition:", error);
    }
  };

  useEffect(() => {
    const fetchChatMessages = async () => {
      try {
        setLoadingMessages(true);
        setConnectionError(null);

        const chat = await axios.get(`${BASE_URL}/chat/${targetUserId}`, {
          withCredentials: true,
        });

        const chatMessages = (chat.data.messages || []).map((msg) => ({
          _id: msg._id,
          senderId: msg.senderId?._id || msg.senderId,
          firstName: msg.senderId?.firstName || "",
          lastName: msg.senderId?.lastName || "",
          text: msg.text,
          fileData: msg.fileData,
          fileType: msg.fileType,
          createdAt: msg.createdAt || new Date(),
        }));

        setMessages(chatMessages);
      } catch (error) {
        console.error("Error fetching chat messages:", error);
        setConnectionError(
          error.response?.data?.message || "Unable to load this conversation."
        );
      } finally {
        setLoadingMessages(false);
      }
    };

    const fetchTargetUser = async () => {
      try {
        setLoadingTargetUser(true);
        const targetUser = await axios.get(`${BASE_URL}/find/user/${targetUserId}`, {
          withCredentials: true,
        });

        const userData = targetUser.data.user;
        setTargetUserData(userData);
        setTargetUserStatus(
          userData.isOnline ? "online" : { lastSeen: userData.lastSeen }
        );
      } catch (error) {
        console.error("Error fetching target user:", error);
      } finally {
        setLoadingTargetUser(false);
      }
    };

    fetchChatMessages();
    fetchTargetUser();
  }, [targetUserId]);

  useEffect(() => {
    if (!userId) {
      return undefined;
    }

    const socketConnection = createSocketConnection();
    socketRef.current = socketConnection;

    socketConnection.on("connect", () => {
      socketConnection.emit("joinChat", { targetUserId });
    });

    socketConnection.on("connect_error", (error) => {
      setConnectionError(error.message || "Unable to connect to chat.");
    });

    socketConnection.on("messageReceived", (message) => {
      setMessages((prev) => [
        ...prev,
        {
          _id: message._id,
          senderId: message.senderId,
          firstName: message.firstName,
          lastName: message.lastName,
          text: message.text,
          fileData: message.fileData,
          fileType: message.fileType,
          createdAt: message.createdAt || new Date(),
        },
      ]);
    });

    socketConnection.on("connectionError", ({ message }) => {
      setConnectionError(message);
      setNewMessage("");
      setSelectedFile(null);
      setTargetUserStatus(null);

      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }

      setIsListening(false);
    });

    socketConnection.on("userStatus", ({ userId: statusUserId, status, lastSeen }) => {
      if (statusUserId === targetUserId) {
        setTargetUserStatus(status === "online" ? "online" : { lastSeen });
      }
    });

    return () => {
      socketConnection.disconnect();
    };
  }, [targetUserId, userId]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("File size must be under 5MB");
      return;
    }

    setSelectedFile(file);
  };

  const resetInput = () => {
    setNewMessage("");
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (isListening) {
      toggleListening();
    }
  };

  const sendMessage = () => {
    if ((!newMessage.trim() && !selectedFile) || connectionError || !socketRef.current) {
      return;
    }

    const baseMessage = {
      targetUserId,
      text: newMessage,
    };

    if (selectedFile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        socketRef.current.emit("sendMessage", {
          ...baseMessage,
          fileData: reader.result,
          fileType: selectedFile.type,
        });
        resetInput();
      };
      reader.readAsDataURL(selectedFile);
      return;
    }

    socketRef.current.emit("sendMessage", baseMessage);
    resetInput();
  };

  const groupedMessages = [];
  let currentDate = null;

  messages.forEach((message) => {
    const messageDate = format(new Date(message.createdAt), "yyyy-MM-dd");

    if (messageDate !== currentDate) {
      groupedMessages.push({
        type: "date",
        label: getDateLabel(message.createdAt),
      });
      currentDate = messageDate;
    }

    groupedMessages.push({
      type: "message",
      data: message,
    });
  });

  return (
    <div className="flex flex-col h-[88vh] lg:mx-32 text-white">
      <div className="flex flex-col h-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden relative">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/5 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <ArrowLeftIcon
              className="w-5 h-5 cursor-pointer hover:text-purple-400 transition"
              onClick={() => navigate(-1)}
            />

            {loadingTargetUser ? (
              <UserHeaderShimmer />
            ) : (
              <>
                <img
                  src={targetUserData?.photoUrl}
                  alt="user"
                  className="w-11 h-11 rounded-full object-cover border border-white/20"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold">
                      {targetUserData?.firstName} {targetUserData?.lastName}
                    </h2>
                    {targetUserData?.isPremium && (
                      <CheckBadgeIcon className="w-5 h-5 text-blue-400" />
                    )}
                  </div>

                  {!connectionError && (
                    <span className="text-xs text-gray-400">
                      {targetUserStatus === "online"
                        ? "Online"
                        : targetUserStatus?.lastSeen
                        ? formatLastSeen(targetUserStatus.lastSeen)
                        : ""}
                    </span>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto px-6 py-6 space-y-4 scroll-smooth pb-20"
        >
          {connectionError ? (
            <div className="flex-1 flex items-center justify-center text-red-400 text-lg">
              {connectionError}
            </div>
          ) : loadingMessages ? (
            <>
              <MessageShimmer />
              <MessageShimmer />
            </>
          ) : messages.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-lg">
              No messages yet
            </div>
          ) : (
            groupedMessages.map((item, index) =>
              item.type === "date" ? (
                <div key={`date-${index}`} className="flex justify-center">
                  <span className="text-xs px-4 py-1 bg-white/10 backdrop-blur-xl rounded-full text-gray-400">
                    {item.label}
                  </span>
                </div>
              ) : (
                <MessageBubble
                  key={item.data._id}
                  message={item.data}
                  isCurrentUser={item.data.senderId?.toString() === userId}
                />
              )
            )
          )}
        </div>

        {!connectionError && (
          <div className="absolute bottom-0 left-0 w-full px-6 py-4 border-t border-white/10 bg-white/5 backdrop-blur-md">
            {selectedFile && (
              <div className="absolute -top-12 left-6 bg-gray-800 text-white px-3 py-1.5 rounded-lg flex items-center gap-2 border border-gray-600 shadow-lg text-sm">
                <span className="truncate max-w-[150px]">{selectedFile.name}</span>
                <button
                  onClick={() => {
                    setSelectedFile(null);

                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  className="hover:text-red-400 transition"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-3">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-3 rounded-xl bg-white/10 hover:bg-white/20 transition"
                title="Attach file"
              >
                <PaperClipIcon className="w-5 h-5 text-white" />
              </button>

              <button
                onClick={toggleListening}
                className={`p-3 rounded-xl transition shadow-lg ${
                  isListening
                    ? "bg-red-500/20 text-red-500 animate-pulse border border-red-500/50"
                    : "bg-white/10 text-white hover:bg-white/20 border border-transparent"
                }`}
                title={isListening ? "Stop listening" : "Start voice typing"}
              >
                {isListening ? (
                  <MicrophoneIconSolid className="w-5 h-5" />
                ) : (
                  <MicrophoneIcon className="w-5 h-5" />
                )}
              </button>

              <input
                type="text"
                placeholder={isListening ? "Listening..." : "Type your message..."}
                value={newMessage}
                onChange={(event) => setNewMessage(event.target.value)}
                className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/10 focus:outline-none focus:ring-2 focus:ring-purple-500 transition placeholder-gray-400"
                onKeyDown={(event) => event.key === "Enter" && sendMessage()}
              />

              <button
                onClick={sendMessage}
                className="p-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-105 transition duration-300 shadow-lg"
              >
                <PaperAirplaneIcon className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const UserHeaderShimmer = () => (
  <div className="flex items-center gap-3 animate-pulse">
    <div className="w-10 h-10 rounded-full bg-gray-700" />
    <div className="space-y-2">
      <div className="h-4 bg-gray-700 rounded-md w-32" />
      <div className="h-3 bg-gray-700 rounded-md w-32" />
    </div>
  </div>
);

const MessageShimmer = () => (
  <>
    <div className="chat chat-start animate-pulse">
      <div className="chat-bubble" style={{ maxWidth: "80%" }}>
        <div className="h-4 bg-gray-700 rounded-md w-48" />
      </div>
    </div>
    <div className="chat chat-end animate-pulse">
      <div className="chat-bubble" style={{ maxWidth: "80%" }}>
        <div className="h-4 bg-gray-700 rounded-md w-48" />
      </div>
    </div>
  </>
);

const MessageBubble = ({ message, isCurrentUser }) => (
  <div className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}>
    <div
      className={`max-w-[75%] px-5 py-3 rounded-2xl relative ${
        isCurrentUser
          ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-br-md"
          : "bg-white/10 backdrop-blur-md border border-white/10 rounded-bl-md text-gray-200"
      }`}
    >
      {message.fileData && (
        <div className="mb-2">
          {message.fileType?.includes("image") ? (
            <img
              src={message.fileData}
              alt="attachment"
              className="rounded-lg max-h-60 object-contain w-full"
            />
          ) : (
            <a
              href={message.fileData}
              download="attachment"
              className="text-blue-200 underline text-sm font-medium"
            >
              Download file
            </a>
          )}
        </div>
      )}

      {message.text && <p className="break-words">{message.text}</p>}

      <span className="block text-[10px] opacity-70 mt-2 text-right">
        {formatMongoTime(message.createdAt)}
      </span>
    </div>
  </div>
);

export default Chat;
