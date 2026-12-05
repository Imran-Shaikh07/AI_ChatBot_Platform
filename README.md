# AI ChatBot Platform

AI ChatBot Platform is a full-stack AI workspace for focused conversations. Users can choose from eight specialist assistants, stream responses as they are generated, revisit saved conversations, and personalize their workspace. Administrators can review aggregate product activity and chatbot performance.

**Live demo:** [AI ChatBot Platform](https://ai-chatbot-platform-q5e0.onrender.com)

## Screenshots

### Dashboard

![Dashboard in dark theme](client/public/screenshots/dashboard-dark.png)

### AI specialists

![AI specialist selection](client/public/screenshots/specialist-selection.png)

### AI chat

![Conversation with the coding assistant](client/public/screenshots/ai-chat.png)

### Profile settings

![Profile and security settings](client/public/screenshots/profile-settings.png)

### Workspace settings

![Workspace preferences](client/public/screenshots/workspace-settings.png)

### Admin dashboard

![Admin analytics overview](client/public/screenshots/admin-analytics.png)

![Chatbot performance and user engagement](client/public/screenshots/chatbot-performance.png)

### Light theme

![Dashboard in light theme](client/public/screenshots/dashboard-light.png)

## Project overview

The platform brings several task-focused assistants into one authenticated application. It combines a Next.js web client with an Express API, MongoDB persistence, real-time conversation events, and Google's Gemini API for AI responses.

### Main features

- Eight focused assistants: Finance Advisor, Career Counselor, Coding Assistant, Study Tutor, Health & Wellness, Business Consultant, Writing Assistant, and Travel Planner.
- Streaming AI responses, saved conversation history, and live conversation events.
- Account registration and login, protected user data, and role-restricted admin access.
- Profile editing, profile photo uploads, response-style preferences, and light/dark themes.
- Message feedback and an admin dashboard with user activity, engagement, feedback, and response-time analytics.
- Responsive interface with a shared visual style across the dashboard, chat, profile, and settings pages.

## How the project works

```mermaid
flowchart LR
    Browser[Next.js browser client] -->|Cookie-authenticated REST requests| API[Express API]
    Browser <-->|Authenticated conversation events| Socket[Socket.IO]
    Socket --- API
    API -->|Users, conversations, messages, preferences| DB[(MongoDB)]
    API -->|Specialist prompt and recent messages| Gemini[Gemini API]
    Gemini -->|Generated response chunks| API
    API -->|Server-sent events| Browser
```

1. **Sign in and choose a specialist.** A user registers or signs in, then selects one of the eight specialists from the dashboard.
2. **Create or reopen a conversation.** The client calls the protected API. Conversations and messages are stored in MongoDB and scoped to their owner.
3. **Send a message.** The API validates the request, saves the user message, and builds the model context from the latest six saved messages and the selected specialist's instructions. User preferences such as assistant name and response style are applied where configured.
4. **Receive a streamed answer.** The server requests a streamed response from Gemini and forwards text chunks to the browser using Server-Sent Events (SSE). The chat can display the answer progressively instead of waiting for the complete response.
5. **Save and synchronize the result.** The completed assistant response and timing measurements are saved. Socket.IO broadcasts persisted messages to authenticated clients in the conversation room.
6. **Personalize and review.** Users can update their profile and preferences or rate assistant messages. Administrators can open `/admin` to review aggregate usage, engagement, feedback, and response-performance metrics.

## Project research and design rationale

The product and implementation were shaped around a few practical requirements identified while reviewing the project:

- **Make the starting point clear.** A single dashboard groups assistants by task, so users can choose a relevant tool without first writing a complex prompt.
- **Reduce perceived waiting.** Streaming text as it becomes available improves the interaction compared with buffering a complete answer before showing it. Actual response speed still depends on the model provider and network.
- **Keep context useful and bounded.** The API includes the latest six saved messages in the model request, preserving recent conversational context without sending an unlimited transcript on every turn.
- **Treat specialist areas differently.** Each assistant has its own instructions. Health and finance assistants are limited to general education and direct users to qualified professionals for decisions that need expert advice.
- **Support ongoing quality checks.** Message feedback and response timing give administrators signals about engagement and performance. The analytics dashboard presents aggregates rather than conversation text.
- **Protect accounts and conversations.** Authentication, role checks, rate limits, and ownership checks are applied by the API; Socket.IO connections are authenticated and conversation access is verified before joining a room.

This section describes the design rationale reflected in the codebase; it is not a claim of external benchmark testing.

## Use cases

- **Learning:** get explanations, step-by-step help, and study-plan suggestions.
- **Software development:** understand programming concepts, debug errors, and work through implementation questions.
- **Career preparation:** improve resumes, practice interview responses, and explore career paths.
- **Writing and communication:** draft or refine emails, reports, and other professional writing.
- **Business planning:** organize business ideas, plans, and marketing strategies.
- **Personal organization:** explore general budgeting, wellness habits, or travel itineraries.

AI responses can be inaccurate. Health and finance assistants provide general information only and are not substitutes for qualified medical or financial advice.

## Technology stack

| Technology | Purpose | Why it is used |
| --- | --- | --- |
| Next.js 16 and React 19 | Web application and interface | Next.js provides application routing and production builds; React supports reusable, interactive UI components. |
| Tailwind CSS 4 | Styling | Utility-first styling supports responsive layouts and consistent light and dark themes. |
| Node.js and Express 5 | API server | Provides the HTTP API, middleware, authentication, rate limiting, and SSE response streaming. |
| MongoDB and Mongoose 9 | Data storage | Stores users, preferences, conversations, and messages using models that fit the application's document-oriented data. |
| Google GenAI SDK | AI generation | Connects the server to Gemini and supports streamed model output. |
| Socket.IO 4 | Live conversation events | Delivers authenticated conversation updates to connected clients. |
| JWT, HTTP-only cookies, and bcryptjs | Authentication | Supports signed sessions, cookie-based browser authentication, and password hashing. |
| Vitest and Node.js test runner | Automated tests | Covers client and server behavior using the test runners already supported by each package. |

## Conclusion

AI ChatBot Platform combines specialist-guided AI conversations with saved history, personalization, and operational analytics in one workspace. Its separate client and API, streamed responses, and role-protected data provide a foundation that can be run locally and extended as the product grows. Because generated content depends on an external AI service, users should review important answers and consult qualified professionals for high-stakes decisions.
