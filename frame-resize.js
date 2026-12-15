(() => {
    const quiz = document.querySelector(".quiz");
    const isStandalone = window.parent === window;
    const view = new URLSearchParams(window.location.search).get("view");
    const isOverlay = view === "overlay";
    quiz.classList.toggle("quiz--viewport", isStandalone || isOverlay);
    quiz.classList.toggle("quiz--overlay", isOverlay);
    if (isStandalone) return;

    window.addEventListener("message", function startResizing(event) {
        if (event.source !== window.parent) return;
        if (event.origin === "null" && window.origin !== "null") return;
        // I en isolert forhåndsvisning kan begge dokumenter ha en ugjennomsiktig opprinnelse.
        const hostTargetOrigin = event.origin === "null" ? "*" : event.origin;
        if (isOverlay && event.data?.type === "naturen-jobber:overlay") {
            const backButton = document.querySelector("#quiz-back");
            function closeOverlay() {
                window.parent.postMessage({ type: "naturen-jobber:close" }, hostTargetOrigin);
            }

            backButton.hidden = false;
            backButton.focus({ preventScroll: true });
            backButton.addEventListener("click", closeOverlay);
            window.addEventListener("keydown", (keyEvent) => {
                if (keyEvent.key !== "Escape" || keyEvent.defaultPrevented) return;
                keyEvent.preventDefault();
                closeOverlay();
            });
            window.addEventListener("message", (message) => {
                if (message.source === window.parent && message.origin === event.origin
                    && message.data?.type === "naturen-jobber:overlay") {
                    backButton.focus({ preventScroll: true });
                }
            });
            window.removeEventListener("message", startResizing);
            return;
        }
        if (event.data?.type !== "naturen-jobber:ready") return;
        quiz.classList.remove("quiz--viewport", "quiz--overlay");
        document.documentElement.classList.add("quiz--auto-height");

        if (view === "launcher") {
            const launcher = document.querySelector("#start-quiz");
            launcher.setAttribute("aria-haspopup", "dialog");
            launcher.addEventListener("click", () => {
                window.parent.postMessage({ type: "naturen-jobber:open" }, hostTargetOrigin);
            });
            window.addEventListener("message", (message) => {
                if (message.source === window.parent && message.origin === event.origin
                    && message.data?.type === "naturen-jobber:focus-launcher") {
                    launcher.focus({ preventScroll: true });
                }
            });
        }

        // Mål selve quizen. Høyden på dokumentet kan følge høyden iframen allerede har.
        function reportHeight() {
            const height = Math.ceil(quiz.getBoundingClientRect().height);
            window.parent.postMessage({ type: "naturen-jobber:height", height }, hostTargetOrigin);
        }

        const observer = new ResizeObserver(reportHeight);
        observer.observe(quiz, { box: "border-box" });
        reportHeight();
        window.removeEventListener("message", startResizing);
    });
})();
