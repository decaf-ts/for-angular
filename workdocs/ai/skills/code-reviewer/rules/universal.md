# Universal Rules — All Languages

These rules apply regardless of language. Load this file for every review, alongside the relevant `languages/*.md` file.

---

## Security

- Flag any string interpolation or concatenation used to build SQL, shell, or LDAP queries — require parameterized queries or a safe API
- Flag hardcoded credentials, API keys, tokens, or secrets anywhere in source — require environment variables or a secrets manager
- Flag user-controlled input passed to file system, process execution, or URL redirect APIs without validation
- Flag overly broad CORS or CSP policies

---

## Async / Concurrency

- Flag shared mutable state accessed from multiple threads/coroutines/tasks without synchronization
- Flag fire-and-forget async operations with no error handling path
- Flag timeouts missing on any network or I/O call
- Flag unbounded queues or thread pools with no backpressure mechanism

---

## Resource Management

- Flag any resource (file, socket, DB connection, HTTP connection) acquired without a guaranteed release path
- Flag connection pools not returned to the pool on all code paths (including exceptions)
- Flag unbounded collections that grow without eviction — potential memory leak
- Flag resources held open longer than the operation they serve

---

## Exception Handling

- Flag empty catch/except blocks — swallowed exceptions hide bugs silently
- Flag catching the broadest possible exception type (`Exception`, `Throwable`, `error`) where a specific type is appropriate
- Flag exceptions used for normal control flow (signaling "not found", etc.) — use return values or `Optional`
- Flag error context lost when re-throwing — always wrap with the original cause

---

## Performance

- Flag N+1 query patterns — loading a collection then querying for each item individually
- Flag unbounded queries or API calls with no pagination or limit
- Flag synchronous I/O on a thread or event loop that serves concurrent requests
- Flag large objects serialized/deserialized repeatedly when they could be cached
- Flag string concatenation in tight loops — use a builder or join

---

## False Positives — Do Not Flag

Patterns LLM reviewers commonly mis-flag. Skip them unless you have evidence specific to this codebase; the Confidence Gate in the agent applies. Adapted from the ECC code-reviewer agent (MIT).

- **"Add error handling"** where the caller, middleware, framework or a top-level handler already owns the error path. Trace one caller before flagging.
- **"Missing input validation"** on an internal function whose callers already validate, or whose types already constrain the value.
- **"Magic number"** for well-known constants (HTTP status codes, `0`/`1`/`-1`, common time and size units) and single-use locals whose meaning is obvious from the name.
- **"Function too long"** for an exhaustive `switch`/`match`, a configuration or mapping table, a test table, or generated code. Length is not complexity; the numeric thresholds are signals for the scripts, not findings.
- **"Missing documentation"** on a small internal helper whose name and signature already explain it.
- **"Possible null dereference"** when a preceding guard or the type system already narrows the value. Trace the type flow instead of pattern-matching on the access.
- **"N+1 query"** on a loop with fixed, tiny cardinality (iterating a handful of enum values) or on a path that already batches.
- **"Missing await" / unhandled async** on a call that is intentionally detached (logging, metrics, a queue push) and marked as such by a comment or `void`.
- **"Should use another language or type system"** in a file of an established stack. Match the project; never suggest a stack change in a review.
- **"Hardcoded value"** in tests, fixtures, examples and documentation snippets. Tests are supposed to hardcode expectations.
- **Security theater:** a non-cryptographic random (jitter, sampling, animation), or dynamic code loading in a surface that is explicitly a plugin or code-loading mechanism.

Before flagging anything on this list, ask: would a senior engineer on this team actually change it in review? If not, skip.
