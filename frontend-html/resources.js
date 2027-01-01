// resources.js: all my pages, with search and filter
let bookmarks = [];

async function showResources() {
  await showMenu("resources.html");
  bookmarks = await callServer("/bookmarks");
  update();
}

// keep only the pages that match the search and the filter
function update() {
  const word = find("search").value.toLowerCase();
  const filter = find("filter").value;

  showList(bookmarks.filter(function (bookmark) {
    const matchesWord = (bookmark.title + siteOf(bookmark.url)).toLowerCase().includes(word);
    const matchesFilter = filter === "all" || (filter === "yes") === Boolean(bookmark.summary);
    return matchesWord && matchesFilter;
  }), removeBookmark);
}

// click on the bookmark icon: delete the saved link
async function removeBookmark(bookmark) {
  if (!confirm(`Remove "${bookmark.title}"? Its summary and notes will be deleted too.`)) return;
  try {
    await callServer("/bookmarks/" + bookmark.id, "DELETE");
    bookmarks = bookmarks.filter((other) => other.id !== bookmark.id); // keep all the others
    update();
  } catch (error) {
    alert(error.message);
  }
}

find("search").oninput = update;
find("filter").onchange = update;
showResources();
