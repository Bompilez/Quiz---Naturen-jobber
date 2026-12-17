const treeAndWaterAnimation = "./assets/animation/Trær og vann.json";

// Spørsmål, svaralternativer og fasit står samlet her.
const questions = [
    {
        title: "Trær gir skygge på varme dager. Hvordan kan de også kjøle ned omgivelsene?",
        illustration: "./assets/tre-og-skygge.png",
        animation: "./assets/animation/Trær skygge.json",
        illustrationTone: "peach",
        alt: "En person sitter i skyggen av et tre.",
        answers: [
            "Bladene reflekterer nesten alt sollyset som treffer dem",
            "Vann som fordamper fra bladene, tar opp varme fra omgivelsene",
            "Røttene henter opp kaldt grunnvann som kjøler ned lufta direkte",
        ],
        correctAnswer: "b",
        explanation: "Når vann fordamper fra bladene, tas varme opp i omgivelsene. Sammen med skyggen fra trekronen bidrar dette til svalere omgivelser på varme dager.",
    },
    {
        title: "Hvor stort kan vannopptaket til en stor bjørk bli på en varm dag med god tilgang på vann?",
        illustration: "./assets/bjork-og-vann.png",
        animation: treeAndWaterAnimation,
        illustrationTone: "yellow",
        alt: "En bjørk med vann tegnet i stammen og bakken.",
        answers: [
            "Rundt 5 liter på en dag",
            "Rundt 50 liter på en dag",
            "Rundt 500 liter på en dag",
        ],
        correctAnswer: "c",
        explanation: "En stor bjørk i fuktig jord kan ta opp omtrent 500 liter vann på en varm dag. Mye av vannet går videre ut gjennom bladene som vanndamp. Mengden varierer med treets størrelse, været og tilgangen på vann.",
    },
    {
        title: "Et grøntområde dekkes av tett asfalt. Hva vil vanligvis skje med regnvannet?",
        illustration: "./assets/asfalt.png?v=asphalt-band",
        animation: "./assets/animation/Asfalt.json?v=asphalt-band",
        illustrationTone: "asphalt",
        illustrationFit: "cover",
        alt: "En veivals kjører over en flate foran et grøntområde.",
        answers: [
            "Mer vann renner på overflaten og kan øke belastningen på avløpet",
            "Mer vann fordamper fra overflaten og kan redusere belastningen på avløpet",
            "Like mye vann trekker ned i bakken, men fordeles over et større område",
        ],
        correctAnswer: "a",
        explanation: "Tett asfalt slipper lite vann ned i bakken. Derfor renner mer regnvann på overflaten, og mer vann kan ende opp i avløpet.",
    },
    {
        title: "Hvordan kan furu bidra til å fange opp forurensningspartikler fra lufta også om vinteren?",
        illustration: "./assets/furu.png",
        animation: "./assets/animation/Furu.json",
        illustrationTone: "pine",
        alt: "En grønn furu omgitt av bare trær og små partikler.",
        answers: [
            "Den tar opp partikler gjennom røttene når temperaturen synker",
            "Den beholder nålene som partiklene kan feste seg på gjennom vinteren",
            "Den danner nye nåler gjennom vinteren som erstatter de forurensede",
        ],
        correctAnswer: "b",
        explanation: "Furu beholder nålene om vinteren. Forurensningspartikler fra lufta kan derfor feste seg på nålene også da.",
    },
    {
        title: "Du vil bruke et tre som naturlig aircondition for et bygg. Hvilken plassering bidrar mest direkte til å redusere solvarmen som slipper inn gjennom vinduene?",
        illustration: "./assets/tre-og-bygg.png",
        animation: "./assets/animation/Trær skygge 2 (5).json",
        illustrationTone: "blue",
        alt: "Et tre kaster skygge på et bygg med flere vinduer.",
        answers: [
            "At treet står i full sol, slik at fordampingen fra bladene blir størst mulig",
            "At trekronen skygger for solutsatte vinduer når det er varmest på dagen",
            "At treet står på skyggesiden av bygget, slik at lufta rundt det holder seg kjølig",
        ],
        correctAnswer: "b",
        explanation: "Når trekronen skygger for solutsatte vinduer, slipper mindre solvarme inn. Det kan redusere behovet for kjøling på varme dager.",
    },
];

