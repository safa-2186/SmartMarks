// profile.js: my name, the quiz size, dark mode and sign out

async function showProfile() {
  const user = await showMenu("profile.html");
  find("name").value = user.name;
  find("email").value = user.email;
  find("quiz-count").value = user.quizCount;
  find("dark").checked = localStorage.getItem("dark") === "yes";
}

find("dark").onchange = () => setDark(find("dark").checked);

find("form").onsubmit = async function (event) {
  event.preventDefault(); // don't reload the page
  try {
    const user = await callServer("/auth/me", "PATCH", { name: find("name").value, quizCount: find("quiz-count").value });
    find("user-name").textContent = user.name;
    find("message").textContent = "Saved.";
  } catch (error) {
    find("message").textContent = error.message;
  }
};

find("logout").onclick = async function () {
  await callServer("/auth/logout", "POST");
  location.href = "login.html";
};

showProfile();
