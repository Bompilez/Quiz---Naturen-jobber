(() => {
    const script = document.currentScript;
    const launcherUrl = new URL("./index.html?view=launcher", script.src);
    const quizUrl = new URL("./index.html?view=overlay", script.src);
    const isSandboxed = window.origin === "null";
    const quizTargetOrigin = isSandboxed ? "*" : quizUrl.origin;
    const launcher = document.createElement("iframe");
    launcher.title = "Naturen jobber – start quiz";
    launcher.src = launcherUrl.href;
    Object.assign(launcher.style, {
        display: "block",
        width: "100%",
        height: "380px",
        maxHeight: "none",
        border: "0",
    });

    const dialog = document.createElement("dialog");
    dialog.setAttribute("aria-label", "Naturen jobber – quiz");
    Object.assign(dialog.style, {
        position: "fixed",
        inset: "0",
        width: "100%",
        height: "100vh",
        maxWidth: "none",
        maxHeight: "none",
        margin: "0",
        padding: "env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)",
        border: "0",
        background: "white",
        color: "#262a35",
        boxSizing: "border-box",
        overflow: "hidden",
    });
    dialog.style.height = "100dvh";

    const frame = document.createElement("iframe");
    frame.title = "Naturen jobber – quiz";
    Object.assign(frame.style, {
        display: "block",
        width: "100%",
        height: "100%",
        minHeight: "0",
        border: "0",
    });

    const page = document.documentElement;
    let previousOverflow;
    let overlayLoaded = false;

    function focusOverlay() {
        frame.contentWindow.postMessage({ type: "naturen-jobber:overlay" }, quizTargetOrigin);
    }

    function openQuiz() {
        if (dialog.open) return;
        if (!frame.isConnected) {
            frame.src = quizUrl.href;
            dialog.append(frame);
        }

        previousOverflow = page.style.overflow;
        dialog.showModal();
        page.style.overflow = "hidden";
        if (overlayLoaded) focusOverlay();
    }

    launcher.addEventListener("load", () => {
        launcher.contentWindow.postMessage({ type: "naturen-jobber:ready" }, quizTargetOrigin);
    });

    dialog.addEventListener("close", () => {
        page.style.overflow = previousOverflow;
        launcher.focus({ preventScroll: true });
        launcher.contentWindow.postMessage({ type: "naturen-jobber:focus-launcher" }, quizTargetOrigin);
    });

    frame.addEventListener("load", () => {
        overlayLoaded = true;
        if (dialog.open) focusOverlay();
    });

    window.addEventListener("message", (event) => {
        if (event.origin !== quizUrl.origin && !(isSandboxed && event.origin === "null")) return;

        const { type, height } = event.data ?? {};
        if (event.source === launcher.contentWindow) {
            if (type === "naturen-jobber:open") openQuiz();
            if (type === "naturen-jobber:height" && Number.isSafeInteger(height) && height > 0) {
                launcher.style.height = `${height}px`;
            }
        } else if (event.source === frame.contentWindow && type === "naturen-jobber:close" && dialog.open) {
            dialog.close();
        }
    });

    document.body.append(dialog);
    script.after(launcher);
})();
