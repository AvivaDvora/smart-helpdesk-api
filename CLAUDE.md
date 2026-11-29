# CLAUDE.md — Smart Helpdesk

## Project purpose

This is a Node.js Express ES Modules backend for a Helpdesk/IT support system. During this unit, application data is stored in memory in service modules. Do not add a database, authentication, or authorization until later units explicitly require them.

## Technology

- Node.js
- Express using ES Modules (`import` / `export`)
- Zod for request and parameter validation
- swagger-ui-express and `src/docs/openapi.json`
- Node test runner for tests
- nodemon for development

## Domain model

### Categories

Categories represent support areas. Expected initial categories include Network, Hardware, Permissions, and Accounting.

Fields:

- `id`: positive integer
- `name`: trimmed string with a minimum length of 2 and a maximum length of 50

### Tickets

Each ticket is a support request.

Fields:

- `id`: positive integer
- `title`: trimmed string, 3–100 characters
- `description`: trimmed string, 10–2000 characters
- `categoryId`: positive integer identifying an existing category
- `priority`: `low`, `medium`, or `high`
- `status`: `open`, `in_progress`, or `resolved`

A newly created ticket always starts with status `open`. A category must exist before a ticket can be created.

## Required architecture

```text
HTTP request
  -> route
  -> validation middleware
  -> controller
  -> service
  -> in-memory array
  -> controller response
```

### Routes

Location: `src/routes/`

Routes define paths and HTTP methods. They attach Zod middleware and controllers. Routes must not contain business logic or in-memory data manipulation.

### Middleware

Location: `src/middleware/`

Middleware performs cross-cutting request concerns. The reusable Zod `validate(schema, source)` middleware must:

1. Select `req.body`, `req.params`, or another explicitly requested source.
2. Call `schema.safeParse(...)`.
3. Format `result.error.issues` into a `fieldErrors` object keyed by dot-separated field paths.
4. Create an error with `status = 400` and `fieldErrors`.
5. Pass failures to `next(error)`.
6. Replace the request source with `result.data` after success.
7. Call `next()` after success.

The global error handler must return consistent JSON and must map the status from the error, defaulting to 500.

### Controllers

Location: `src/controllers/`

Controllers only handle HTTP concerns:

- Read parsed values from `req`.
- Call a service.
- Return an HTTP status and JSON response.

Controllers must not implement business rules or mutate arrays directly.

### Services

Location: `src/services/`

Services own business logic and in-memory state. They may validate domain rules that Zod cannot know at runtime, including:

- Whether a referenced category exists.
- Whether a category name is duplicated.
- Whether a ticket exists before updating it.
- Whether a status transition is allowed.

Create HTTP-shaped errors in services by attaching a `status` property, then pass them to the global error handler.

### Schemas

Location: `src/schemas/`

Use Zod for input/schema validation:

- JSON shape and required properties.
- Primitive types and string lengths.
- Enum values.
- Parameter conversion and positive integer validation.
- Trimmed, normalized values.

Zod schemas must describe client input, not database or runtime authorization rules.

## Zod rules

- Prefer `safeParse()` in middleware because it returns success/error data without throwing during normal validation failures.
- Use `parse()` only when the data should be guaranteed valid or when invalid input is a programmer error.
- Export named schemas for reuse.
- Export TypeScript-compatible inferred types when needed with `z.infer<typeof schema>`.
- Apply `.trim()` before `.min()` or `.max()` when whitespace should not affect length.
- Never infer security authorization or record existence solely from Zod.
- Keep unknown fields out by relying on `z.object()` behavior, or explicitly reject unknown fields if the API requires strict payloads.

## Express ES Modules rules

- Package JSON must contain `"type": "module"`.
- Use `import` and `export`.
- Do not use `require`, `module.exports`, or `__dirname` directly.
- Derive `__dirname` with `fileURLToPath(import.meta.url)` and `path.dirname(...)` when a filesystem path is needed.
- Export the Express app from `src/app.js` and listen to the port in `src/server.js`.

## Error handling

There should be one global error handler registered after all routes.

Expected validation response:

```json
{
  "message": "Invalid request data",
  "fieldErrors": {
    "title": ["Too small: expected string to have >=3 characters"]
  }
}
```

Validation failures must use HTTP 400. Record-not-found failures must use HTTP 404. Duplicate domain records may use HTTP 409. Unexpected exceptions must use HTTP 500.

Do not expose stack traces or secrets to API clients.

## OpenAPI and Swagger synchronization

- `src/docs/openapi.json` is the API contract served at `/api-docs`.
- Every route must appear in `paths`.
- Every request body must match the corresponding Zod schema.
- Every required field, length limit, integer constraint, and enum must match Zod.
- Every documented success/error status must match the controller or service behavior.
- Document the common field error shape used by the global error handler.
- Keep the server URL and route prefixes synchronized with `src/app.js`.

Before considering a feature complete:

1. Inspect `src/routes/`.
2. Inspect `src/schemas/`.
3. Inspect controller status codes and response bodies.
4. Inspect service exceptions and status codes.
5. Update `src/docs/openapi.json`.
6. Restart or reload the server and verify `/api-docs`.

Future work should prefer OpenAPI generation or an automated schema-comparison test instead of relying only on manual synchronization.

## In-memory storage rules

- Arrays and counters live in service modules.
- Restarting the process resets data.
- Services must be the only modules that mutate the arrays.
- Do not assume data persists between server restarts.
- Preserve stable positive IDs by incrementing counters; do not reuse deleted IDs.

## Testing conventions

- Use the Node test runner and ES Modules.
- Test Zod schemas independently.
- Test middleware success and failure behavior.
- Test services for business rules and state changes.
- Test route behavior end-to-end when dependencies permit.
- Include invalid types, missing fields, enum violations, duplicate names, missing category IDs, and missing ticket IDs.
- Add tests in `test/` or `src/**/*.test.js`.

## Future database migration

When migration begins:

- Keep Zod and HTTP validation in the middleware where appropriate.
- Move array state and counters to database repositories or an ORM.
- Preserve service-level business rule checks.
- Do not put SQL or ORM calls directly in controllers or routes.
- Update OpenAPI if response fields or status codes change.

## Completion checklist

Before finishing an implementation, verify:

- No route or controller mutates in-memory arrays directly.
- Zod validates all user-controlled bodies and parameters.
- `safeParse()` failures reach the global error handler.
- `req.body` or `req.params` is replaced by the parsed data after success.
- Success and error status codes are accurate.
- Swagger UI loads at `/api-docs`.
- OpenAPI fields match Zod constraints.
- Dependencies are installed.
- The server starts without startup errors.
