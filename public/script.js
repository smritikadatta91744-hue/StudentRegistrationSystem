const form = document.getElementById("studentForm");
const table = document.getElementById("studentTable");
const search = document.getElementById("search");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const ageInput = document.getElementById("age");
const courseInput = document.getElementById("course");
const studentId = document.getElementById("studentId");
const submitBtn = document.getElementById("submitBtn");


// Socket.IO
const socket = io();


// Load students
function loadStudents() {

    fetch("/api/students")
        .then(response => response.json())
        .then(students => {

            displayStudents(students);

        })
        .catch(error => {
            console.log(error);
        });
}


// Display students
function displayStudents(students) {

    table.innerHTML = "";

    students.forEach(student => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${student.id}</td>

            <td>${student.name}</td>

            <td>${student.email}</td>

            <td>${student.phone}</td>

            <td>${student.age}</td>

            <td>${student.course}</td>

            <td>

                <button
                    class="edit-btn"
                    onclick="editStudent(${student.id})">
                    Edit
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteStudent(${student.id})">
                    Delete
                </button>

            </td>
        `;

        table.appendChild(row);

    });
}


// Add / Update student
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const student = {

        name: nameInput.value,
        email: emailInput.value,
        phone: phoneInput.value,
        age: ageInput.value,
        course: courseInput.value

    };


    // Update
    if (studentId.value) {

        fetch(`/api/students/${studentId.value}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(student)

        })
        .then(response => response.json())
        .then(data => {

            alert(data.message);

            resetForm();

            loadStudents();

        });

    }

    // Add
    else {

        fetch("/api/students", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(student)

        })
        .then(response => response.json())
        .then(data => {

            alert(data.message);

            resetForm();

            loadStudents();

        });

    }

});


// Edit student
function editStudent(id) {

    fetch("/api/students")
        .then(response => response.json())
        .then(students => {

            const student = students.find(
                s => s.id === id
            );

            if (!student) return;

            studentId.value = student.id;

            nameInput.value = student.name;
            emailInput.value = student.email;
            phoneInput.value = student.phone;
            ageInput.value = student.age;
            courseInput.value = student.course;

            submitBtn.textContent = "Update Student";

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

}


// Delete student
function deleteStudent(id) {

    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    fetch(`/api/students/${id}`, {

        method: "DELETE"

    })
    .then(response => response.json())
    .then(data => {

        alert(data.message);

        loadStudents();

    });

}


// Reset form
function resetForm() {

    form.reset();

    studentId.value = "";

    submitBtn.textContent = "Register Student";

}


// Search students
search.addEventListener("input", function() {

    const searchValue = search.value.toLowerCase();

    fetch("/api/students")
        .then(response => response.json())
        .then(students => {

            const filtered = students.filter(student =>

                student.name.toLowerCase()
                    .includes(searchValue) ||

                student.email.toLowerCase()
                    .includes(searchValue) ||

                student.course.toLowerCase()
                    .includes(searchValue)

            );

            displayStudents(filtered);

        });

});


// Real-time Socket.IO updates

socket.on("studentAdded", function() {
    loadStudents();
});

socket.on("studentUpdated", function() {
    loadStudents();
});

socket.on("studentDeleted", function() {
    loadStudents();
});


// Initial loading
loadStudents();