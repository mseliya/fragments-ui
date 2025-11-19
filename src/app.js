// src/app.js
import { getUser, signIn, signOut } from "./auth.js";
import { createFragment, getUserFragments } from "./api.js";

const FRAGMENT_TYPES = [
  { value: "text/plain", label: "Plain text" },
  { value: "text/markdown", label: "Markdown" },
  { value: "application/json", label: "JSON (application/json)" },
];

function resetAuthUi({ userSection, loginBtn }) {
  userSection.hidden = true;
  loginBtn.hidden = false;
  loginBtn.addEventListener("click", async () => {
    console.log("Login button clicked!");
    await signIn();
  });
}

function buildAuthenticatedTemplate(user) {
  const typeOptions = FRAGMENT_TYPES.map(
    (type) => `<option value="${type.value}">${type.label}</option>`,
  ).join("");

  return `
    <div class="card p-3 mb-3">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h2 class="mb-0">Welcome, ${user.username}!</h2>
          <p class="text-muted mb-0">${user.email ?? ""}</p>
        </div>
        <div class="d-flex gap-2">
          <button id="refresh-fragments" class="btn btn-outline-secondary">Refresh</button>
          <button id="logout" class="btn btn-danger">Logout</button>
        </div>
      </div>
    </div>

    <div class="card p-3 mb-4">
      <h3>Create a Fragment</h3>
      <div class="row g-3">
        <div class="col-12 col-md-4">
          <label class="form-label fw-semibold" for="fragment-type">Fragment Type</label>
          <select class="form-select" id="fragment-type">
            ${typeOptions}
          </select>
        </div>
        <div class="col-12">
          <label class="form-label fw-semibold" for="fragment-content">Fragment Content</label>
          <textarea
            class="form-control"
            id="fragment-content"
            rows="4"
            placeholder="Enter the fragment content or JSON payload"
          ></textarea>
        </div>
        <div class="col-12 d-flex flex-wrap gap-2">
          <button id="create-btn" class="btn btn-primary">Create Fragment</button>
          <div id="create-status" class="align-self-center text-muted small"></div>
        </div>
      </div>
    </div>

    <div class="card p-3">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3 class="mb-0">Your Fragments</h3>
        <span id="fragment-count" class="text-muted"></span>
      </div>
      <div class="table-responsive">
        <table class="table table-striped table-hover table-sm mb-3">
          <thead>
            <tr>
              <th>ID</th>
              <th>Type</th>
              <th>Size (bytes)</th>
              <th>Created</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody id="fragments-table-body">
            <tr>
              <td colspan="5" class="text-center text-muted">No fragments loaded yet.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <details>
        <summary>Raw metadata</summary>
        <pre id="fragments-output" class="bg-dark text-white small rounded p-2 mb-0"></pre>
      </details>
    </div>
  `;
}

function renderFragmentsTable(fragments = []) {
  const tbody = document.querySelector("#fragments-table-body");
  if (!tbody) return;

  if (!fragments.length) {
    tbody.innerHTML =
      '<tr><td colspan="5" class="text-center text-muted">No fragments found yet.</td></tr>';
    return;
  }

  tbody.innerHTML = fragments
    .map(
      (fragment) => `
        <tr>
          <td class="text-break">${fragment.id}</td>
          <td>${fragment.type}</td>
          <td>${fragment.size}</td>
          <td>${formatDate(fragment.created)}</td>
          <td>${formatDate(fragment.updated)}</td>
        </tr>
      `,
    )
    .join("");
}

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return Number.isNaN(date.valueOf()) ? dateString : date.toLocaleString();
}

async function refreshFragments(user) {
  const output = document.querySelector("#fragments-output");
  const count = document.querySelector("#fragment-count");

  if (output) {
    output.textContent = "Loading...";
  }

  try {
    const data = await getUserFragments(user);
    const fragments = data?.fragments ?? [];
    renderFragmentsTable(fragments);

    if (output) {
      output.textContent = JSON.stringify(data, null, 2);
    }

    if (count) {
      count.textContent = `${fragments.length} fragment${fragments.length === 1 ? "" : "s"}`;
    }
  } catch (error) {
    console.error("Failed to load fragments", error);
    if (output) {
      output.textContent = `Failed to load fragments: ${error.message}`;
    }
    renderFragmentsTable([]);
    if (count) count.textContent = "0 fragments";
  }
}

async function handleCreateFragment(user) {
  const contentEl = document.querySelector("#fragment-content");
  const typeEl = document.querySelector("#fragment-type");
  const statusEl = document.querySelector("#create-status");

  if (!contentEl || !typeEl) return;

  const rawContent = contentEl.value.trim();
  if (!rawContent) {
    alert("Please enter some fragment content");
    return;
  }

  const type = typeEl.value;
  let preparedContent = rawContent;

  if (type === "application/json") {
    try {
      preparedContent = JSON.stringify(JSON.parse(rawContent));
    } catch (error) {
      alert("Invalid JSON. Please fix the JSON payload and try again.");
      return;
    }
  }

  try {
    if (statusEl) {
      statusEl.textContent = "Creating fragment...";
    }
    await createFragment(user, preparedContent, type);
    contentEl.value = "";
    if (statusEl) {
      statusEl.textContent = "Fragment created!";
    }
    await refreshFragments(user);
  } catch (error) {
    console.error("Unable to create fragment", error);
    if (statusEl) {
      statusEl.textContent = `Error: ${error.message}`;
    }
  }
}

async function init() {
  const userSection = document.querySelector("#user");
  const loginBtn = document.querySelector("#login");
  if (!userSection || !loginBtn) return;

  const user = await getUser();
  if (!user) {
    resetAuthUi({ userSection, loginBtn });
    return;
  }

  loginBtn.hidden = true;
  userSection.hidden = false;
  userSection.innerHTML = buildAuthenticatedTemplate(user);

  const logoutBtn = document.querySelector("#logout");
  logoutBtn?.addEventListener("click", signOut);

  const refreshBtn = document.querySelector("#refresh-fragments");
  refreshBtn?.addEventListener("click", () => refreshFragments(user));

  const createBtn = document.querySelector("#create-btn");
  createBtn?.addEventListener("click", () => handleCreateFragment(user));

  await refreshFragments(user);
}

addEventListener("DOMContentLoaded", init);
