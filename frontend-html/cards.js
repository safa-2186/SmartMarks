// cards.js: study with flipcards
let cards = [];
let current = 0;      // which card we're on (0 = first)
let known = 0;        // how many we know
let turned = false;   // false = question, true = answer

async function start() {
  await showMenu("cards.html");
  try {
    const id = await showChoices();
    find("to-quiz").href = "quiz.html?id=" + id;
    cards = await callServer("/ai/cards/" + id, "POST"); // the saved ones, or new ones
    show("message", false);
    showCard();
  } catch (error) {
    find("message").textContent = error.message;
  }
}

function showCard() {
  const finished = current === cards.length;
  show("game", !finished);
  show("end", finished);
  if (finished) {
    find("result").textContent = `You know ${known} of ${cards.length} cards`;
    return;
  }

  const card = cards[current];
  find("count").textContent = `Card ${current + 1} of ${cards.length}`;
  find("known").textContent = known + " known";
  find("bar").style.width = (100 * (current + 1)) / cards.length + "%";
  find("side").textContent = turned ? "Answer" : "Question";
  find("text").textContent = turned ? card.answer : card.question;
  find("card").classList.toggle("green", turned); // the answer is green
  find("card").classList.toggle("purple", !turned);
}

function nextCard() {
  current++;
  turned = false;
  showCard();
}

find("card").onclick = function () {
  turned = !turned;
  showCard();
};
find("got").onclick = function () {
  known++;
  nextCard();
};
find("review").onclick = nextCard;
find("again").onclick = function () {
  current = 0;
  known = 0;
  turned = false;
  showCard();
};

start();
