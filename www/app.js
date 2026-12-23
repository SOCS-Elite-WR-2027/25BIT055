const QUESTIONS = [
  {
    id: 1,
    category: "voting",
    topic: "Voting & Elections",
    question: "What should you do before election day to ensure your ballot is counted smoothly?",
    options: [
      "Verify your voter registration status and polling location in advance",
      "Wait until polls close to register online",
      "Bring a utility bill from another state",
      "Skip local races on the ballot"
    ],
    answer: 0,
    explanation: "Checking your registration and polling place ahead of time prevents last-minute surprises.",
    nextStep: "Next Step: Confirm your registration status and review a sample ballot."
  },
  {
    id: 2,
    category: "local",
    topic: "Local Gov",
    question: "How can a resident formally share input on a proposed city budget or zoning change?",
    options: [
      "Attend a public city council meeting and sign up for public comment",
      "Post anonymously on a private forum only",
      "Wait until the next federal election",
      "Contact a neighboring city's mayor"
    ],
    answer: 0,
    explanation: "Municipalities hold open public meetings with designated comment periods for residents.",
    nextStep: "Next Step: Check your local council calendar and agenda 48 hours before the meeting."
  },
  {
    id: 3,
    category: "rights",
    topic: "Rights & Duties",
    question: "Which action is both a civic duty and a way to ensure fair trials in your community?",
    options: [
      "Responding to a jury duty summons",
      "Ignoring official court mail",
      "Refusing to read local ordinances",
      "Avoiding public libraries"
    ],
    answer: 0,
    explanation: "Jury service is a core civic responsibility that upholds the right to a fair trial.",
    nextStep: "Next Step: Keep your address updated so you receive official civic notices."
  },
  {
    id: 4,
    category: "voting",
    topic: "Voting & Elections",
    question: "If you are unsure about local ballot measures, what is the most reliable way to prepare?",
    options: [
      "Read nonpartisan voter guides and official ballot summaries",
      "Guess based on the measure's title length",
      "Only read one-sided social media memes",
      "Ask a random stranger in line"
    ],
    answer: 0,
    explanation: "Official voter pamphlets and nonpartisan guides explain the fiscal and legal impact of each measure.",
    nextStep: "Next Step: Bookmark your local election office's voter guide."
  },
  {
    id: 5,
    category: "local",
    topic: "Local Gov",
    question: "Who is typically responsible for maintaining neighborhood streets, parks, and local water services?",
    options: [
      "City or municipal government",
      "The federal supreme court",
      "International trade agencies",
      "Private airlines"
    ],
    answer: 0,
    explanation: "Local governments manage everyday infrastructure like roads, parks, sanitation, and local utilities.",
    nextStep: "Next Step: Save your city's 311 or non-emergency service number."
  },
  {
    id: 6,
    category: "rights",
    topic: "Rights & Duties",
    question: "How can citizens request access to public government documents?",
    options: [
      "Submit a formal public records / Freedom of Information request",
      "Demand them verbally at a private residence",
      "They are never accessible to the public",
      "Only elected officials can view public budgets"
    ],
    answer: 0,
    explanation: "Public records laws allow citizens to request government documents, budgets, and meeting minutes.",
    nextStep: "Next Step: Locate your agency's public records portal."
  }
];

const state = {
  category: "all",
  filtered: [...QUESTIONS],
  index: 0,
  answered: false,
  score: Number(localStorage.getItem("playvia_score") || 0),
  streak: Number(localStorage.getItem("playvia_streak") || 0),
  bestStreak: Number(localStorage.getItem("playvia_best_streak") || 0),
  totalAnswered: Number(localStorage.getItem("playvia_total") || 0),
  totalCorrect: Number(localStorage.getItem("playvia_correct") || 0),
  history: JSON.parse(localStorage.getItem("playvia_history") || "[]")
};

function saveState() {
  localStorage.setItem("playvia_score", state.score);
  localStorage.setItem("playvia_streak", state.streak);
  localStorage.setItem("playvia_best_streak", state.bestStreak);
  localStorage.setItem("playvia_total", state.totalAnswered);
  localStorage.setItem("playvia_correct", state.totalCorrect);
  localStorage.setItem("playvia_history", JSON.stringify(state.history.slice(0, 10)));
}

