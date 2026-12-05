# AI ChatBot Platform

AI ChatBot Platform is a full-stack AI workspace for focused conversations. Users can choose from eight specialist assistants, stream responses as they are generated, revisit saved conversations, and personalize their workspace. Administrators can review aggregate product activity and chatbot performance.

## Dashboard

![AI ChatBot Platform dashboard](client/public/screenshots/dashboard.png)

<sub>Dashboard view showing the workspace introduction and specialist selection.</sub>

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

## Getting started

### Requirements

- Node.js 20.9 or newer
- MongoDB, either local or hosted
- A Google Gemini API key

The client and server are installed and run separately. From the project root, install dependencies and create local environment files:

```powershell
Set-Location server
npm install
Copy-Item .env.example .env

Set-Location ..\client
npm install
Copy-Item .env.example .env.local
```

Update `server/.env` with a MongoDB connection string, a unique JWT secret, and a Gemini API key. Keep these values private and do not commit `.env` files.

Start the API and web client in separate terminals:

```powershell
# Terminal 1
Set-Location server
npm run dev
```

```powershell
# Terminal 2
Set-Location client
npm run dev
```

The web client runs at `http://localhost:3000`; the API runs at `http://localhost:5000`.

## Environment variables

### Server (`server/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port; defaults to `5000` or the hosting provider's port. |
| `NODE_ENV` | No | Set to `production` when deployed. |
| `CLIENT_URL` | Yes | Exact client origin, including scheme and port, with no path. |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Secret used to sign authentication tokens. Use a unique random value in production. |
| `JWT_EXPIRES_IN` | No | Token lifetime; defaults to `7d`. |
| `GEMINI_API_KEY` | Yes | Server-side Gemini API key. Never expose it to the client. |
| `GEMINI_MODEL` | No | Gemini model name; defaults to `gemini-3.5-flash-lite`. |
| `GEMINI_TIMEOUT_MS` | No | Positive request timeout in milliseconds; defaults to `60000`. |

Generate a production JWT secret with Node.js:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Client (`client/.env.local`)

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | No | API origin without a trailing slash or `/api`; defaults to `http://localhost:5000`. Set it before building the client. |

## Profile and data

Authenticated users can:

- Update their display name with `PATCH /api/profile`.
- Change their password with `PATCH /api/profile/password`.
- Upload a profile photo with `POST /api/profile/photo` using the multipart field `photo`.
- View their photo with `GET /api/profile/photo`.

Profile photos are limited to 2 MB and JPEG, PNG, or WebP. The API verifies the image signature and stores the image in MongoDB GridFS. The account email is read-only because changing it requires a separate verification flow.

## Tests and production build

Run the server tests:

```powershell
Set-Location server
npm test
```

Run the client tests, lint, and production build:

```powershell
Set-Location client
npm test
npm run lint
npm run build
```

GitHub Actions runs both test suites and the client production build on pushes and pull requests.

## Deploy on Render

The root [`render.yaml`](render.yaml) defines two Render web services:

| Service | Root directory | Build command | Start command |
| --- | --- | --- | --- |
| API | `server` | `npm ci` | `npm start` |
| Web client | `client` | `npm ci && npm run build` | `npm start` |

Both services are configured for Render's Free plan. The API health check uses `/api/health`. MongoDB is not included; use MongoDB Atlas or another externally hosted MongoDB database.

1. Push the complete project, including `render.yaml`, to the GitHub branch you plan to deploy. Do not include `.env`, `.env.local`, or `node_modules`.
2. In the [Render Dashboard](https://dashboard.render.com), choose **New → Blueprint**, connect the GitHub repository, and select the branch containing `render.yaml`.
3. When prompted, enter the actual Render web URL for `CLIENT_URL` on the API service and `NEXT_PUBLIC_API_URL` on the client service. Both values must be HTTPS origins only, with no trailing slash or `/api`. Set the client's API URL before its build.
4. On the API service, provide `MONGODB_URI` from Atlas and `GEMINI_API_KEY`. Render generates `JWT_SECRET` automatically. Configure Atlas Network Access and use a dedicated database user with a strong password.
5. After deployment, check `https://<api-service>.onrender.com/api/health`, then open the client service URL and test registration, login, and a chat response. If service URLs change, update `CLIENT_URL` and `NEXT_PUBLIC_API_URL`; rebuild and redeploy the client after changing its URL.

Render's Free web services spin down after 15 minutes without traffic and can take about a minute to start again. This can cause a long delay on the first request after inactivity. Choose a paid plan if the app needs to stay available without cold starts.

## Security notes

- Public registration cannot grant the administrator role; admin access is role-restricted.
- Keep Gemini keys, JWT secrets, and database credentials in Render's environment settings. Never commit them or put them in `NEXT_PUBLIC_*` variables.
- Production authentication cookies require HTTPS and use `SameSite=None`. Credentialed CORS and Socket.IO are restricted to the configured `CLIENT_URL`.
- Render's local filesystem is ephemeral. This app stores user data and profile photos in MongoDB, so configure Atlas before using the deployed app.

## Conclusion

AI ChatBot Platform combines specialist-guided AI conversations with saved history, personalization, and operational analytics in one workspace. Its separate client and API, streamed responses, and role-protected data provide a foundation that can be run locally and extended as the product grows. Because generated content depends on an external AI service, users should review important answers and consult qualified professionals for high-stakes decisions.
