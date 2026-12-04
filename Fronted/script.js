
// Mobile navbar
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("show");
        menuToggle.setAttribute("aria-expanded", isOpen);
        menuToggle.textContent = isOpen ? "✕" : "☰";
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("show");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.textContent = "☰";
        });
    });
}

// Password visibility
document.querySelectorAll(".toggle-password").forEach(button => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.target);

        if (!input) return;

        const showPassword = input.type === "password";
        input.type = showPassword ? "text" : "password";
        button.textContent = showPassword ? "Hide" : "Show";
    });
});

// Signup form validation
const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const message = document.getElementById("signupMessage");

        if (!name || !email) {
            message.textContent = "Please fill all required fields.";
            return;
        }

        if (password.length < 8) {
            message.textContent =
                "Password must contain at least 8 characters.";
            return;
        }

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            return;
        }

        message.textContent =
            "Form validated! Backend registration still needs to be connected.";
    });
}



// ===== DASHBOARD FUNCTIONALITY =====

const subjectForm = document.getElementById("subjectForm");

if (subjectForm) {
    let subjects = [];

    const subjectList = document.getElementById("subjectList");
    const totalSubjects = document.getElementById("totalSubjects");
    const hardSubjects = document.getElementById("hardSubjects");
    const upcomingExams = document.getElementById("upcomingExams");
    const planResults = document.getElementById("studyPlanResults");
    const planMessage = document.getElementById("planMessage");

    const examDateInput = document.getElementById("examDate");

    // Prevent selecting past exam dates
    const today = new Date();
    const localToday = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    examDateInput.min = localToday;

    function updateStats() {
        totalSubjects.textContent = subjects.length;

        hardSubjects.textContent = subjects.filter(
            s => s.difficulty >= 4
        ).length;

        upcomingExams.textContent = subjects.filter(
            s => s.exam_date >= localToday
        ).length;
    }

    function displaySubjects() {
        if (subjects.length === 0) {
            subjectList.innerHTML = `
                <div class="empty-state">
                    <div>📚</div>
                    <h3>No subjects added yet</h3>
                    <p>Add your first subject to begin planning.</p>
                </div>`;
            updateStats();
            return;
        }

        subjectList.innerHTML = subjects.map((subject, index) => `
            <div class="subject-item">
                <div>
                    <h3>${escapeHTML(subject.name)}</h3>
                    <p>Exam: ${subject.exam_date} · Difficulty: ${subject.difficulty}/5</p>
                </div>
                <button class="delete-subject"
                        data-index="${index}"
                        aria-label="Delete ${escapeHTML(subject.name)}">
                    ✕
                </button>
            </div>
        `).join("");

        updateStats();
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    subjectForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("subjectName").value.trim();
        const examDate = examDateInput.value;
        const difficulty = Number(
            document.getElementById("difficulty").value
        );

        if (!name || !examDate || examDate < localToday) {
            alert("Enter a valid subject name and future exam date.");
            return;
        }

        subjects.push({
            name: name,
            exam_date: examDate,
            difficulty: difficulty
        });

        subjectForm.reset();
        examDateInput.min = localToday;

        displaySubjects();

        planResults.innerHTML = `
            <div class="empty-state">
                <div>🧠</div>
                <h3>Ready to generate your plan</h3>
                <p>Click the Generate My Study Plan button.</p>
            </div>`;

        planMessage.textContent = "";
    });

    // Delete subject
    subjectList.addEventListener("click", function(event) {
        const button = event.target.closest(".delete-subject");

        if (!button) return;

        subjects.splice(Number(button.dataset.index), 1);
        displaySubjects();
    });

    // Generate plan using Flask
    document.getElementById("generatePlan")
        .addEventListener("click", async function() {

        if (subjects.length === 0) {
            planMessage.textContent = "Please add subjects first.";
            return;
        }

        const button = this;
        button.disabled = true;
        button.textContent = "Generating...";
        planMessage.textContent = "";

        try {
            const response = await fetch("/generate-plan", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    subjects: subjects
                })
            });

            if (!response.ok) {
                throw new Error("Unable to generate study plan.");
            }

            const result = await response.json();

            planResults.innerHTML = result.map((item, index) => `
                <div class="plan-item">
                    <div>
                        <h3>${index + 1}. ${escapeHTML(item.subject)}</h3>
                        <p>Priority score: ${item.priority}</p>
                    </div>
                    <span class="priority-badge">
                        ${item.priority >= 1 ? "High Priority" :
                          item.priority >= 0.3 ? "Medium Priority" :
                          "Lower Priority"}
                    </span>
                </div>
            `).join("");

            planMessage.textContent = "Your study priority plan is ready!";

        } catch (error) {
            planMessage.textContent =
                "Error connecting to Flask. Please check your server.";
            console.error(error);
        } finally {
            button.disabled = false;
            button.textContent = "✨ Generate My Study Plan";
        }
    });

    displaySubjects();
}

// Mobile dashboard sidebar
const dashboardMenu = document.getElementById("dashboardMenu");
const sidebar = document.getElementById("sidebar");

if (dashboardMenu && sidebar) {
    dashboardMenu.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });
}
