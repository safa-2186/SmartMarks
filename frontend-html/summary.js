// summary.js: the summary of one page, and my notes
let bookmark, summary;
let isSimple = false; // false = normal version, true = simple version

async function showSummary() {
  await showMenu("summary.html");
  try {
    const id = chosenId(await callServer("/bookmarks"));
    if (!id) {
      throw new Error("Save a page on the Dashboard first.");
    }
    bookmark = await callServer("/bookmarks/" + id);
    find("title").textContent = bookmark.title;
    find("link").textContent = siteOf(bookmark.url);
    find("link").href = bookmark.url;
    find("score").textContent = bookmark.score === null ? "" : "Your last quiz: " + bookmark.score + "%";
    find("to-cards").href = "cards.html?id=" + id;
    find("to-quiz").href = "quiz.html?id=" + id;
    find("notes").value = bookmark.notes || "";

    summary = await callServer("/ai/summary/" + id, "POST"); // the saved one, or a new one
    showIdea();
    for (const point of summary.points) {
      const item = createElement("li", " " + point.text);
      item.prepend(createElement("b", point.title + ".", "font-semibold"));
      find("points").append(item);
    }
    show("summary");
    show("message", false);
  } catch (error) {
    find("message").textContent = error.message;
  }
}

function showIdea() {
  find("idea").textContent = isSimple ? summary.simple : summary.main;
  find("simple").textContent = isSimple ? "Show the normal version" : "Explain it simply";
}

find("simple").onclick = function () {
  isSimple = !isSimple;
  showIdea();
};

find("copy").onclick = async function () {
  if (!summary) return; // not ready yet
  const points = summary.points.map((point) => "- " + point.title + ": " + point.text);
  await navigator.clipboard.writeText(summary.main + "\n\n" + points.join("\n"));
  find("copy-text").textContent = "Copied";
};

find("save").onclick = async function () {
  try {
    await callServer("/bookmarks/" + bookmark.id, "PATCH", { notes: find("notes").value });
    find("save-text").textContent = "Note saved";
  } catch (error) {
    alert(error.message);
  }
};
find("notes").oninput = () => { find("save-text").textContent = "Save note"; };

find("delete").onclick = async function () {
  if (!confirm("Delete this page, its summary and your notes?")) return;
  try {
    await callServer("/bookmarks/" + bookmark.id, "DELETE");
    location.href = "resources.html";
  } catch (error) {
    alert(error.message);
  }
};

showSummary();
