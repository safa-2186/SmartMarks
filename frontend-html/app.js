// ===== quiz memory =====
let questions = []; // the quiz Phi-3 made
let currentQuestion = 0; // which one we're on (0 = first)
let chosenAnswers = []; // what we clicked for each question

// short name to find something on the page by its id
function find(id) {
  return document.getElementById(id);
}

// ===== talk to the server =====
// every save, list, delete, summary and quiz goes through here
async function callServer(address, method, data) {
  let response, answer; // made outside "try" so we can use them after

  try {
    response = await fetch(address, { // send the request and wait
      method: method, // GET = read, POST = send, DELETE = remove
      headers: { "Content-Type": "application/json" }, // "I'm sending JSON"
      body: JSON.stringify(data), // turn our object into text
    });
    answer = await response.json(); // turn the reply back into an object
  } catch (error) { // no reply at all
    alert("The server didn't answer. Is it running?");
    find("result").textContent = ""; // clear "Thinking..."
    throw error; // stop here
  }

  if (!response.ok) { // the server replied, but with an error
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
// all "pages" live in one HTML file, we just hide and show them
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
  find("nav-" + pageName).classList.add("bg-[#D9F775]", "text-[#27154F]"); // highlight its button

  if (pageName !== "home") { // the other two pages need the list
    loadBookmarks();
  }
}

// ===== save =====
async function save(event) {
  event.preventDefault(); // stop the page from reloading

  // collect what was typed
  const bookmark = {
    title: find("title").value,
    url: find("url").value,
    content: find("content").value,
  };

  await callServer("/api/bookmarks", "POST", bookmark);
  find("form").reset(); // empty the inputs
  find("popup").showModal(); // "Saved successfully"
}

// ===== list =====
async function loadBookmarks() {
  const bookmarks = await callServer("/api/bookmarks", "GET");

  // empty the old content first
  find("list").innerHTML = "";
  find("choice").innerHTML = "";
  find("result").innerHTML = "";

  for (const bookmark of bookmarks) { // one turn for each saved bookmark
    // add it to the dropdown
    find("choice").add(new Option(bookmark.title, bookmark.id)); // shows the title, remembers the id

    // make its card
    const card = createElement("div", "", "bg-white rounded-2xl p-5 mb-3 flex justify-between items-center shadow-md border-l-8 border-[#5B34C9] hover:-translate-y-1 transition");

    const link = createElement("a", "🔗 " + bookmark.title, "font-serif text-lg md:text-xl hover:underline min-w-0 break-words mr-3");
    link.href = bookmark.url;
    link.target = "_blank"; // open in a new tab

    const unsaveButton = createElement("button", "🔖", "");
    unsaveButton.title = "Unsave"; // text shown on mouse hover
    unsaveButton.onclick = function () {
      unsave(bookmark.id);
    };

    card.append(link, unsaveButton); // put both inside the card
    find("list").append(card); // put the card on the page
  }
}

async function unsave(id) {
  await callServer("/api/bookmarks/" + id, "DELETE");
  loadBookmarks(); // reload the list, so it disappears
}

// ===== summary =====
async function getSummary() {
  const id = find("choice").value; // the chosen bookmark
  find("result").textContent = "Thinking...";

  const data = await callServer("/api/summary/" + id, "GET");
  find("result").textContent = data.summary;
}

// ===== quiz =====
async function getQuiz() {
  const id = find("choice").value;
  const count = find("count").value; // how many questions
  find("result").textContent = "Thinking...";

  const data = await callServer("/api/quiz/" + id + "?count=" + count, "GET");
  questions = data.questions;
  startQuiz();
}

// also used by "Try again": same questions, fresh answers
function startQuiz() {
  currentQuestion = 0;
  chosenAnswers = []; // what we clicked for each question
  showQuestion();
}

function showQuestion() {
  const box = find("result");
  box.innerHTML = ""; // wipe the previous question

  if (currentQuestion === questions.length) { // past the last one
    showResults();
    return;
  }

  const question = questions[currentQuestion];
  const chosen = chosenAnswers[currentQuestion]; // undefined = not answered yet
  const counter = "Question " + (currentQuestion + 1) + " of " + questions.length; // +1 because we count from 0
  box.append(createElement("p", counter, "font-bold mb-2"));
  box.append(createElement("p", question.question, "bg-[#27154F] text-white rounded-xl p-4 mb-2"));

  // one button for each option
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
  if (currentQuestion > 0) { // no "Previous" on the first question
    addButton(box, "← Previous", light, function () {
      currentQuestion = currentQuestion - 1;
      showQuestion();
    });
  }
  if (chosen !== undefined) { // "Next" only after answering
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
    if (chosenAnswers[i] !== question.answer) { // only the wrong ones
      const text = "To review: " + question.question + "\nAnswer: " + question.options[question.answer]; // \n = new line
      box.append(createElement("p", text, "bg-white rounded-xl p-4 mb-3"));
    }
  }

  addButton(box, "Try again", dark, startQuiz);
  addButton(box, "Back to AI tools", light, function () {
    box.innerHTML = "";
  });
}

// the two button colors
const dark = "bg-[#5B34C9] text-white";
const light = "bg-[#E8DFFF]";

// makes a button, and says what happens on click
function addButton(box, text, color, action) {
  const button = createElement("button", text, "rounded-lg px-4 py-3 mr-2 mb-2 " + color);
  button.onclick = action;
  box.append(button);
}

show("home"); // the first page we see