const startScreen = document.querySelector("#start-screen");
const startButton = document.querySelector("#start-quiz");
const previewIllustration = document.querySelector("#preview-illustration");
const previewAnimation = document.querySelector("#preview-animation");
const quizPanel = document.querySelector("#quiz-panel");
const progress = document.querySelector("#quiz-progress");
const questionScreen = document.querySelector("#question-screen");
const questionTitle = document.querySelector("#question");
const form = document.querySelector("#quiz-form");
const answers = document.querySelector("#answers");
const answerTexts = answers.querySelectorAll(".quiz-answer-text");
const answerValues = Array.from(answers.querySelectorAll("input"), input => input.value);
const illustration = document.querySelector("#illustration");
const illustrationAnimation = document.querySelector("#illustration-animation");
const nextIllustration = new Image();
const card = document.querySelector(".quiz-card");
const cardFront = card.querySelector(".quiz-card-front");
const feedback = document.querySelector("#feedback");
const feedbackTitle = document.querySelector("#feedback-title");
const feedbackExplanation = document.querySelector("#feedback-explanation");
const submitButton = document.querySelector("#submit-answer");
const nextButton = document.querySelector("#next-question");
const nextButtonLabel = document.querySelector("#next-question-label");
const resultLeaves = document.querySelector("#result-leaves");
const resultScreen = document.querySelector("#result-screen");
const resultCopy = resultScreen.querySelector(".quiz-result-copy");
const resultTitle = document.querySelector("#result-title");
const resultSummary = document.querySelector("#result-summary");
const resultMobileScore = document.querySelector("#result-mobile-score");
const resultMessage = document.querySelector("#result-message");
const retryButton = document.querySelector("#try-again");
const reviewButton = document.querySelector("#review-answers");
const reviewScreen = document.querySelector("#review-screen");
const reviewTitle = document.querySelector("#review-title");
const reviewList = document.querySelector("#review-list");
const reviewItem = document.querySelector("#review-item");
const backToResultButton = document.querySelector("#back-to-result");

const winScore = 2;
const selectedAnswers = [];
const illustrationAnimations = new Map();
let questionIndex = 0;
let score = 0;
let stepAnimation;
let activeIllustrationAnimation;

progress.setAttribute("aria-valuemin", "0");
progress.setAttribute("aria-valuemax", questions.length);
const progressSegments = questions.map(() => document.createElement("span"));
progress.append(...progressSegments);

const updateLeafMotion = createResultLeafAnimation(resultLeaves);
const reducedQuizMotion = matchMedia("(prefers-reduced-motion: reduce)");
const quizView = new URLSearchParams(window.location.search).get("view");

function updateProgress(answeredCount) {
    progress.setAttribute("aria-valuenow", answeredCount);
    progress.setAttribute("aria-valuetext", `${answeredCount} av ${questions.length} spørsmål besvart`);
    progressSegments.forEach((segment, index) => {
        segment.classList.toggle("is-complete", index < answeredCount);
        segment.classList.toggle("is-current", index === answeredCount);
    });
}

function revealStep(element) {
    stepAnimation?.cancel();
    if (reducedQuizMotion.matches) return;

    stepAnimation = element.animate([
        { opacity: 0.6, transform: "translateY(6px)" },
        { opacity: 1, transform: "translateY(0)" },
    ], { duration: 180, easing: "cubic-bezier(0.2, 0.75, 0.25, 1)" });
}

function startQuiz() {
    startScreen.hidden = true;
    syncPreviewMotion();
    quizPanel.hidden = false;
    showQuestion();
}

