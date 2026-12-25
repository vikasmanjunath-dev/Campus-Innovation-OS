"use client";

/** Last resort when the root layout itself fails. Renders its own document, with no dependency on app styles. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", colorScheme: "light dark", background: "Canvas", color: "CanvasText" }}>
        <main id="main" role="alert" style={{ maxWidth: 420, margin: "0 auto", padding: "96px 24px", textAlign: "center" }}>
          <h1 style={{ fontSize: 22, margin: "0 0 8px" }}>Something went wrong</h1>
          <p style={{ fontSize: 15, opacity: 0.75, margin: "0 0 20px" }}>The app could not load. Your work has not been changed.</p>
          <button
            onClick={reset}
            style={{ minHeight: 44, padding: "0 20px", fontSize: 15, borderRadius: 12, border: 0, background: "#0071e3", color: "#fff", cursor: "pointer" }}
          >
            Try again
          </button>
          {error.digest && <p style={{ fontSize: 12, opacity: 0.75, marginTop: 16 }}>Reference: {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
