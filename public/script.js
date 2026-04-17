const API = "/api/payments";
const STUDENT_API = "/api/students";
const DEPARTMENT_API = "/api/departments";
let allStudents = []; // Store all students for filtering

// ═══════════════════════════════════════════════════════════
// TAB SWITCHING
// ═══════════════════════════════════════════════════════════
function switchTab(tabName) {
    const titleMap = {
        payments: "Payment Dashboard",
        students: "Students List",
        departments: "Department List",
        analytics: "Analytics Dashboard"
    };

    // Hide all tabs
    document.querySelectorAll(".tab-content").forEach(tab => {
        tab.classList.remove("active");
    });

    // Remove active class from all buttons
    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    // Show selected tab
    document.getElementById(`tab-${tabName}`).classList.add("active");

    // Add active class to clicked button
    if (event?.target) {
        event.target.classList.add("active");
    }

    // Update page heading title
    const pageTitle = document.querySelector('.page-title');
    if (pageTitle) {
        pageTitle.textContent = titleMap[tabName] || pageTitle.textContent;
    }

    // Load data based on tab
    if (tabName === "payments") loadPaymentFormOptions();
    if (tabName === "students") loadStudents();
    if (tabName === "departments") loadDepartments();
    if (tabName === "analytics") loadAnalytics();
}

// ═══════════════════════════════════════════════════════════
// PAYMENT FUNCTIONS (EXISTING)
// ═══════════════════════════════════════════════════════════

// LOAD PAYMENTS
async function loadPayments() {
    const res = await fetch(API);
    const data = await res.json();

    const list = document.getElementById("paymentList");
    list.innerHTML = "";

    let total = 0;

    data.forEach(p => {
        total += Number(p.amount);

        const li = document.createElement("li");
        li.dataset.id = p._id;

        li.innerHTML = `
            <span class="payment-id">${p.studentId}</span>
            <span class="payment-amount">₱${p.amount}</span>
            <span class="payment-type">${p.type}</span>
            <div class="payment-actions">
                <button onclick="openReceipt('${p._id}')">Receipt</button>
                <button onclick="deletePayment('${p._id}')">Delete</button>
                <button onclick="updatePayment('${p._id}')">Edit</button>
            </div>
        `;

        list.appendChild(li);
    });

    document.getElementById("totalAmount").textContent =
        "₱" + total.toLocaleString('en-PH', { minimumFractionDigits: 2 });

    document.getElementById("totalCount").textContent = data.length;
    document.getElementById("latestDate").textContent =
        data.length ? data[data.length - 1].date : "—";
}

async function loadPaymentFormOptions() {
    await populateStudentSelect();
    await populateDepartmentSelect();
}

async function populateStudentSelect() {
    try {
        const res = await fetch(STUDENT_API);
        const students = await res.json();
        allStudents = students; // Store for later filtering
        
        const datalist = document.getElementById("studentOptions");
        datalist.innerHTML = "";

        students.forEach(s => {
            const option = document.createElement("option");
            option.value = `${s.studentId} — ${s.name}`;
            datalist.appendChild(option);
        });

        // Set up input filtering
        const input = document.getElementById("studentId");
        input.addEventListener("change", () => handleStudentSelection());
    } catch (err) {
        console.error("Error loading student options:", err);
    }
}

async function populateDepartmentSelect() {
    try {
        const res = await fetch(DEPARTMENT_API);
        const departments = await res.json();
        const datalist = document.getElementById("departmentOptions");
        datalist.innerHTML = "";

        departments.forEach(d => {
            const option = document.createElement("option");
            option.value = d.name;
            datalist.appendChild(option);
        });
    } catch (err) {
        console.error("Error loading department options:", err);
    }
}

function handleStudentSelection() {
    const input = document.getElementById("studentId").value;
    const nameInput = document.getElementById("name");
    const yearInput = document.getElementById("year");

    // Try to find student by ID or name
    let found = null;
    
    // Try exact match first (e.g., "S001" or "S001 — John Doe")
    found = allStudents.find(s => s.studentId === input || input.includes(s.studentId));
    
    if (found) {
        nameInput.value = found.name;
        if (!yearInput.value) {
            yearInput.value = found.enrollmentYear || "";
        }
        // Update the input to show full format
        document.getElementById("studentId").value = found.studentId;
    } else {
        nameInput.value = "";
    }
}

