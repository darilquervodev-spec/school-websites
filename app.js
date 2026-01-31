// Secret admin code
const ADMIN_SECRET_CODE = "chs-principal-key";

// DOM elements
const heroSection = document.getElementById("hero-section");
const enterPortalBtn = document.getElementById("enter-portal-btn");

const signupForm = document.getElementById("signup-form");
const loginForm = document.getElementById("login-form");
const signupMessage = document.getElementById("signup-message");
const loginMessage = document.getElementById("login-message");

const authSection = document.getElementById("auth-section");
const dashboardSection = document.getElementById("dashboard-section");

const userNameSpan = document.getElementById("user-name");
const userEmailSpan = document.getElementById("user-email");
const userRoleSpan = document.getElementById("user-role");
const userPhotoImg = document.getElementById("user-photo");

const studentDashboard = document.getElementById("student-dashboard");
const teacherDashboard = document.getElementById("teacher-dashboard");
const adminDashboard = document.getElementById("admin-dashboard");

const studentBirthdaySpan = document.getElementById("student-birthday");
const studentGradeSpan = document.getElementById("student-grade");
const studentSectionSpan = document.getElementById("student-section");
const studentAverageSpan = document.getElementById("student-average");
const studentExamBody = document.getElementById("student-exam-body");
const gradeGraphDiv = document.getElementById("grade-graph");

const teacherStudentAverageSpan = document.getElementById("teacher-student-average");
const studentSelect = document.getElementById("student-select");
const teacherExamBody = document.getElementById("teacher-exam-body");
const examForm = document.getElementById("exam-form");
const examMessage = document.getElementById("exam-message");
const exportCsvBtn = document.getElementById("export-csv-btn");

const adminUserTable = document.getElementById("admin-user-table");

const showLoginBtn = document.getElementById("show-login");
const showSignupBtn = document.getElementById("show-signup");
const logoutBtn = document.getElementById("logout-btn");

const signupRoleSelect = document.getElementById("signup-role");
const adminSecretWrapper = document.getElementById("admin-secret-wrapper");
const adminSecretInput = document.getElementById("admin-secret");

const printReportBtn = document.getElementById("print-report-btn");

// Storage helpers
function getUsers() {
  return JSON.parse(localStorage.getItem("users") || "[]");
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function setCurrentUser(email) {
  localStorage.setItem("currentUserEmail", email);
}

function getCurrentUserEmail() {
  return localStorage.getItem("currentUserEmail");
}

function clearCurrentUser() {
  localStorage.removeItem("currentUserEmail");
}

function findUserByEmail(email) {
  const users = getUsers();
  return users.find((u) => u.email === email) || null;
}

function updateUser(updatedUser) {
  const users = getUsers();
  const idx = users.findIndex((u) => u.email === updatedUser.email);
  if (idx !== -1) {
    users[idx] = updatedUser;
    saveUsers(users);
  }
}

function calculateAverage(exams) {
  if (!exams || exams.length === 0) return null;
  const sum = exams.reduce((acc, e) => acc + (Number(e.percentage) || 0), 0);
  return (sum / exams.length).toFixed(2);
}

function getRemarksFromPercentage(percentage) {
  const p = Number(percentage);
  return p >= 75 ? "PASSED" : "FAILED";
}

// Hero: enter portal
enterPortalBtn.addEventListener("click", () => {
  heroSection.classList.add("hidden");
  authSection.classList.remove("hidden");
});

// Tabs
showLoginBtn.addEventListener("click", () => {
  showLoginBtn.classList.add("active");
  showSignupBtn.classList.remove("active");
  loginForm.classList.remove("hidden");
  signupForm.classList.add("hidden");
  loginMessage.textContent = "";
  signupMessage.textContent = "";
});

showSignupBtn.addEventListener("click", () => {
  showSignupBtn.classList.add("active");
  showLoginBtn.classList.remove("active");
  signupForm.classList.remove("hidden");
  loginForm.classList.add("hidden");
  loginMessage.textContent = "";
  signupMessage.textContent = "";
});

// Show/hide admin secret field
signupRoleSelect.addEventListener("change", () => {
  if (signupRoleSelect.value === "admin") {
    adminSecretWrapper.classList.remove("hidden");
  } else {
    adminSecretWrapper.classList.add("hidden");
    adminSecretInput.value = "";
  }
});

// Sign Up
signupForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("signup-name").value.trim();
  const birthdate = document.getElementById("signup-birthdate").value.trim();
  const gradeLevel = document.getElementById("signup-grade").value.trim();
  const section = document.getElementById("signup-section").value.trim();
  const photoUrl = document.getElementById("signup-photo").value.trim();
  const email = document.getElementById("signup-email").value.trim().toLowerCase();
  const password = document.getElementById("signup-password").value;
  const role = signupRoleSelect.value;

  const users = getUsers();
  const existing = users.find((u) => u.email === email);
  if (existing) {
    signupMessage.textContent = "An account with this email already exists.";
    signupMessage.className = "form-message error";
    return;
  }

  if (role === "admin") {
    const secret = adminSecretInput.value.trim();
    if (secret !== ADMIN_SECRET_CODE) {
      signupMessage.textContent = "Invalid admin secret code.";
      signupMessage.className = "form-message error";
      return;
    }
  }

  const newUser = {
    name,
    email,
    password,
    role,
    birthdate,
    gradeLevel,
    section,
    photoUrl,
    exams: []
  };

  users.push(newUser);
  saveUsers(users);

  signupMessage.textContent = "Account created successfully! You can now log in.";
  signupMessage.className = "form-message success";
  signupForm.reset();
  adminSecretWrapper.classList.add("hidden");
});

