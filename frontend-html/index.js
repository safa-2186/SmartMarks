// index.js: the dashboard

async function showDashboard() {
  const user = await showMenu("index.html");
  find("hello").textContent = "Welcome back, " + user.name.split(" ")[0];
  showBookmarks();
}

async function showBookmarks() {
  const bookmarks = await callServer("/bookmarks");
  const summarized = bookmarks.filter((bookmark) => bookmark.summary).length;
  find("saved").textContent = bookmarks.length;
  find("summaries").textContent = summarized;
  find("waiting").textContent = bookmarks.length - summarized;
  showList(bookmarks.slice(0, 4)); // only the 4 newest
}

// "Save page" and "Summarize" both save. Summarize also opens the summary
find("form").onsubmit = async function (event) {
  event.preventDefault(); // don't reload the page
  const button = event.submitter; // the button we clicked
  button.disabled = true;
  find("message").textContent = "Reading the page...";

  try {
    const saved = await callServer("/bookmarks", "POST", {
      url: find("url").value,
      title: find("page-title").value,
      content: find("content").value,
    });
    if (button.name === "summarize") {
      location.href = "summary.html?id=" + saved.id;
      return;
    }
    find("form").reset(); // empty the boxes
    show("paste", false);
    find("message").textContent = "Saved.";
    await showBookmarks();
  } catch (error) {
    find("message").textContent = error.message;
    if (error.message.includes("Paste its text")) {
      show("paste"); // we can't read this page: the user pastes the text
    }
  }
  button.disabled = false;
};

showDashboard();