// ADD OR UPDATE PAYMENT
async function handleSubmit(e) {
    if (e) e.preventDefault(); 

    const id = document.getElementById("paymentId").value;

    const data = {
        studentId: document.getElementById("studentId").value,
        name: document.getElementById("name").value,
        department: document.getElementById("department").value,
        year: document.getElementById("year").value,
        amount: document.getElementById("amount").value,
        type: document.getElementById("type").value,
        date: document.getElementById("date").value
    };

    if (!data.date) {
        data.date = new Date().toISOString().split('T')[0];
    }

    if (!data.studentId || !data.amount) {
        alert("Student ID and Amount are required!");
        return;
    }

    try {
        let response;
        if (id) {
            response = await fetch(`${API}/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch(API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
        }

        if (response.ok) {
            clearForm();
            loadPayments();
        } else {
            const errData = await response.json().catch(() => ({}));
            alert("Error: " + (errData.error || errData.message || "Failed to save payment"));
        }

    } catch (err) {
        console.error("Error saving payment:", err);
    }
}

// UPDATE PAYMENT
async function updatePayment(id) {
    try {
        const res = await fetch(`${API}/${id}`);
        const p = await res.json();

        document.getElementById("paymentId").value = p._id;
        document.getElementById("studentId").value = p.studentId;
        document.getElementById("department").value = p.department;
        document.getElementById("year").value = p.year;
        document.getElementById("amount").value = p.amount;
        document.getElementById("type").value = p.type;
        document.getElementById("date").value = p.date;

        handleStudentSelection();

        const submitBtn = document.querySelector("#paymentForm button[type='submit']");
        if (submitBtn) submitBtn.textContent = "Update Payment";
        
        window.scrollTo(0, 0);
    } catch (err) {
        console.error("Error fetching payment details:", err);
    }
}

// CLEAR FORM
function clearForm() {
    document.getElementById("paymentId").value = ""; 
    document.getElementById("studentId").value = "";
    document.getElementById("name").value = "";
    document.getElementById("department").value = "";
    document.getElementById("year").value = "";
    document.getElementById("amount").value = "";
    document.getElementById("type").value = "";
    document.getElementById("date").value = "";

    const submitBtn = document.querySelector("#paymentForm button[type='submit']");
    if (submitBtn) submitBtn.textContent = "Add Payment";
}

// DELETE PAYMENT
async function deletePayment(id) {
    if (confirm("Are you sure you want to delete this record?")) {
        await fetch(`${API}/${id}`, { method: "DELETE" });
        loadPayments();
    }
}

// SEARCH PAYMENT
async function searchPayment() {
    const id = document.getElementById("searchId").value;
    if (!id) return loadPayments();

    const res = await fetch(`${API}/search?studentId=${id}`);
    const data = await res.json();

    const list = document.getElementById("paymentList");
    list.innerHTML = "";

    data.forEach(p => {
        const li = document.createElement("li");
        li.dataset.id = p._id;

        li.innerHTML = `
            <span>${p.studentId}</span>
            <span>₱${p.amount}</span>
            <span>${p.type}</span>
            <div class="payment-actions">
                <button onclick="openReceipt('${p._id}')">Receipt</button>
                <button onclick="updatePayment('${p._id}')">Edit</button>
                <button onclick="deletePayment('${p._id}')">Delete</button>
            </div>
        `;
        list.appendChild(li);
    });
}

// OPEN RECEIPT
function openReceipt(id) {
    window.location.href = `receipt.html?id=${id}`;
}

// BACKUP
async function downloadBackup() {
    const res = await fetch(`${API}/backup`);
    const data = await res.json();

    const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "backup.json";
    a.click();
}

// ═══════════════════════════════════════════════════════════
// STUDENT FUNCTIONS (NEW)
// ═══════════════════════════════════════════════════════════

async function loadStudents() {
    try {
        const res = await fetch(STUDENT_API);
        const data = await res.json();

        const list = document.getElementById("studentList");
        list.innerHTML = "";

        data.forEach(student => {
            const li = document.createElement("li");
            li.dataset.id = student._id;

            li.innerHTML = `
                <span class="payment-id">${student.studentId}</span>
                <span>${student.name}</span>
                <span>${student.email || "—"}</span>
                <span>${student.enrollmentYear || "—"}</span>
                <div class="payment-actions">
                    <button onclick="editStudent('${student._id}')">Edit</button>
                    <button onclick="deleteStudent('${student._id}')">Delete</button>
                </div>
            `;
            list.appendChild(li);
        });
    } catch (err) {
        console.error("Error loading students:", err);
    }
}

async function handleStudentSubmit(e) {
    if (e) e.preventDefault();

    const id = document.getElementById("studentFormId").value;
    const data = {
        studentId: document.getElementById("studentFormStudentId").value,
        name: document.getElementById("studentFormName").value,
        email: document.getElementById("studentFormEmail").value,
        enrollmentYear: document.getElementById("studentFormEnrollmentYear").value
    };

    if (!data.studentId || !data.name) {
        alert("Student ID and Name are required!");
        return;
    }

    try {
        let response;
        if (id) {
            response = await fetch(`${STUDENT_API}/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch(STUDENT_API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
        }

        if (response.ok) {
            document.getElementById("studentForm").reset();
            document.getElementById("studentFormId").value = "";
            loadStudents();
            alert("Student saved successfully!");
        } else {
            const errData = await response.json().catch(() => ({}));
            alert("Error: " + (errData.error || errData.message || "Failed to save student"));
        }
    } catch (err) {
        console.error("Error saving student:", err);
    }
}

async function editStudent(id) {
    try {
        const res = await fetch(`${STUDENT_API}/${id}`);
        const student = await res.json();

        document.getElementById("studentFormId").value = student._id;
        document.getElementById("studentFormStudentId").value = student.studentId;
        document.getElementById("studentFormName").value = student.name;
        document.getElementById("studentFormEmail").value = student.email;
        document.getElementById("studentFormEnrollmentYear").value = student.enrollmentYear;

        window.scrollTo(0, 0);
    } catch (err) {
        console.error("Error fetching student:", err);
    }
}

async function deleteStudent(id) {
    if (confirm("Are you sure you want to delete this student?")) {
        try {
            await fetch(`${STUDENT_API}/${id}`, { method: "DELETE" });
            loadStudents();
        } catch (err) {
            console.error("Error deleting student:", err);
        }
    }
}

// ═══════════════════════════════════════════════════════════
// DEPARTMENT FUNCTIONS (NEW)
// ═══════════════════════════════════════════════════════════

async function loadDepartments() {
    try {
        const res = await fetch(DEPARTMENT_API);
        const data = await res.json();

        const list = document.getElementById("departmentList");
        list.innerHTML = "";

        data.forEach(dept => {
            const li = document.createElement("li");
            li.dataset.id = dept._id;

            li.innerHTML = `
                <span style="grid-column: 1 / 3;"><strong>${dept.name}</strong></span>
                <span>${dept.faculty || "—"}</span>
                <div class="payment-actions">
                    <button onclick="editDepartment('${dept._id}')">Edit</button>
                    <button onclick="deleteDepartment('${dept._id}')">Delete</button>
                </div>
            `;
            list.appendChild(li);
        });
    } catch (err) {
        console.error("Error loading departments:", err);
    }
}

async function handleDepartmentSubmit(e) {
    if (e) e.preventDefault();

    const id = document.getElementById("departmentFormId").value;
    const data = {
        name: document.getElementById("departmentFormName").value,
        faculty: document.getElementById("departmentFormFaculty").value
    };

    if (!data.name) {
        alert("Department Name is required!");
        return;
    }

    try {
        let response;
        if (id) {
            response = await fetch(`${DEPARTMENT_API}/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
        } else {
            response = await fetch(DEPARTMENT_API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
        }

        if (response.ok) {
            document.getElementById("departmentForm").reset();
            document.getElementById("departmentFormId").value = "";
            loadDepartments();
            await loadPaymentFormOptions();
            alert("Department saved successfully!");
        } else {
            const errorData = await response.json().catch(() => ({}));
            const message = errorData.error || errorData.message || `Failed to save department (${response.status})`;
            alert(message);
            console.error("Department save failed:", response.status, message);
        }
    } catch (err) {
        console.error("Error saving department:", err);
        alert("Unable to save department. Check the console for details.");
    }
}

async function editDepartment(id) {
    try {
        const res = await fetch(`${DEPARTMENT_API}/${id}`);
        const dept = await res.json();

        document.getElementById("departmentFormId").value = dept._id;
        document.getElementById("departmentFormName").value = dept.name;
        document.getElementById("departmentFormFaculty").value = dept.faculty;

        window.scrollTo(0, 0);
    } catch (err) {
        console.error("Error fetching department:", err);
    }
}

async function deleteDepartment(id) {
    if (confirm("Are you sure you want to delete this department?")) {
        try {
            await fetch(`${DEPARTMENT_API}/${id}`, { method: "DELETE" });
            loadDepartments();
        } catch (err) {
            console.error("Error deleting department:", err);
        }
    }
}

// ═══════════════════════════════════════════════════════════
// ANALYTICS FUNCTIONS (AGGREGATION QUERIES)
// ═══════════════════════════════════════════════════════════

async function loadAnalytics() {
    try {
        // AGGREGATION 1: Summary
        const summary = await fetch(`${API}/stats/summary`).then(r => r.json());
        
        // AGGREGATION 2: By Department
        const byDept = await fetch(`${API}/stats/by-department`).then(r => r.json());
        
        // AGGREGATION 3: Monthly Trends
        const monthly = await fetch(`${API}/stats/monthly-trends`).then(r => r.json());

        // Display Summary
        const summaryDiv = document.getElementById("analyticsSummary");
        summaryDiv.innerHTML = `
            <div class="stat-card stat-main">
                <span class="stat-label">Total Amount</span>
                <span class="stat-value">₱${(summary.totalAmount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
            </div>
        `;

        // Add payment type breakdown
        if (summary.byType && summary.byType.length > 0) {
            summary.byType.forEach(type => {
                const div = document.createElement("div");
                div.className = "stat-card";
                div.innerHTML = `
                    <span class="stat-label">${type._id}</span>
                    <span class="stat-value stat-value--sm">₱${type.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                `;
                summaryDiv.appendChild(div);
            });
        }

        // Display By Department
        const deptDiv = document.getElementById("analyticsPaymentType");
        deptDiv.innerHTML = "";
        if (byDept && byDept.length > 0) {
            // Remove duplicates by department name (case-insensitive)
            const uniqueDepts = byDept.filter((dept, index, self) =>
                index === self.findIndex(d => d._id.toLowerCase() === dept._id.toLowerCase())
            );

            uniqueDepts.forEach(dept => {
                const div = document.createElement("div");
                div.className = "stat-card";
                div.innerHTML = `
                    <span class="stat-label">${dept._id || "Unknown"}</span>
                    <span class="stat-value stat-value--sm">₱${dept.totalAmount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                    <span style="font-size: 0.85em; color: #666;">Count: ${dept.paymentCount} | Avg: ₱${dept.averageAmount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                `;
                deptDiv.appendChild(div);
            });
        } else {
            deptDiv.innerHTML = "<p>No data available</p>";
        }

        // Display Monthly Trends
        const monthlyDiv = document.getElementById("analyticsMonthly");
        monthlyDiv.innerHTML = "";
        if (monthly && monthly.length > 0) {
            monthly.forEach(month => {
                const div = document.createElement("div");
                div.className = "stat-card";
                div.innerHTML = `
                    <span class="stat-label">${month._id || "Unknown"}</span>
                    <span class="stat-value stat-value--sm">₱${month.totalAmount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                    <span style="font-size: 0.85em; color: #666;">Transactions: ${month.transactionCount} | Avg: ₱${month.averageAmount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                `;
                monthlyDiv.appendChild(div);
            });
        } else {
            monthlyDiv.innerHTML = "<p>No data available</p>";
        }
    } catch (err) {
        console.error("Error loading analytics:", err);
    }
}

// ═══════════════════════════════════════════════════════════
// EVENT LISTENERS
// ═══════════════════════════════════════════════════════════

function initApp() {
    document.getElementById("paymentForm").addEventListener("submit", handleSubmit);
    document.getElementById("paymentForm").addEventListener("change", event => {
        if (event.target.id === "studentId") handleStudentSelection();
    });
    document.getElementById("studentForm").addEventListener("submit", async e => {
        await handleStudentSubmit(e);
        await loadPaymentFormOptions();
    });
    document.getElementById("departmentForm").addEventListener("submit", async e => {
        await handleDepartmentSubmit(e);
        await loadPaymentFormOptions();
    });

    loadPayments();
    loadPaymentFormOptions();
}

document.addEventListener("DOMContentLoaded", initApp);