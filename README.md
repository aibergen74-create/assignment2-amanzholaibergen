# Assignment 2 - Events REST API

- **Full Name:** Aibergen Amanzhol
- **Group:** SE-2538
- **Last Digit of Student ID:** 5 (ID: 252025)
- **Variant:** 5 - Events (`/api/events`)

## Installation and Running

Requires Node.js 22 or newer and Express 5 (`express`).

```bash
npm install
npm start
```

For development with automatic reload on file changes:

```bash
npm run dev
```

By default, the server listens on port `3000` (or `process.env.PORT` if set).

## API Endpoints

| Method | Path | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| `GET` | `/` | API information and endpoints list | `200` | `405` |
| `GET` | `/api/events` | List all events (supports `?city=<value>`) | `200` | — |
| `GET` | `/api/events/:id` | Get a single event by ID | `200` | `404` |
| `POST` | `/api/events` | Create a new event (`Location` header set) | `201` | `400` |
| `PUT` | `/api/events/:id` | Replace an existing event | `200` | `400`, `404` |
| `PATCH` | `/api/events/:id` | Partially update an existing event | `200` | `400`, `404` |
| `DELETE` | `/api/events/:id` | Delete an event | `204` | `404` |
| Unsupported | Any known path above | Method not allowed (`Allow` header) | — | `405` |
| Any | Any unknown path | Unknown route | — | `404` |

## Architecture

Each request passes through global middleware in `src/app.js`: `requestId` assigns `req.id` and `X-Request-Id`, `logger` prints the request summary when the response finishes, and `express.json()` parses the JSON body. Express then routes `GET /` or `/api/events` requests via `src/routes/events.routes.js`, which maps each path and HTTP method through `validate` or `methodNotAllowed` middleware to a controller function in `src/controllers/events.controller.js`. The controller reads `req.params`, `req.query`, and `req.body`, calls async methods in `src/models/events.model.js` (which handles validation rules and `fs/promises` persistence in `data/events.json`), and sends the HTTP status and JSON payload. Unmatched paths fall through to `notFound`, while malformed JSON or async errors are forwarded to the four-argument `errorHandler` at the end of the pipeline.

## What Express Replaced

Compared to Assignment 1 (pure Node.js `http` module), Express replaced:

1. **Server setup:** manual `http.createServer` callback is replaced by an `express()` app in `src/app.js` separated from `src/server.js`.
2. **Routing and URL parsing:** manual `new URL(...)`, trailing-slash trimming, regex path matching, and `if/else` method checks in Assignment 1's `router.js` are replaced by `express.Router()`, `router.route(path).all()`, `req.params`, and `req.query`.
3. **JSON body parsing:** manual stream chunk collection (`req.on('data')` / `Buffer.concat` / `JSON.parse` in `parseBody`) is replaced by `express.json()`.
4. **Response helpers:** custom `sendJson`, `sendNoContent`, and `sendError` wrappers around `res.writeHead` and `res.end` are replaced by `res.status()`, `res.json()`, `res.set()`, and `res.end()`.
5. **Error handling:** the top-level `try/catch` block in Assignment 1's `server.js` is replaced by Express 5 async error forwarding and the centralized `errorHandler(err, req, res, next)` middleware.

## AI Usage Statement

AI coding assistant was used to review Express 5 migration details, edge-case validation, and test cases; the MVC structure, implementation, and endpoint verification were checked manually.
