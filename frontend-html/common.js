// common.js: what every page needs

// dark mode: remember the choice in the browser
function setDark(on) {
  document.documentElement.classList.toggle("dark", on);
  localStorage.setItem("dark", on ? "yes" : "no");
}
setDark(localStorage.getItem("dark") === "yes");

// short name to find something on the page by its id
function find(id) {
  return document.getElementById(id);
}

// show or hide something
function show(id, visible = true) {
  find(id).classList.toggle("hidden", !visible);
}

// create a new element with some text and classes
function createElement(type, text, style) {
  const element = document.createElement(type);
  element.textContent = text; // textContent never runs code (protects from XSS)
  element.className = style || "";
  return element;
}

// create an icon from Flaticon, for example createIcon("fi-rr-home")
function createIcon(name) {
  const icon = createElement("i", "", "fi " + name);
  icon.setAttribute("aria-hidden", "true"); // only decoration: screen readers skip it
  return icon;
}

// every request to the server goes through here
async function callServer(address, method = "GET", data) {
  const response = await fetch("/api" + address, {
    method: method, // GET = read, POST = send, PATCH = change, DELETE = remove
    headers: { "Content-Type": "application/json" }, // "I'm sending JSON"
    body: JSON.stringify(data), // turn our object into text
  }).catch(() => {
    throw new Error("The server didn't answer. Is it running?");
  });

  const answer = await response.json(); // turn the reply back into an object
  if (response.status === 401 && !location.pathname.endsWith("login.html")) {
    location.href = "login.html"; // not signed in: go to the sign in page
  }
  if (!response.ok) {
    throw new Error(answer.error);
  }
  return answer;
}

// draw the menu and say who is signed in
async function showMenu(here) {
  // file, name in the menu, icon
  const links = [
    ["index.html", "Dashboard", "home"],
    ["resources.html", "My Resources", "book-alt"],
    ["summary.html", "Summaries", "document"],
    ["cards.html", "Flipcards", "playing-cards"],
    ["quiz.html", "Quiz", "brain"],
  ];

  find("menu").className = "px-4 py-5 flex flex-col gap-5 md:w-[220px] md:h-screen md:sticky md:top-0 md:gap-7";
  find("menu").innerHTML = `
    <a href="index.html" class="logo flex items-center gap-2.5 px-2 text-lg"><img src="logo.svg" alt="" width="30"> SmartMarks</a>
    <nav aria-label="Main" class="flex flex-wrap gap-0.5 md:flex-col"></nav>
    <a href="profile.html" class="md:mt-auto border-t border-(--line) px-3 pt-3.5 text-sm"><b id="user-name" class="block font-semibold">&nbsp;</b><span class="soft"><i class="fi fi-rr-user" aria-hidden="true"></i> Profile and settings</span></a>
    <p class="soft max-md:hidden px-3 text-xs">Uicons by <a href="https://www.flaticon.com/uicons" class="underline">Flaticon</a></p>`;

  for (const [file, name, icon] of links) {
    const link = createElement("a", name, file === here ? "here" : "");
    link.href = file;
    link.prepend(createIcon("fi-rr-" + icon));
    find("menu").querySelector("nav").append(link);
  }

  const user = await callServer("/auth/me");
  find("user-name").textContent = user.name;
  return user;
}

// "www.site.com/page" becomes "site.com"
function siteOf(url) {
  return new URL(url).hostname.replace("www.", "");
}

// green = you know it, yellow = almost, pink = study it again
function scoreColor(score) {
  if (score >= 90) return "green";
  return score >= 60 ? "yellow" : "pink";
}

// draw a list of saved pages (dashboard and My Resources)
// only My Resources gives "onRemove": then we also show the score and the bookmark button
function showList(bookmarks, onRemove) {
  const colors = ["purple", "green", "yellow", "blue", "pink"];
  find("list").innerHTML = ""; // empty it first

  for (const bookmark of bookmarks) {
    const row = createElement("div", "", "row flex flex-wrap items-center gap-x-4 gap-y-2.5 px-5 py-3.5");
    row.append(createElement("span", bookmark.title[0].toUpperCase(), colors[bookmark.id % 5] + " number w-9 h-9 rounded-lg grid place-items-center text-sm"));

    const text = createElement("div", "", "flex-[1_1_200px] min-w-0");
    text.append(createElement("p", bookmark.title, "font-semibold text-[15px] break-words"));
    text.append(createElement("p", siteOf(bookmark.url), "soft text-[13px]"));
    row.append(text);

    if (onRemove && bookmark.score !== null) {
      row.append(createElement("span", "Score " + bookmark.score + "%", scoreColor(bookmark.score) + " rounded-md px-2.5 py-1 text-[13px] font-semibold"));
    }
    const button = createElement("a", bookmark.summary ? "View summary" : "Summarize", "button w-[140px] whitespace-nowrap");
    button.href = "summary.html?id=" + bookmark.id;
    row.append(button);

    if (onRemove) { // full bookmark = saved. Click it to remove the page
      const remove = createElement("button", "", "remove w-11 h-11 rounded-lg grid place-items-center text-xl");
      remove.append(createIcon("fi-sr-bookmark"));
      remove.title = "Remove from saved";
      remove.setAttribute("aria-label", "Remove " + bookmark.title + " from saved");
      remove.onclick = () => onRemove(bookmark);
      row.append(remove);
    }
    find("list").append(row);
  }

  if (bookmarks.length === 0) {
    find("list").append(createElement("p", "No pages here yet.", "soft p-6 text-center"));
  }
}

// which page are we studying? "quiz.html?id=3" means bookmark 3
// no id in the address? take the last page I opened, or the newest one with a summary
function chosenId(bookmarks) {
  const inAddress = Number(new URLSearchParams(location.search).get("id"));
  const last = bookmarks.find((bookmark) => bookmark.id === Number(localStorage.getItem("last-page")));
  const newest = bookmarks.find((bookmark) => bookmark.summary) || bookmarks[0];

  const id = inAddress || last?.id || newest?.id;
  if (id) localStorage.setItem("last-page", id); // remember it for next time
  return id;
}

// fill the list of pages on top of the flipcards and the quiz
async function showChoices() {
  const bookmarks = await callServer("/bookmarks");
  if (bookmarks.length === 0) {
    throw new Error("Save a page on the Dashboard first.");
  }
  for (const bookmark of bookmarks) {
    find("choice").append(new Option(bookmark.title, bookmark.id));
  }
  const id = chosenId(bookmarks);
  find("choice").value = id;
  find("choice").onchange = () => { location.search = "?id=" + find("choice").value; }; // open the page again with the new id
  return id;
}