// Login
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;

  const users = getUsers();
  const user = users.find((u) => u.email === email && u.password === password);

  if (!user) {
    loginMessage.textContent = "Invalid email or password.";
    loginMessage.className = "form-message error";
    return;
  }

  setCurrentUser(user.email);
  loginMessage.textContent = "";
  showDashboard(user);
});

// Show dashboard based on role
function showDashboard(user) {
  heroSection.classList.add("hidden");
  authSection.classList.add("hidden");
  dashboardSection.classList.remove("hidden");

  userNameSpan.textContent = user.name;
  userEmailSpan.textContent = user.email;
  userRoleSpan.textContent = user.role.toUpperCase();

  if (user.photoUrl) {
    userPhotoImg.src = user.photoUrl;
    userPhotoImg.classList.remove("hidden");
  } else {
    userPhotoImg.classList.add("hidden");
  }

  studentDashboard.classList.add("hidden");
  teacherDashboard.classList.add("hidden");
  adminDashboard.classList.add("hidden");

  if (user.role === "student") {
    studentDashboard.classList.remove("hidden");
    renderStudentDashboard(user);
  } else if (user.role === "teacher") {
    teacherDashboard.classList.remove("hidden");
    populateStudentSelect();
    renderTeacherSelectedStudentExams();
  } else if (user.role === "admin") {
    adminDashboard.classList.remove("hidden");
    renderAdminTable();
  }
}

// Student dashboard
function renderStudentDashboard(student) {
  studentBirthdaySpan.textContent = student.birthdate || "N/A";
  studentGradeSpan.textContent = student.gradeLevel || "N/A";
  studentSectionSpan.textContent = student.section || "N/A";

  studentExamBody.innerHTML = "";
  (student.exams || []).forEach((exam) => {
    const tr = document.createElement("tr");
    tr.className = "exam-row " + (exam.percentage >= 75 ? "pass" : "fail");
    tr.innerHTML = `
      <td>${exam.subject}</td>
      <td>${exam.exam}</td>
      <td>${exam.actualScore}</td>
      <td>${exam.totalScore}</td>
      <td>${exam.percentage}%</td>
      <td>${exam.remarks}</td>
    `;
    studentExamBody.appendChild(tr);
  });

  const avg = calculateAverage(student.exams);
  studentAverageSpan.textContent = avg ? avg + "%" : "N/A";

  renderGradeGraph(student.exams);
}

// Simple grade graph
function renderGradeGraph(exams) {
  gradeGraphDiv.innerHTML = "";
  if (!exams || exams.length === 0) {
    gradeGraphDiv.textContent = "No exam data to display.";
    return;
  }

  exams.forEach((exam) => {
    const bar = document.createElement("div");
    bar.className = "grade-bar";

    const label = document.createElement("div");
    label.className = "grade-bar-label";
    label.textContent = exam.subject + " - " + exam.exam;

    const track = document.createElement("div");
    track.className = "grade-bar-track";

    const fill = document.createElement("div");
    fill.className = "grade-bar-fill";
    const width = Math.max(0, Math.min(100, exam.percentage));
    fill.style.width = width + "%";

    track.appendChild(fill);
    bar.appendChild(label);
    bar.appendChild(track);
    gradeGraphDiv.appendChild(bar);
  });
}

