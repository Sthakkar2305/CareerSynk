# 🚀 DevBridge: The Developer Collaboration Network

![DevBridge Banner](https://via.placeholder.com/1200x400?text=DevBridge+-+Find+Your+Perfect+Coding+Match)
*Note: Replace the link above with an actual screenshot of your gorgeous new landing page!*

## 📖 Overview
DevBridge is an enterprise-grade, full-stack developer networking platform. Designed to bridge the gap between creators, it allows developers to discover, connect, and collaborate with peers who share their technical interests and project goals. 

Moving beyond standard CRUD applications, DevBridge features real-time WebSocket communication, an integrated AI coding assistant, secure FinTech payment routing, and complex NoSQL aggregation algorithms.

## ✨ Core Features
* **Intelligent Matchmaking:** An intuitive swipe-based interface powered by MongoDB aggregation pipelines to efficiently filter user feeds and prevent duplicate profile rendering.
* **Real-Time WebSockets:** Instant bi-directional messaging using `Socket.io` with secure, dynamically hashed private chat rooms.
* **DevAI (Virtual Assistant):** Seamless integration with the Google Gemini (`gemini-flash-latest`) LLM. The AI acts as a virtual participant in the chat ecosystem, intercepting specific socket events to provide instant coding assistance without bloating the database.
* **Premium Access Control:** Role-based access simulation using Stripe Checkout to unlock premium features and chat capabilities.
* **Enterprise Security:** Cryptographic password hashing (Bcrypt) and secure session management via HTTP-only JWT cookies.

## 🛠️ Tech Stack
* **Frontend:** React.js, Vite, Tailwind CSS, DaisyUI, Framer Motion, Redux Toolkit
* **Backend:** Node.js, Express.js, Socket.io
* **Database:** MongoDB (Mongoose ORM)
* **Third-Party APIs:** Google Generative AI (Gemini), Stripe API

## ⚙️ Local Installation & Setup

**1. Clone the repository**
\`\`\`bash
git clone https://github.com/yourusername/devbridge.git
\`\`\`

**2. Setup the Backend**
\`\`\`bash
cd Backend
npm install
\`\`\`
Create a `.env` file in the Backend directory with the following variables:
\`\`\`env
PORT=7777
DB_CONNECTION_STRING=your_mongodb_uri
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=your_stripe_key
GEMINI_API_KEY=your_google_ai_key
\`\`\`
Start the backend server:
\`\`\`bash
npm start
\`\`\`

**3. Setup the Frontend**
\`\`\`bash
cd Frontend
npm install
npm run dev
\`\`\`

## 👨‍💻 Developer
Crafted with precision by **Manank Pandya**