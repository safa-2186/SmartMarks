// login.js: sign in, sign up and demo account
let isNew = false; // false = sign in, true = create an account

// change between "sign in" and "create an account"
find("switch").onclick = function () {
  isNew = !isNew;
  show("name-box", isNew);
  find("name").required = isNew;
  find("password").autocomplete = isNew ? "new-password" : "current-password";
  find("title").textContent = isNew ? "Create an account" : "Sign in to SmartMarks";
  find("send").textContent = isNew ? "Create account" : "Sign in";
  find("switch").textContent = isNew ? "I already have an account" : "Create an account";
  find("problem").textContent = "";
};

async function enter(address, data) {
  try {
    await callServer(address, "POST", data);
    location.href = "index.html"; // it worked: go to the dashboard
  } catch (error) {
    find("problem").textContent = error.message;
  }
}

find("form").onsubmit = function (event) {
  event.preventDefault(); // don't reload the page
  enter(isNew ? "/auth/signup" : "/auth/login", {
    name: find("name").value,
    email: find("email").value,
    password: find("password").value,
  });
};

find("demo").onclick = () => enter("/auth/demo");
