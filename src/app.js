// src/app.js

import { getUser, signIn, signOut } from "./auth.js";
import { getUserFragments } from "./api.js";

async function init() {
  // Get our UI elements
  const userSection = document.querySelector("#user");
  const loginBtn = document.querySelector("#login");
  const user = await getUser();

  if (user) {
    loginBtn.hidden = true;
    userSection.hidden = false;
    
    userSection.innerHTML = `
    <p>Welcome, ${user.username}!</p>
    <button id="logout">Logout</button>
      <div id="create-fragment">
        <textarea id="fragment-text" placeholder="Enter text here"></textarea><br>
        <button id="create-btn">Create Fragment</button>
      </div>
      <pre id="fragments-output"></pre>
    `;

    const logoutBtn = document.querySelector("#logout");
    logoutBtn.addEventListener("click", async () => {
      await signOut();
    });

    const createBtn = document.querySelector("#create-btn");
    const textInput = document.querySelector("#fragment-text");
    const output = document.querySelector("#fragments-output");

    createBtn.addEventListener("click", async () => {
      const text = textInput.value.trim();
      if (!text) return alert("Please enter some text");
      await createUserFragment(user, text);
      const updatedFragments = await getUserFragments(user);
      output.textContent = JSON.stringify(updatedFragments, null, 2);
    });

    try {
      const userFragments = await getUserFragments(user);
      output.textContent = JSON.stringify(userFragments, null, 2);
    } catch (error) {
      console.error("Failed to get fragments:", error);
    }
  } 
  else {
    userSection.hidden = true;
    loginBtn.hidden = false;
    loginBtn.addEventListener("click", async () => {
      console.log("Login button clicked!");
      await signIn();
    });
  }
}
addEventListener("DOMContentLoaded", init);
