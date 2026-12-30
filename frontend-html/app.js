// ===== quiz memory =====
let questions = [];
let currentQuestion = 0;
let score = 0;

// short name to find something on the page by its id
function find(id) {
  return document.getElementById(id);
}

// ===== talk to the server =====
async function callServer(address, method, data) {
  const response = await fetch(address, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const answer = await response.json();

  if (!response.ok) {
    alert(answer.error);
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

  await callServer("/bookmarks", "POST", bookmark);
  find("form").reset(); // empty the inputs
  find("popup").showModal();
}

// ===== list =====
async function loadBookmarks() {
  const bookmarks = await callServer("/bookmarks", "GET");

  // empty the old content first
  find("list").innerHTML = "";
  find("choice").innerHTML = "";
  find("result").innerHTML = "";

  for (const bookmark of bookmarks) {
    // add it to the dropdown
    find("choice").add(new Option(bookmark.title, bookmark.id));

    // make its card
    const card = createElement("div", "", "bg-white rounded-xl p-4 mb-3 flex justify-between");

    const link = createElement("a", bookmark.title, "underline");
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
  await callServer("/bookmarks/" + id, "DELETE");
  loadBookmarks(); // reload the list, so it disappears
}

// ===== summary =====
async function getSummary() {
  const id = find("choice").value;
  find("result").textContent = "Thinking...";

  const data = await callServer("/summary/" + id, "GET");
  find("result").textContent = data.summary;
}

// ===== quiz =====
async function getQuiz() {
  const id = find("choice").value;
  find("result").textContent = "Thinking...";

  const data = await callServer("/quiz/" + id, "GET");
  questions = data.questions;
  currentQuestion = 0;
  score = 0;
  showQuestion();
}

function showQuestion() {
  const box = find("result");
  box.innerHTML = "";

  // no more questions: show the score
  if (currentQuestion === questions.length) {
    const text = "Score: " + score + " / " + questions.length;
    box.append(createElement("p", text, "bg-[#D9F775] rounded-xl p-5 text-2xl"));
    return;
  }

  const question = questions[currentQuestion];
  box.append(createElement("p", question.question, "bg-[#27154F] text-white rounded-xl p-4 mb-2"));

  // one button for each option
  for (let number = 0; number < question.options.length; number++) {
    const button = createElement("button", question.options[number], "block w-full text-left bg-white rounded-lg p-3 mb-2");
    button.onclick = function () {
      checkAnswer(number);
    };
    box.append(button);
  }

  const quitButton = createElement("button", "Quit quiz", "bg-[#E8DFFF] rounded-lg px-4 py-2");
  quitButton.onclick = function () {
    box.innerHTML = "";
  };
  box.append(quitButton);
}

function checkAnswer(number) {
  if (number === Number(questions[currentQuestion].answer)) {
    score = score + 1;
  }
  currentQuestion = currentQuestion + 1;
  showQuestion();
}

show("home"); // the first page we see