function prepareIllustrationAnimation(question) {
    const path = question?.animation;
    if (!path || reducedQuizMotion.matches || !window.lottie) return;

    const cachedAnimation = illustrationAnimations.get(path);
    if (cachedAnimation) return cachedAnimation;

    const container = document.createElement("div");
    const player = window.lottie.loadAnimation({
        container,
        renderer: "svg",
        path,
        loop: true,
        autoplay: false,
        rendererSettings: {
            preserveAspectRatio: question.illustrationFit === "cover" ? "xMidYMax slice" : "xMidYMid meet",
        },
    });
    const animation = { container, player, ready: false };
    illustrationAnimations.set(path, animation);
    player.addEventListener("DOMLoaded", () => {
        animation.ready = true;
        syncPreviewMotion();
        syncIllustrationMotion();
    });
    player.addEventListener("error", () => {
        animation.ready = false;
        syncPreviewMotion();
        syncIllustrationMotion();
    });
    return animation;
}

function syncPreviewMotion() {
    const animation = startScreen.hidden
        ? undefined
        : prepareIllustrationAnimation({ animation: treeAndWaterAnimation });

    if (animation?.ready) {
        if (animation.container.parentElement !== previewAnimation) {
            previewAnimation.replaceChildren(animation.container);
        }
        previewAnimation.hidden = false;
        previewIllustration.hidden = true;
        animation.player.play();
    } else {
        const previousAnimation = illustrationAnimations.get(treeAndWaterAnimation);
        if (previousAnimation?.container.parentElement === previewAnimation) {
            previousAnimation.player.pause();
            previewAnimation.replaceChildren();
        }
        previewAnimation.hidden = true;
        previewIllustration.hidden = false;
    }
}

function syncIllustrationMotion() {
    const question = questions[questionIndex];
    const animation = questionScreen.hidden ? undefined : prepareIllustrationAnimation(question);
    const visibleAnimation = animation?.ready ? animation : undefined;

    if (activeIllustrationAnimation !== visibleAnimation) {
        activeIllustrationAnimation?.player.pause();
        if (visibleAnimation) illustrationAnimation.replaceChildren(visibleAnimation.container);
        else illustrationAnimation.replaceChildren();
        activeIllustrationAnimation = visibleAnimation;
    }

    illustrationAnimation.hidden = !visibleAnimation;
    illustration.hidden = Boolean(visibleAnimation) || !illustration.complete;

    if (!visibleAnimation) return;
    if (cardFront.inert) visibleAnimation.player.pause();
    else visibleAnimation.player.play();
}

function showQuestion() {
    const question = questions[questionIndex];

    questionTitle.textContent = question.title;
    const illustrationUrl = new URL(question.illustration, document.baseURI).href;
    if (illustration.src !== illustrationUrl) {
        illustration.hidden = true;
        illustration.src = illustrationUrl;
    }
    illustration.alt = question.alt;
    illustrationAnimation.setAttribute("aria-label", question.alt);
    card.dataset.illustrationTone = question.illustrationTone ?? "green";
    card.dataset.illustrationFit = question.illustrationFit ?? "contain";

    const upcomingQuestion = questions[questionIndex + 1];
    if (upcomingQuestion && upcomingQuestion.illustration !== question.illustration) {
        nextIllustration.src = upcomingQuestion.illustration;
    }
    prepareIllustrationAnimation(upcomingQuestion);

    answerTexts.forEach((text, index) => {
        text.textContent = question.answers[index];
    });

    form.reset();
    const markedOption = answers.querySelector(".quiz-option[data-result]");
    if (markedOption) delete markedOption.dataset.result;
    answers.disabled = false;
    card.classList.remove("is-flipped");
    cardFront.inert = false;
    feedback.inert = true;
    feedbackTitle.textContent = "";
    feedbackExplanation.textContent = "";
    delete feedback.dataset.result;
    submitButton.hidden = false;
    nextButton.hidden = true;

    updateProgress(questionIndex);

    resultScreen.hidden = true;
    resultLeaves.hidden = true;
    updateLeafMotion();
    questionScreen.hidden = false;
    syncIllustrationMotion();
    revealStep(questionTitle);
}