// Teacher: populate student dropdown
function populateStudentSelect() {
  const users = getUsers();
  const students = users.filter((u) => u.role === "student");

  studentSelect.innerHTML = "";
  if (students.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "No students available";
    studentSelect.appendChild(opt);
    return;
  }

  students.forEach((s, index) => {
    const opt = document.createElement("option");
    opt.value = s.email;
    opt.textContent = `${s.name} (${s.email})`;
    if (index === 0) opt.selected = true;
    studentSelect.appendChild(opt);
  });
}

// Teacher: render exams for selected student
function renderTeacherSelectedStudentExams() {
  const email = studentSelect.value;
  teacherExamBody.innerHTML = "";

  const student = findUserByEmail(email);
  if (!student) {
    teacherStudentAverageSpan.textContent = "N/A";
    return;
  }

  (student.exams || []).forEach((exam, index) => {
    const tr = document.createElement("tr");
    tr.className = "exam-row " + (exam.percentage >= 75 ? "pass" : "fail");
    tr.innerHTML = `
      <td><input value="${exam.subject}" data-field="subject" data-index="${index}" class="edit-input"></td>
      <td><input value="${exam.exam}" data-field="exam" data-index="${index}" class="edit-input"></td>
      <td><input value="${exam.actualScore}" data-field="actualScore" data-index="${index}" class="edit-input"></td>
      <td><input value="${exam.totalScore}" data-field="totalScore" data-index="${index}" class="edit-input"></td>
      <td>${exam.percentage}%</td>
      <td>${exam.remarks}</td>
      <td><button class="btn-secondary delete-btn" data-index="${index}">Delete</button></td>
    `;
    teacherExamBody.appendChild(tr);
  });

  attachEditListeners(student);
  attachDeleteListeners(student);

  const avg = calculateAverage(student.exams);
  teacherStudentAverageSpan.textContent = avg ? avg + "%" : "N/A";
}

// Teacher: edit exams
function attachEditListeners(student) {
  document.querySelectorAll(".edit-input").forEach((input) => {
    input.addEventListener("change", () => {
      const index = input.dataset.index;
      const field = input.dataset.field;
      let value = input.value;

      if (field === "actualScore" || field === "totalScore") {
        value = Number(value);
      }

      student.exams[index][field] = value;

      const exam = student.exams[index];
      if (field === "actualScore" || field === "totalScore") {
        if (exam.totalScore > 0) {
          exam.percentage = ((exam.actualScore / exam.totalScore) * 100).toFixed(2);
          exam.remarks = getRemarksFromPercentage(exam.percentage);
        }
      }

      updateUser(student);
      renderTeacherSelectedStudentExams();

      const currentUser = findUserByEmail(getCurrentUserEmail());
      if (currentUser && currentUser.role === "student" && currentUser.email === student.email) {
        renderStudentDashboard(student);
      }
    });
  });
}

// Teacher: delete exams
function attachDeleteListeners(student) {
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const index = btn.dataset.index;
      student.exams.splice(index, 1);
      updateUser(student);
      renderTeacherSelectedStudentExams();

      const currentUser = findUserByEmail(getCurrentUserEmail());
      if (currentUser && currentUser.role === "student" && currentUser.email === student.email) {
        renderStudentDashboard(student);
      }
    });
  });
}

// Teacher: change selected student
studentSelect.addEventListener("change", () => {
  examMessage.textContent = "";
  renderTeacherSelectedStudentExams();
});

// Teacher: add exam
examForm.addEventListener("submit", (e) => {
  e.preventDefault();
  examMessage.textContent = "";

  const email = studentSelect.value;
  const student = findUserByEmail(email);
  if (!student) {
    examMessage.textContent = "No student selected.";
    examMessage.className = "form-message error";
    return;
  }

  const subject = document.getElementById("exam-subject").value.trim();
  const examName = document.getElementById("exam-name").value.trim();
  const actualScore = Number(document.getElementById("exam-score").value);
  const totalScore = Number(document.getElementById("exam-total").value);

  if (totalScore <= 0) {
    examMessage.textContent = "Total score must be greater than 0.";
    examMessage.className = "form-message error";
    return;
  }

  const percentage = ((actualScore / totalScore) * 100).toFixed(2);
  const remarks = getRemarksFromPercentage(percentage);

  student.exams.push({
    subject,
    exam: examName,
    actualScore,
    totalScore,
    percentage,
    remarks
  });

  updateUser(student);

  examForm.reset();
  examMessage.textContent = "Exam record added.";
  examMessage.className = "form-message success";

  renderTeacherSelectedStudentExams();

  const currentUser = findUserByEmail(getCurrentUserEmail());
  if (currentUser && currentUser.role === "student" && currentUser.email === student.email) {
    renderStudentDashboard(student);
  }
});

