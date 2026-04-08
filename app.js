const API = "http://localhost:3000/users";

const form       = document.getElementById("user-form");
const nameInput  = document.getElementById("name");
const emailInput = document.getElementById("email");
const editId     = document.getElementById("edit-id");
const submitBtn  = document.getElementById("submit-btn");
const cancelBtn  = document.getElementById("cancel-btn");
const formTitle  = document.getElementById("form-title");
const userList   = document.getElementById("user-list");
const userCount  = document.getElementById("user-count");
const statusEl   = document.getElementById("status");

// ── Helpers ──────────────────────────────────────────────────────────────────

function showStatus(msg, type = "success") {
  statusEl.textContent = msg;
  statusEl.className = `status ${type}`;
  statusEl.classList.remove("hidden");
  setTimeout(() => statusEl.classList.add("hidden"), 3000);
}

function resetForm() {
  form.reset();
  editId.value = "";
  formTitle.textContent = "Add User";
  submitBtn.textContent = "Add User";
  cancelBtn.classList.add("hidden");
}

// ── Render ────────────────────────────────────────────────────────────────────

function renderUsers(users) {
  userCount.textContent = users.length;

  if (!users.length) {
    userList.innerHTML = '<p class="empty-msg">No users yet. Add one above!</p>';
    return;
  }

  userList.innerHTML = users.map(u => `
    <div class="user-card">
      <span class="user-id">#${u.id}</span>
      <span class="user-name">${escHtml(u.name)}</span>
      <span class="user-email">${escHtml(u.email)}</span>
      <div class="card-actions">
        <button class="btn-edit"   onclick="startEdit(${u.id}, '${escAttr(u.name)}', '${escAttr(u.email)}')">Edit</button>
        <button class="btn-delete" onclick="deleteUser(${u.id})">Delete</button>
      </div>
    </div>
  `).join("");
}

function escHtml(s)  { return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
function escAttr(s)  { return s.replace(/'/g, "\\'"); }

// ── API calls ─────────────────────────────────────────────────────────────────

async function fetchUsers() {
  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error("Failed to fetch users");
    renderUsers(await res.json());
  } catch (e) {
    showStatus(e.message, "error");
  }
}

async function createUser(name, email) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email }),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to create user");
  return res.json();
}

async function updateUser(id, name, email) {
  const res = await fetch(`${API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email }),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to update user");
  return res.json();
}

async function deleteUser(id) {
  if (!confirm("Delete this user?")) return;
  try {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete user");
    showStatus("User deleted.");
    fetchUsers();
  } catch (e) {
    showStatus(e.message, "error");
  }
}

// ── Edit mode ─────────────────────────────────────────────────────────────────

function startEdit(id, name, email) {
  editId.value      = id;
  nameInput.value   = name;
  emailInput.value  = email;
  formTitle.textContent = "Edit User";
  submitBtn.textContent = "Save Changes";
  cancelBtn.classList.remove("hidden");
  nameInput.focus();
}

// ── Form submit ───────────────────────────────────────────────────────────────

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name  = nameInput.value.trim();
  const email = emailInput.value.trim();
  const id    = editId.value;

  try {
    if (id) {
      await updateUser(id, name, email);
      showStatus("User updated successfully.");
    } else {
      await createUser(name, email);
      showStatus("User added successfully.");
    }
    resetForm();
    fetchUsers();
  } catch (err) {
    showStatus(err.message, "error");
  }
});

cancelBtn.addEventListener("click", resetForm);
document.getElementById("refresh-btn").addEventListener("click", fetchUsers);

// ── Init ──────────────────────────────────────────────────────────────────────
fetchUsers();
