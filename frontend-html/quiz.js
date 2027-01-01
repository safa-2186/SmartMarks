// quiz.js: the quiz and its result
let id;
let questions = [];
let current = 0;   // which question we're on (0 = first)
let answers = [];  // what we clicked for each question

async function start() {
  await showMenu("quiz.html");
  try {
    id = await showChoices();
    find("to-summary").href = "summary.html?id=" + id;
    questions = await callServer("/ai/quiz/" + id, "POST"); // the saved quiz, or a new one
    show("message", false);
    show("game");
    showQuestion();
  } catch (error) {
    find("message").textContent = error.message;
  }
}

function showQuestion() {
  const question = questions[current];
  const answered = answers[current] !== undefined;

  find("count").textContent = `Question ${current + 1} of ${questions.length}`;
  find("bar").style.width = (100 * (current + 1)) / questions.length + "%";
  find("question").textContent = question.question;
  find("why").textContent = answered ? question.why : "Choose one answer.";
  find("next").textContent = current === questions.length - 1 ? "See my score" : "Next";
  find("next").disabled = !answered;
  show("previous", current > 0);

  const colors = ["purple", "blue", "yellow", "pink"];
  find("options").innerHTML = "";

  question.options.forEach(function (option, i) {
    const button = createElement("button", "", "button gap-3.5 min-h-13 w-full text-left");
    button.append(createElement("span", "ABCD"[i], colors[i] + " w-[30px] h-[30px] shrink-0 rounded-md grid place-items-center"));
    button.append(createElement("span", option, "flex-1"));
    button.disabled = answered;
    button.onclick = function () {
      answers[current] = i;
      showQuestion(); // draw it again, with the colors
    };

    if (answered && i === question.answer) { // the right answer turns green
      button.append(createElement("span", "Correct"));
      button.classList.add("green");
    } else if (answered && i === answers[current]) { // our wrong answer turns pink
      button.append(createElement("span", "Your answer"));
      button.classList.add("pink");
    }
    find("options").append(button);
  });
}

async function showResult() {
  const right = questions.filter((question, i) => question.answer === answers[i]).length;
  show("game", false);
  show("end");
  find("result").textContent = `You got ${right} out of ${questions.length}`;

  find("answers").innerHTML = "";
  questions.forEach(function (question, i) {
    const good = question.answer === answers[i];
    const row = createElement("div", "", "row flex items-start justify-between gap-4 px-5 py-4");
    const text = createElement("div", "");
    text.append(createElement("p", question.question, "font-semibold text-[15px]"));
    text.append(createElement("p", question.options[question.answer], "soft text-sm"));
    const mark = createElement("span", good ? " Correct" : " Wrong", (good ? "green" : "pink") + " rounded-md px-2.5 py-1 text-sm font-semibold whitespace-nowrap");
    mark.prepend(createIcon(good ? "fi-rr-check" : "fi-rr-cross"));
    row.append(text, mark);
    find("answers").append(row);
  });

  try { // save the score
    await callServer("/bookmarks/" + id, "PATCH", { score: Math.round((100 * right) / questions.length) });
  } catch (error) {
    alert("Your score wasn't saved. " + error.message);
  }
}

find("previous").onclick = function () {
  current--;
  showQuestion();
};
find("next").onclick = function () {
  if (current === questions.length - 1) {
    showResult();
  } else {
    current++;
    showQuestion();
  }
};
find("again").onclick = function () {
  current = 0;
  answers = [];
  show("end", false);
  show("game");
  showQuestion();
};

start();
