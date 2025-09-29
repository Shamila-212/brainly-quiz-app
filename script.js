// =========================
// PAGE NAVIGATION
// =========================
function showForm() {
  document.getElementById("start-page").classList.add("hidden");
  document.getElementById("form-page").classList.remove("hidden");
}

// Handle quiz form submission
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("quiz-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const username = document.getElementById("username").value.trim();
      const stream = document.getElementById("stream").value;
      const numQuestions = parseInt(document.getElementById("numQuestions").value);
      const difficulty = document.getElementById("difficulty").value;

      // Save to localStorage (to use in quiz.html)
      localStorage.setItem("quizUser", username);
      localStorage.setItem("quizStream", stream);
      localStorage.setItem("quizNum", numQuestions);
      localStorage.setItem("quizDifficulty", difficulty);

      // Redirect to quiz page
      window.location.href = "quiz.html";
    });
  }
});

// =========================
// QUIZ LOGIC
// =========================
let currentQuestionIndex = 0;
let score = 0;
let timer;
let timeLeft = 30; // global default
let selectedQuestions = [];

document.addEventListener("DOMContentLoaded", () => {
  const quizPage = document.getElementById("quiz-page");
  if (quizPage) {
    startQuiz();
  }
});

function startQuiz() {
  const username = localStorage.getItem("quizUser") || "Player";
  const stream = localStorage.getItem("quizStream") || "general";
  const numQuestions = parseInt(localStorage.getItem("quizNum")) || 10;
  const difficulty = localStorage.getItem("quizDifficulty") || "easy";

  document.getElementById("welcome-text").innerText = `Good luck, ${username}!`;

  // Get questions based on stream
  let pool = questions[stream];

  // Filter difficulty (simple filter: easy=first 10, medium=next 10, hard=last 10)
  if (difficulty === "easy") pool = pool.slice(0, 10);
  if (difficulty === "medium") pool = pool.slice(5, 15);
  if (difficulty === "hard") pool = pool.slice(10, 20);

  // Shuffle and pick N questions
  selectedQuestions = shuffle(pool).slice(0, numQuestions);

  currentQuestionIndex = 0;
  score = 0;
  showQuestion();
}

function showQuestion() {
  clearInterval(timer);
  timeLeft = 30; // ✅ reset to 30s
  document.getElementById("timer").innerText = `Time left: ${timeLeft}s`;
  timer = setInterval(updateTimer, 1000);

  const q = selectedQuestions[currentQuestionIndex];
  document.getElementById("question").innerText = q.question;

  const optionsDiv = document.getElementById("options");
  optionsDiv.innerHTML = "";

  q.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.innerText = opt;
    btn.classList.add("option-btn");
    btn.onclick = () => checkAnswer(idx, btn);
    optionsDiv.appendChild(btn);
  });
}

function updateTimer() {
  timeLeft--;
  document.getElementById("timer").innerText = `Time left: ${timeLeft}s`;

  if (timeLeft <= 0) {
    clearInterval(timer);
    nextQuestion();
  }
}

function checkAnswer(selectedIndex, btn) {
  clearInterval(timer);

  const q = selectedQuestions[currentQuestionIndex];
  const buttons = document.querySelectorAll(".option-btn");

  buttons.forEach((b, idx) => {
    if (idx === q.answer) {
      b.classList.add("correct");
    }
    if (idx === selectedIndex && selectedIndex !== q.answer) {
      b.classList.add("wrong");
    }
    b.disabled = true;
  });

  // ✅ Correct scoring
  if (selectedIndex === q.answer) {
    score++;
  }

  console.log(`Answer chosen: ${selectedIndex}, Correct: ${q.answer}, Score: ${score}`);

  setTimeout(nextQuestion, 1200);
}

function nextQuestion() {
  currentQuestionIndex++;
  if (currentQuestionIndex < selectedQuestions.length) {
    showQuestion();
  } else {
    showResult();
  }
}

function showResult() {
  document.getElementById("quiz-page").classList.add("hidden");
  document.getElementById("result-page").classList.remove("hidden");

  const username = localStorage.getItem("quizUser") || "Player";
  document.getElementById("score-text").innerText =
    `${username}, you scored ${score} / ${selectedQuestions.length}! 🎉`;
}

function restartQuiz() {
  window.location.href = "index.html";
}

// =========================
// HELPER FUNCTION
// =========================
function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}
