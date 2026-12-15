(() => {
    const script = document.currentScript;
    const quizUrl = new URL("./index.html", script.src);
    const frame = document.createElement("iframe");
    const isSandboxed = window.origin === "null";
    const quizTargetOrigin = isSandboxed ? "*" : quizUrl.origin;

    frame.src = quizUrl.href;
    frame.title = "Naturen jobber – quiz";
    frame.style.display = "block";
    frame.style.width = "100%";
    frame.style.height = "380px";
    frame.style.maxHeight = "none";
    frame.style.border = "0";

    // Vertssiden lytter bare til høyder fra denne iframen.
    window.addEventListener("message", (event) => {
        if (event.source !== frame.contentWindow) return;
        if (event.origin !== quizUrl.origin && !(isSandboxed && event.origin === "null")) return;

        const { type, height } = event.data ?? {};
        if (type === "naturen-jobber:height" && Number.isSafeInteger(height) && height > 0) {
            frame.style.height = `${height}px`;
        }
    });

    frame.addEventListener("load", () => {
        frame.contentWindow.postMessage({ type: "naturen-jobber:ready" }, quizTargetOrigin);
    });

    script.after(frame);
})();
