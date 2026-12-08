import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
  message: string;
}

const RELOAD_KEY = "linuxtro-chunk-reloaded";

function isDynamicImportError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk/i.test(
    msg
  );
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    isChunkError: false,
    message: "",
  };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const chunk = isDynamicImportError(error);
    return {
      hasError: true,
      isChunkError: chunk,
      message: error instanceof Error ? error.message : String(error ?? "Unknown error"),
    };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    if (isDynamicImportError(error) && typeof window !== "undefined") {
      try {
        const last = sessionStorage.getItem(RELOAD_KEY);
        const now = Date.now();
        if (!last || now - Number(last) > 15_000) {
          sessionStorage.setItem(RELOAD_KEY, String(now));
          window.location.reload();
        }
      } catch {
        // Ignore storage errors in private mode
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="section">
          <div className="section-index">RECOVERY // PAGE RELOAD REQUIRED</div>
          <h1>{this.state.isChunkError ? "New Version Available" : "Something Went Wrong"}</h1>
          <p className="lead">
            {this.state.isChunkError
              ? "Site ကို update အသစ် deploy လုပ်ထားသဖြင့် browser cache ဟောင်းကို ပြန် refresh လုပ်ရန် လိုအပ်ပါသည်။"
              : "ဤစာမျက်နှာကို ဖွင့်ရာတွင် error တစ်ခု ဖြစ်ပွားခဲ့ပါသည်။"}
          </p>
          <p style={{ fontFamily: "var(--mono)", fontSize: "0.82rem", color: "var(--fg-2)" }}>
            {this.state.message}
          </p>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <button type="button" className="btn" onClick={() => window.location.reload()}>
              Reload Page
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                window.location.hash = "#/";
                window.location.reload();
              }}
            >
              Go Home
            </button>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}
