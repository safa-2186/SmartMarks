// ===== quiz memory =====
let questions = [];
let currentQuestion = 0;
let chosenAnswers = [];

// short name to find something on the page by its id
function find(id) {
  return document.getElementById(id);
}

// ===== talk to the server =====
async function callServer(address, method, data) {
  let response, answer;

  try {
    response = await fetch(address, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    answer = await response.json();
  } catch (error) {
    alert("The server didn't answer. Is it running?");
    find("result").textContent = "";
    throw error;
  }

  if (!response.ok) {
    alert(answer.error);
    find("result").textContent = "";
    throw new Error(answer.error);
  }
  return answer;
}

// create a new element with some text and Tailwind classes
function createElement(type, text, style) {
  const element = document.createElement(type);
  element.textContent = text; // textContent never runs code (protects from XSS)
  element.className = style;
  return element;
}

// ===== change page =====
function show(pageName) {
  // hide all pages and remove the button colors
  for (const page of document.querySelectorAll(".page")) {
    page.classList.add("hidden");
  }
  for (const button of document.querySelectorAll(".nav")) {
    button.classList.remove("bg-[#D9F775]", "text-[#27154F]");
  }

  // show the one we want
  find(pageName).classList.remove("hidden");
  find("nav-" + pageName).classList.add("bg-[#D9F775]", "text-[#27154F]");

  if (pageName !== "home") {
    loadBookmarks();
  }
}

// ===== save =====
async function save(event) {
  event.preventDefault(); // stop the page from reloading

  const bookmark = {
    title: find("title").value,
    url: find("url").value,
    content: find("content").value,
  };

  await callServer("/api/bookmarks", "POST", bookmark);
  find("form").reset(); // empty the inputs
  find("popup").showModal();
}

// ===== list =====
async function loadBookmarks() {
  const bookmarks = await callServer("/api/bookmarks", "GET");

  // empty the old content first
  find("list").innerHTML = "";
  find("choice").innerHTML = "";
  find("result").innerHTML = "";

  for (const bookmark of bookmarks) {
    // add it to the dropdown
    find("choice").add(new Option(bookmark.title, bookmark.id));

    // make its card
    const card = createElement("div", "", "bg-white rounded-2xl p-5 mb-3 flex justify-between items-center shadow-md border-l-8 border-[#5B34C9] hover:-translate-y-1 transition");

    const link = createElement("a", "🔗 " + bookmark.title, "font-serif text-lg md:text-xl hover:underline min-w-0 break-words mr-3");
    link.href = bookmark.url;
    link.target = "_blank"; // open in a new tab

    const unsaveButton = createElement("button", "🔖", "");
    unsaveButton.title = "Unsave";
    unsaveButton.onclick = function () {
      unsave(bookmark.id);
    };

    card.append(link, unsaveButton);
    find("list").append(card);
  }
}

async function unsave(id) {
  await callServer("/api/bookmarks/" + id, "DELETE");
  loadBookmarks(); // reload the list, so it disappears
}

// ===== summary =====
async function getSummary() {
  const id = find("choice").value;
  find("result").textContent = "Thinking...";

  const data = await callServer("/api/summary/" + id, "GET");
  find("result").textContent = data.summary;
}

// ===== quiz =====
async function getQuiz() {
  const id = find("choice").value;
  const count = find("count").value;
  find("result").textContent = "Thinking...";

  const data = await callServer("/api/quiz/" + id + "?count=" + count, "GET");
  questions = data.questions;
  startQuiz();
}

function startQuiz() {
  currentQuestion = 0;
  chosenAnswers = []; // what we clicked for each question
  showQuestion();
}

function showQuestion() {
  const box = find("result");
  box.innerHTML = "";

  if (currentQuestion === questions.length) {
    showResults();
    return;
  }

  const question = questions[currentQuestion];
  const chosen = chosenAnswers[currentQuestion]; // undefined = not answered yet
  const counter = "Question " + (currentQuestion + 1) + " of " + questions.length;
  box.append(createElement("p", counter, "font-bold mb-2"));
  box.append(createElement("p", question.question, "bg-[#27154F] text-white rounded-xl p-4 mb-2"));

  for (let number = 0; number < question.options.length; number++) {
    let color = "bg-white";
    if (chosen !== undefined && number === question.answer) {
      color = "bg-green-300"; // the right answer
    } else if (chosen === number) {
      color = "bg-red-300"; // our wrong answer
    }

    const button = createElement("button", question.options[number], "block w-full text-left rounded-lg p-3 mb-2 " + color);
    button.disabled = chosen !== undefined; // only one try
    button.onclick = function () {
      chosenAnswers[currentQuestion] = number;
      showQuestion(); // redraw with the colors
    };
    box.append(button);
  }

  // arrows and quit
  if (currentQuestion > 0) {
    addButton(box, "← Previous", light, function () {
      currentQuestion = currentQuestion - 1;
      showQuestion();
    });
  }
  if (chosen !== undefined) {
    addButton(box, "Next →", dark, function () {
      currentQuestion = currentQuestion + 1;
      showQuestion();
    });
  }
  addButton(box, "Quit quiz", light, function () {
    box.innerHTML = "";
  });
}

function showResults() {
  const box = find("result");

  // count the right answers
  let score = 0;
  for (let i = 0; i < questions.length; i++) {
    if (chosenAnswers[i] === questions[i].answer) {
      score = score + 1;
    }
  }
  box.append(createElement("p", "Score: " + score + " / " + questions.length, "bg-[#D9F775] rounded-xl p-5 text-2xl mb-3"));

  // list what to review
  for (let i = 0; i < questions.length; i++) {
    const question = questions[i];
    if (chosenAnswers[i] !== question.answer) {
      const text = "To review: " + question.question + "\nAnswer: " + question.options[question.answer];
      box.append(createElement("p", text, "bg-white rounded-xl p-4 mb-3"));
    }
  }

  addButton(box, "Try again", dark, startQuiz);
  addButton(box, "Back to AI tools", light, function () {
    box.innerHTML = "";
  });
}

const dark = "bg-[#5B34C9] text-white";
const light = "bg-[#E8DFFF]";

function addButton(box, text, color, action) {
  const button = createElement("button", text, "rounded-lg px-4 py-3 mr-2 mb-2 " + color);
  button.onclick = action;
  box.append(button);
}

show("home"); // the first page we see