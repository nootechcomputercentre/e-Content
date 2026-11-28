// ============================================================
// NOOTECH ENGLISH COMPUTER LEARNING
// Chapter Loader, Quiz System and Ruffle Flash Integration
// ============================================================


// ------------------------------------------------------------
// 1. INITIALIZE CHAPTER PARAMETERS
// ------------------------------------------------------------

const params = new URLSearchParams(location.search);

const num = Math.max(
    1,
    Math.min(8, Number(params.get("c")) || 1)
);

let quizData = [];
let answers = [];

const $ = selector => document.querySelector(selector);


// ------------------------------------------------------------
// 2. HTML ESCAPE FUNCTION
// ------------------------------------------------------------

function esc(s) {
    return String(s).replace(
        /[&<>"']/g,
        c => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[c])
    );
}


// ------------------------------------------------------------
// 3. RUFFLE FLASH PLAYER
// ------------------------------------------------------------

function loadFlashActivity(container, swfPath) {

    // Check whether Ruffle has been loaded.
    if (!window.RufflePlayer) {

        container.innerHTML = `
            <p class="legacy">
                The Flash player could not be loaded.
                Please refresh the page.
            </p>
        `;

        console.error("RufflePlayer is not available.");

        return;
    }

    // Create the Ruffle player.
    const ruffle = window.RufflePlayer.newest();

    const player = ruffle.createPlayer();

    // Apply player dimensions.
    player.style.width = "100%";
    player.style.height = "480px";
    player.style.display = "block";

    // Add the player to the lesson.
    container.replaceChildren(player);

    // Load the original SWF activity.
    player.load(swfPath).catch(error => {

        console.error(
            "Ruffle activity error:",
            error
        );

        container.innerHTML = `
            <p class="legacy">
                This Flash activity could not be loaded.
                Please check the SWF file path and try again.
            </p>
        `;
    });
}


// ------------------------------------------------------------
// 4. LOAD CHAPTER AND QUIZ DATA
// ------------------------------------------------------------

async function loadChapter() {

    try {

        // Fetch the selected chapter and quiz data.
        const [chapterResponse, quizResponse] = await Promise.all([

            fetch(
                `data/chapter${String(num).padStart(2, "0")}.json`
            ),

            fetch("data/quizzes.json")

        ]);

        // Check for failed HTTP responses.
        if (!chapterResponse.ok) {
            throw new Error(
                `Chapter file not found: ${chapterResponse.status}`
            );
        }

        if (!quizResponse.ok) {
            throw new Error(
                `Quiz file not found: ${quizResponse.status}`
            );
        }

        // Convert responses to JSON.
        const chapter = await chapterResponse.json();

        const quizzes = await quizResponse.json();


        // ----------------------------------------------------
        // 5. UPDATE CHAPTER INFORMATION
        // ----------------------------------------------------

        document.title =
            chapter.title + " · English Computer Learning";

        $("#chapterTitle").textContent = chapter.title;

        $("#crumb").textContent = chapter.title;

        $("#chapterSummary").textContent =
            `Chapter ${num} · ${chapter.sections.length} lesson sections`;


        // ----------------------------------------------------
        // 6. LOAD LESSON SECTIONS
        // ----------------------------------------------------

        const body = $("#lessonBody");

        body.replaceChildren();

        chapter.sections.forEach((sectionData, sectionIndex) => {

            // Create a lesson section.
            const section = document.createElement("section");

            section.className = "lesson-section";

            // Add the section heading.
            const sectionHeading = document.createElement("h2");

            sectionHeading.textContent = sectionData.title;

            section.appendChild(sectionHeading);


            // ------------------------------------------------
            // 7. LOAD LESSON TOPICS
            // ------------------------------------------------

            sectionData.topics.forEach((topicData, topicIndex) => {

                // Create the topic article.
                const topic = document.createElement("article");

                topic.className = "topic";


                // --------------------------------------------
                // 8. ADD TOPIC TITLE AND LESSON CONTENT
                // --------------------------------------------

                const topicTitle =
                    topicData.title &&
                    topicData.title !== sectionData.title
                        ? `<h3>${esc(topicData.title)}</h3>`
                        : "";

                topic.innerHTML = `
                    ${topicTitle}

                    <div class="lesson-content">
                        ${topicData.html}
                    </div>
                `;


                // --------------------------------------------
                // 9. ADD FLASH ACTIVITY CONTAINER
                // --------------------------------------------

                if (topicData.legacy_media) {

                    const flashActivity =
                        document.createElement("div");

                    flashActivity.className = "flash-activity";

                    flashActivity.innerHTML = `
                        <h4>Interactive Activity</h4>

                        <div class="flash-player">
                            <p class="legacy">
                                Loading interactive activity...
                            </p>
                        </div>
                    `;

                    topic.appendChild(flashActivity);
                }


                // --------------------------------------------
                // 10. ADD TOPIC TO SECTION
                // --------------------------------------------

                section.appendChild(topic);


                // --------------------------------------------
                // 11. LOAD FLASH ACTIVITY WITH RUFFLE
                // --------------------------------------------

                if (topicData.legacy_media) {

                    const flashContainer =
                        topic.querySelector(".flash-player");

                    const swfPath = topicData.legacy_media;

                    loadFlashActivity(
                        flashContainer,
                        swfPath
                    );
                }

            });


            // ------------------------------------------------
            // 12. ADD SECTION TO THE LESSON BODY
            // ------------------------------------------------

            body.appendChild(section);

        });


        // ----------------------------------------------------
        // 13. INITIALIZE CHAPTER QUIZ
        // ----------------------------------------------------

        quizData = quizzes[num - 1]?.items || [];

        $("#startQuiz").addEventListener(
            "click",
            startQuiz
        );


        // ----------------------------------------------------
        // 14. PREVIOUS CHAPTER NAVIGATION
        // ----------------------------------------------------

        const previousButton = $("#prevChapter");

        previousButton.href =
            num > 1
                ? `chapter.html?c=${num - 1}`
                : "index.html";

        previousButton.textContent =
            num > 1
                ? "← Previous chapter"
                : "← Course home";


        // ----------------------------------------------------
        // 15. NEXT CHAPTER NAVIGATION
        // ----------------------------------------------------

        const nextButton = $("#nextChapter");

        nextButton.href =
            num < 8
                ? `chapter.html?c=${num + 1}`
                : "index.html";

        nextButton.textContent =
            num < 8
                ? "Next chapter →"
                : "Back to course →";


    } catch (error) {

        // ----------------------------------------------------
        // 16. HANDLE CHAPTER LOADING ERRORS
        // ----------------------------------------------------

        console.error(
            "Chapter loading error:",
            error
        );

        $("#chapterTitle").textContent =
            "Unable to load this chapter";

        $("#chapterSummary").textContent =
            "Check that the data folder and chapter JSON files were uploaded.";

    }

}