function showResult() {
    const didWin = score >= winScore;
    resultScreen.dataset.result = didWin ? "win" : "try-again";
    retryButton.hidden = score === questions.length;
    const scoreText = `${score} av ${questions.length} riktige`;
    resultSummary.textContent = `Du fikk ${scoreText}${didWin ? " – godt jobbet!" : ""}`;
    resultMobileScore.textContent = `det ble ${scoreText}.`;
    resultMessage.textContent = didWin
        ? "Nå kjenner du flere av naturens viktige egenskaper."
        : "Her er det mer å lære om naturen. Prøv gjerne én gang til!";
    questionScreen.hidden = true;
    syncIllustrationMotion();
    reviewScreen.hidden = true;
    resultScreen.hidden = false;
    if (resultLeaves.hidden) {
        resultLeaves.hidden = false;
        updateLeafMotion();
    }
    revealStep(resultCopy);
    resultTitle.focus();
}

startButton.addEventListener("click", () => {
    if (quizView === "launcher" && window.parent !== window) return;
    startQuiz();
    questionTitle.focus();
});

illustration.addEventListener("load", () => {
    if (illustration.currentSrc === illustration.src) syncIllustrationMotion();
});

illustration.addEventListener("error", () => {
    if (illustration.complete) syncIllustrationMotion();
});

reducedQuizMotion.addEventListener("change", syncIllustrationMotion);
reducedQuizMotion.addEventListener("change", syncPreviewMotion);

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const selectedAnswer = form.querySelector('input[name="answer"]:checked');
    if (!selectedAnswer || answers.disabled) return;

    const question = questions[questionIndex];
    selectedAnswers[questionIndex] = selectedAnswer.value;
    const isCorrect = selectedAnswer.value === question.correctAnswer;
    const result = isCorrect ? "correct" : "wrong";
    if (isCorrect) score += 1;

    selectedAnswer.closest(".quiz-option").dataset.result = result;
    feedback.dataset.result = result;
    feedbackTitle.textContent = isCorrect
        ? "Riktig!"
        : `Feil svar. Riktig svar er ${question.correctAnswer.toUpperCase()}.`;
    feedbackExplanation.textContent = question.explanation;

    card.classList.add("is-flipped");
    cardFront.inert = true;
    syncIllustrationMotion();
    feedback.inert = false;
    answers.disabled = true;
    submitButton.hidden = true;
    nextButtonLabel.textContent = questionIndex + 1 === questions.length ? "Se resultat" : "Neste spørsmål";
    nextButton.hidden = false;
    updateProgress(questionIndex + 1);
    feedback.focus();
});

nextButton.addEventListener("click", () => {
    if (questionIndex + 1 === questions.length) {
        showResult();
        return;
    }

    questionIndex += 1;
    showQuestion();
    questionTitle.focus();
});

retryButton.addEventListener("click", () => {
    score = 0;
    questionIndex = 0;
    selectedAnswers.length = 0;
    showQuestion();
    questionTitle.focus();
});

reviewButton.addEventListener("click", () => {
    const items = questions.map((question, index) => {
        const item = reviewItem.content.firstElementChild.cloneNode(true);
        const selected = selectedAnswers[index];
        const isCorrect = selected === question.correctAnswer;
        item.dataset.result = isCorrect ? "correct" : "wrong";
        item.querySelector("h2").textContent = question.title;
        item.querySelector(".quiz-review-selected").textContent = `Ditt svar: ${question.answers[answerValues.indexOf(selected)]}`;
        item.querySelector(".quiz-review-correct").textContent = isCorrect
            ? "Riktig!"
            : `Riktig svar: ${question.answers[answerValues.indexOf(question.correctAnswer)]}`;
        item.querySelector(".quiz-review-explanation").textContent = question.explanation;
        return item;
    });

    reviewList.replaceChildren(...items);
    resultScreen.hidden = true;
    reviewScreen.hidden = false;
    reviewTitle.focus();
});

backToResultButton.addEventListener("click", showResult);

if (quizView === "overlay") {
    startQuiz();
} else {
    syncPreviewMotion();
}