function updateStatsUI() {
  document.getElementById("total-score").textContent = state.score;
  document.getElementById("streak-badge").textContent = `Streak: ${state.streak}`;
  document.getElementById("stat-points").textContent = state.score;
  const acc = state.totalAnswered ? Math.round((state.totalCorrect / state.totalAnswered) * 100) : 0;
  document.getElementById("stat-accuracy").textContent = `${acc}%`;
  document.getElementById("stat-completed").textContent = state.totalAnswered;
  document.getElementById("stat-streak").textContent = state.bestStreak;

  const historyList = document.getElementById("history-list");
  if (!state.history.length) {
    historyList.innerHTML = '<li class="empty-state">Complete a challenge in the Practice tab to see your improvement log.</li>';
  } else {
    historyList.innerHTML = state.history
      .map(item => `<li><span>${item.topic}</span><span>${item.correct ? "+10 pts" : "Reviewed"}</span></li>`)
      .join("");
  }
}

function renderQuestion() {
  const q = state.filtered[state.index];
  state.answered = false;

  document.getElementById("question-counter").textContent = `Question ${state.index + 1} of ${state.filtered.length}`;
  document.getElementById("question-topic").textContent = q.topic;
  document.getElementById("quiz-progress-fill").style.width = `${((state.index + 1) / state.filtered.length) * 100}%`;
  document.getElementById("question-text").textContent = q.question;

  const optionsList = document.getElementById("options-list");
  optionsList.innerHTML = "";
  q.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = opt;
    btn.addEventListener("click", () => handleAnswer(idx, btn));
    optionsList.appendChild(btn);
  });

  const feedbackBox = document.getElementById("feedback-box");
  feedbackBox.classList.add("hidden");
  feedbackBox.classList.remove("correct", "wrong");
  document.getElementById("next-btn").classList.add("hidden");
  document.getElementById("restart-btn").classList.add("hidden");
}

function handleAnswer(selectedIdx, btn) {
  if (state.answered) return;
  state.answered = true;

  const q = state.filtered[state.index];
  const isCorrect = selectedIdx === q.answer;
  const buttons = document.querySelectorAll(".option-btn");
  buttons.forEach((b, i) => {
    b.disabled = true;
    if (i === q.answer) b.classList.add("correct");
  });
  if (!isCorrect) btn.classList.add("wrong");

  state.totalAnswered += 1;
  if (isCorrect) {
    state.score += 10;
    state.streak += 1;
    state.totalCorrect += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;
  } else {
    state.streak = 0;
  }

  state.history.unshift({ topic: q.topic, correct: isCorrect });
  saveState();
  updateStatsUI();

  const feedbackBox = document.getElementById("feedback-box");
  feedbackBox.classList.remove("hidden");
  feedbackBox.classList.add(isCorrect ? "correct" : "wrong");
  document.getElementById("feedback-title").textContent = isCorrect ? "Correct! +10 Points" : "Not quite — here is the key detail:";
  document.getElementById("feedback-text").textContent = q.explanation;
  document.getElementById("feedback-next-step").textContent = q.nextStep;

  if (state.index < state.filtered.length - 1) {
    document.getElementById("next-btn").classList.remove("hidden");
  } else {
    document.getElementById("restart-btn").classList.remove("hidden");
  }
}

document.getElementById("next-btn").addEventListener("click", () => {
  state.index += 1;
  renderQuestion();
});

document.getElementById("restart-btn").addEventListener("click", () => {
  state.index = 0;
  renderQuestion();
});

document.getElementById("category-filters").addEventListener("click", (e) => {
  if (!e.target.classList.contains("chip")) return;
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  e.target.classList.add("active");
  state.category = e.target.dataset.cat;
  state.filtered = state.category === "all" ? [...QUESTIONS] : QUESTIONS.filter(q => q.category === state.category);
  state.index = 0;
  renderQuestion();
});

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
  });
});

document.getElementById("reset-progress-btn").addEventListener("click", () => {
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.totalAnswered = 0;
  state.totalCorrect = 0;
  state.history = [];
  saveState();
  updateStatsUI();
});

updateStatsUI();
renderQuestion();