// Teacher: export CSV
exportCsvBtn.addEventListener("click", () => {
  const email = studentSelect.value;
  const student = findUserByEmail(email);
  if (!student || !student.exams || student.exams.length === 0) return;

  const rows = [
    ["Subject", "Exam", "Actual", "Total", "Percentage", "Remarks"],
    ...student.exams.map(e => [
      e.subject,
      e.exam,
      e.actualScore,
      e.totalScore,
      e.percentage,
      e.remarks
    ])
  ];

  const csvContent = rows
    .map(r => r.map(String).map(v => `"${v.replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `${student.name.replace(/\s+/g, "_")}_exams.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

// Admin: render users
function renderAdminTable() {
  const users = getUsers();
  adminUserTable.innerHTML = "";

  users.forEach((u, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input value="${u.name}" data-index="${index}" data-field="name" class="admin-edit"></td>
      <td><input value="${u.email}" data-index="${index}" data-field="email" class="admin-edit"></td>
      <td>
        <select data-index="${index}" data-field="role" class="admin-edit">
          <option value="student" ${u.role === "student" ? "selected" : ""}>Student</option>
          <option value="teacher" ${u.role === "teacher" ? "selected" : ""}>Teacher</option>
          <option value="admin" ${u.role === "admin" ? "selected" : ""}>Admin</option>
        </select>
      </td>
      <td><input value="${u.birthdate || ""}" data-index="${index}" data-field="birthdate" class="admin-edit"></td>
      <td><input value="${u.gradeLevel || ""}" data-index="${index}" data-field="gradeLevel" class="admin-edit"></td>
      <td><input value="${u.section || ""}" data-index="${index}" data-field="section" class="admin-edit"></td>
      <td>
        <button class="btn-secondary admin-delete" data-index="${index}">Delete</button>
      </td>
    `;
    adminUserTable.appendChild(tr);
  });

  attachAdminEditListeners();
  attachAdminDeleteListeners();
}

// Admin: edit users
function attachAdminEditListeners() {
  document.querySelectorAll(".admin-edit").forEach((input) => {
    input.addEventListener("change", () => {
      const users = getUsers();
      const index = input.dataset.index;
      const field = input.dataset.field;

      users[index][field] = input.value;
      saveUsers(users);
      renderAdminTable();
    });
  });
}

// Admin: delete users
function attachAdminDeleteListeners() {
  document.querySelectorAll(".admin-delete").forEach((btn) => {
    btn.addEventListener("click", () => {
      const index = btn.dataset.index;
      const users = getUsers();
      const currentEmail = getCurrentUserEmail();

      if (users[index].email === currentEmail) {
        alert("You cannot delete your own admin account.");
        return;
      }

      users.splice(index, 1);
      saveUsers(users);
      renderAdminTable();
    });
  });
}

// Print report card (student)
printReportBtn.addEventListener("click", () => {
  window.print();
});

// Logout
logoutBtn.addEventListener("click", () => {
  clearCurrentUser();
  dashboardSection.classList.add("hidden");
  authSection.classList.add("hidden");
  heroSection.classList.remove("hidden");
});

// Auto-login
window.addEventListener("DOMContentLoaded", () => {
  const email = getCurrentUserEmail();
  if (!email) return;

  const user = findUserByEmail(email);
  if (user) showDashboard(user);
});

const themeToggleBtn = document.getElementById("theme-toggle-btn");

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  themeToggleBtn.textContent = "Light Mode";
}

themeToggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    localStorage.setItem("theme", "dark");
    themeToggleBtn.textContent = "Light Mode";
  } else {
    localStorage.setItem("theme", "light");
    themeToggleBtn.textContent = "Dark Mode";
  }
});