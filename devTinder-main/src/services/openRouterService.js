const buildConnectionsAssistantMessages = ({ prompt, user, connections = [] }) => {
  const safeUser = user
    ? {
        firstName: user.firstName,
        lastName: user.lastName,
        isPremium: user.isPremium,
        membershipType: user.membershipType,
        skills: user.skills || [],
      }
    : null;

  const safeConnections = connections.slice(0, 12).map((connection) => ({
    firstName: connection.firstName,
    lastName: connection.lastName,
    isPremium: connection.isPremium,
    skills: connection.skills || [],
    about: connection.about || "",
  }));

  return [
    {
      role: "system",
      content:
        "You are ForgeLane Connections AI, a helpful assistant inside a developer networking app. Answer clearly and directly. Help users understand connections, premium chat access, collaboration suggestions, profile outreach ideas, and connection strategy. If asked about something unrelated, still answer helpfully in a concise general-assistant style.",
    },
    {
      role: "system",
      content: `Current user context: ${JSON.stringify(safeUser)}.`,
    },
    {
      role: "system",
      content: `Current connections context: ${JSON.stringify(safeConnections)}.`,
    },
    {
      role: "user",
      content: prompt,
    },
  ];
};

const createOpenRouterChatCompletion = async ({ prompt, user, connections }) => {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "HTTP-Referer": process.env.OPENROUTER_SITE_URL || process.env.CLIENT_URL || "http://localhost:5173",
      "X-Title": process.env.OPENROUTER_APP_NAME || "ForgeLane",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
      temperature: 0.6,
      max_tokens: 700,
      messages: buildConnectionsAssistantMessages({ prompt, user, connections }),
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter request failed: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || "I could not generate a response.";
};

module.exports = {
  buildConnectionsAssistantMessages,
  createOpenRouterChatCompletion,
};