// ------------------------------------------------------------
// 17. START CHAPTER LOADING
// ------------------------------------------------------------

loadChapter();


// ============================================================
// 18. QUIZ SYSTEM
// ============================================================

function startQuiz() {

    answers = [];

    const box = $("#quizBody");

    box.innerHTML = "";


    // --------------------------------------------------------
    // 19. CHECK WHETHER QUIZ QUESTIONS EXIST
    // --------------------------------------------------------

    if (!quizData.length) {

        box.textContent =
            "No quiz questions were found for this chapter.";

        return;
    }


    // --------------------------------------------------------
    // 20. DISPLAY QUIZ QUESTIONS
    // --------------------------------------------------------

    quizData.forEach((questionData, questionIndex) => {

        const questionDiv = document.createElement("div");

        questionDiv.className = "quiz-question";

        questionDiv.innerHTML = `
            <p>
                <strong>
                    ${questionIndex + 1}.
                    ${esc(questionData.question)}
                </strong>
            </p>
        `;


        // ----------------------------------------------------
        // 21. DISPLAY ANSWER OPTIONS
        // ----------------------------------------------------

        questionData.answers.forEach((answerData, answerIndex) => {

            const label = document.createElement("label");

            label.innerHTML = `
                <input
                    type="radio"
                    name="q${questionIndex}"
                    value="${answerIndex}"
                >
                ${esc(answerData.text)}
            `;

            questionDiv.appendChild(label);

        });


        box.appendChild(questionDiv);

    });


    // --------------------------------------------------------
    // 22. CREATE SUBMIT BUTTON
    // --------------------------------------------------------

    const submitButton = document.createElement("button");

    submitButton.className = "primary";

    submitButton.textContent = "Submit answers";


    // --------------------------------------------------------
    // 23. VALIDATE ANSWERS AND CALCULATE SCORE
    // --------------------------------------------------------

    submitButton.addEventListener("click", () => {

        let score = 0;

        quizData.forEach((questionData, questionIndex) => {

            const selectedAnswer = box.querySelector(
                `input[name="q${questionIndex}"]:checked`
            );

            if (
                selectedAnswer &&
                questionData.answers[
                    Number(selectedAnswer.value)
                ]?.correct
            ) {
                score++;
            }

        });


        // ----------------------------------------------------
        // 24. DISPLAY FINAL RESULT
        // ----------------------------------------------------

        const result = document.createElement("p");

        result.className = "feedback";

        result.textContent =
            `Your score: ${score} / ${quizData.length} ` +
            `(${Math.round(score / quizData.length * 100)}%)`;

        box.appendChild(result);


        // ----------------------------------------------------
        // 25. DISABLE SUBMIT BUTTON
        // ----------------------------------------------------

        submitButton.disabled = true;

        submitButton.textContent = "Submitted";

    });


    box.appendChild(submitButton);

}
