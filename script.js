// ======================================
// 1. SELECT HTML ELEMENTS
// ======================================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const dueDateInput = document.getElementById("dueDateInput");
const categoryInput = document.getElementById("categoryInput");
const characterCount = document.getElementById("characterCount");

const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");
const taskCount = document.getElementById("taskCount");

const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const inputMessage = document.getElementById("inputMessage");

const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompleted = document.getElementById("clearCompleted");
const themeToggle = document.getElementById("themeToggle");

const sortSelect = document.getElementById("sortSelect");
const categoryFilter = document.getElementById("categoryFilter");

const editDialog = document.getElementById("editDialog");
const editForm = document.getElementById("editForm");
const editInput = document.getElementById("editInput");
const editPriorityInput = document.getElementById("editPriorityInput");
const editDueDateInput = document.getElementById("editDueDateInput");
const editCategoryInput = document.getElementById("editCategoryInput");
const cancelEdit = document.getElementById("cancelEdit");


// ======================================
// 2. VALID CATEGORY VALUES
// ======================================

const validCategories = [
    "Study",
    "Work",
    "Personal",
    "Shopping",
    "Health",
    "Other"
];


// ======================================
// 3. CHARACTER COUNTER
// ======================================

taskInput.addEventListener("input", function() {

    characterCount.textContent =
        taskInput.value.length + " / 500";

});


// ======================================
// 4. MULTILINE TASK INPUT
// ======================================

taskInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        taskForm.requestSubmit();

    }

});


// ======================================
// 5. LOAD TASKS FROM LOCAL STORAGE
// ======================================

let tasks = [];

try {

    const savedTasks = JSON.parse(
        localStorage.getItem("todoTasks")
    );

    if (Array.isArray(savedTasks)) {

        tasks = savedTasks

            .filter(task =>
                task &&
                typeof task.id === "number" &&
                typeof task.title === "string" &&
                typeof task.completed === "boolean"
            )

            .map(task => ({

                ...task,

                priority: ["High", "Medium", "Low"].includes(task.priority)
                    ? task.priority
                    : "Medium",

                dueDate: typeof task.dueDate === "string"
                    ? task.dueDate
                    : "",

                category: validCategories.includes(task.category)
                    ? task.category
                    : "Other"

            }));

    }

} catch (error) {

    console.error("Unable to load saved tasks:", error);

}


let currentFilter = "all";

let editingTaskId = null;


// ======================================
// 6. SAVE TASKS
// ======================================

function saveTasks() {

    localStorage.setItem(
        "todoTasks",
        JSON.stringify(tasks)
    );

}


// ======================================
// 7. ADD NEW TASK
// ======================================

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") {

        inputMessage.textContent = "Please enter a task.";

        return;

    }


    const newTask = {

        id: Date.now() + Math.floor(Math.random() * 1000),

        title: title,

        completed: false,

        date: new Date().toLocaleDateString(),

        priority: priorityInput.value,

        dueDate: dueDateInput.value,

        category: categoryInput.value

    };


    tasks.push(newTask);

    saveTasks();


    taskInput.value = "";

    priorityInput.value = "Medium";

    dueDateInput.value = "";

    categoryInput.value = "Other";

    characterCount.textContent = "0 / 500";

    inputMessage.textContent = "";

    currentFilter = "all";

    searchInput.value = "";

    categoryFilter.value = "all";

    updateFilterButtons();

    displayTasks();

});


// ======================================
// 8. SORT TASKS
// ======================================

function getSortedTasks(taskArray) {

    const sortedTasks = [...taskArray];

    const priorityValues = {
        High: 3,
        Medium: 2,
        Low: 1
    };


    switch (sortSelect.value) {

        case "newest":

            sortedTasks.sort((a, b) => b.id - a.id);

            break;


        case "oldest":

            sortedTasks.sort((a, b) => a.id - b.id);

            break;


        case "priority-high":

            sortedTasks.sort((a, b) =>
                priorityValues[b.priority || "Medium"] -
                priorityValues[a.priority || "Medium"]
            );

            break;


        case "priority-low":

            sortedTasks.sort((a, b) =>
                priorityValues[a.priority || "Medium"] -
                priorityValues[b.priority || "Medium"]
            );

            break;


        case "az":

            sortedTasks.sort((a, b) =>
                a.title.localeCompare(b.title)
            );

            break;


        case "za":

            sortedTasks.sort((a, b) =>
                b.title.localeCompare(a.title)
            );

            break;

    }

    return sortedTasks;

}


// ======================================
// 9. DISPLAY TASKS
// ======================================

function displayTasks() {

    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase().trim();

    const selectedCategory = categoryFilter.value;


    // Apply search, status and category filters

    const filteredTasks = tasks.filter(function(task) {

        const matchesSearch = task.title
            .toLowerCase()
            .includes(searchText);


        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "active" && !task.completed) ||
            (currentFilter === "completed" && task.completed);


        const matchesCategory =
            selectedCategory === "all" ||
            (task.category || "Other") === selectedCategory;


        return matchesSearch && matchesFilter && matchesCategory;

    });


    // Apply sorting

    const sortedTasks = getSortedTasks(filteredTasks);


    sortedTasks.forEach(function(task) {

        const taskCard = document.createElement("div");

        taskCard.className = task.completed
            ? "task-card completed"
            : "task-card";


        // Task left section

        const taskLeft = document.createElement("div");

        taskLeft.className = "task-left";


        // Checkbox

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.className = "task-checkbox";

        checkbox.checked = task.completed;

        checkbox.setAttribute("aria-label", "Mark task as completed");


        // Task details

        const taskDetails = document.createElement("div");

        taskDetails.className = "task-details";


        const taskTitle = document.createElement("h3");

        taskTitle.textContent = task.title;


        const taskDate = document.createElement("span");

        taskDate.className = "task-date";

        taskDate.textContent = "Created: " + task.date;


        // Priority label

        const taskPriority = document.createElement("span");

        const priority = task.priority || "Medium";

        taskPriority.className =
            "task-priority priority-" + priority.toLowerCase();

        taskPriority.textContent = priority + " Priority";


        taskDetails.appendChild(taskTitle);

        taskDetails.appendChild(taskDate);

        taskDetails.appendChild(taskPriority);


        // Due date

        if (task.dueDate) {

            const dueDateElement = document.createElement("span");

            dueDateElement.className = "task-due-date";

            dueDateElement.textContent = "Due: " + new Date(
                task.dueDate + "T00:00:00"
            ).toLocaleDateString();

            taskDetails.appendChild(dueDateElement);

        }


        // Category label

        const taskCategory = document.createElement("span");

        const category = validCategories.includes(task.category)
            ? task.category
            : "Other";

        taskCategory.className =
            "task-category category-" + category.toLowerCase();

        taskCategory.textContent = category;

        taskDetails.appendChild(taskCategory);


        taskLeft.appendChild(checkbox);

        taskLeft.appendChild(taskDetails);


        // Action buttons

        const taskActions = document.createElement("div");

        taskActions.className = "task-actions";


        const editButton = document.createElement("button");

        editButton.className = "action-btn edit-btn";

        editButton.innerHTML = '<i class="fas fa-pen"></i>';

        editButton.setAttribute("aria-label", "Edit task");


        const deleteButton = document.createElement("button");

        deleteButton.className = "action-btn delete-btn";

        deleteButton.innerHTML = '<i class="fas fa-trash"></i>';

        deleteButton.setAttribute("aria-label", "Delete task");


        taskActions.appendChild(editButton);

        taskActions.appendChild(deleteButton);


        taskCard.appendChild(taskLeft);

        taskCard.appendChild(taskActions);

        taskList.appendChild(taskCard);


        // Checkbox event

        checkbox.addEventListener("change", function() {

            toggleTask(task.id);

        });


        // Edit event

        editButton.addEventListener("click", function() {

            openEditDialog(task.id);

        });


        // Delete event

        deleteButton.addEventListener("click", function() {

            deleteTask(task.id);

        });

    });


    // Empty state

    if (filteredTasks.length === 0) {

        emptyState.style.display = "block";

        const emptyTitle = emptyState.querySelector("h3");

        const emptyDescription = emptyState.querySelector("p");


        if (tasks.length === 0) {

            emptyTitle.textContent = "No tasks found";

            emptyDescription.textContent = "Add a task to get started!";

        } else if (searchText !== "") {

            emptyTitle.textContent = "No matching tasks";

            emptyDescription.textContent = "Try another search term.";

        } else if (selectedCategory !== "all") {

            emptyTitle.textContent = "No tasks in this category";

            emptyDescription.textContent =
                "Try another category or add a new task.";

        } else {

            emptyTitle.textContent = "No tasks in this category";

            emptyDescription.textContent = "Try another filter.";

        }

    } else {

        emptyState.style.display = "none";

    }


    updateStatistics();

}


// ======================================
// 10. SORTING EVENT
// ======================================

sortSelect.addEventListener("change", function() {

    displayTasks();

});


// ======================================
// 11. CATEGORY FILTER EVENT
// ======================================

categoryFilter.addEventListener("change", function() {

    displayTasks();

});


// ======================================
// 12. UPDATE STATISTICS
// ======================================

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    totalTasks.textContent = total;

    completedTasks.textContent = completed;

    pendingTasks.textContent = pending;

    taskCount.textContent =
        total + (total === 1 ? " Task" : " Tasks");

}


// ======================================
// 13. COMPLETE OR UNCOMPLETE TASK
// ======================================

function toggleTask(id) {

    tasks = tasks.map(function(task) {

        if (task.id === id) {

            return {

                ...task,

                completed: !task.completed

            };

        }

        return task;

    });

    saveTasks();

    displayTasks();

}


// ======================================
// 14. DELETE TASK
// ======================================

function deleteTask(id) {

    tasks = tasks.filter(function(task) {

        return task.id !== id;

    });

    saveTasks();

    displayTasks();

}


// ======================================
// 15. EDIT TASK
// ======================================

function openEditDialog(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    editingTaskId = id;

    editInput.value = task.title;

    editPriorityInput.value = task.priority || "Medium";

    editDueDateInput.value = task.dueDate || "";

    editCategoryInput.value = validCategories.includes(task.category)
        ? task.category
        : "Other";

    editDialog.showModal();

    editInput.focus();

}


// Shift + Enter for new line, Enter to save

editInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        editForm.requestSubmit();

    }

});


editForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const updatedTitle = editInput.value.trim();

    if (updatedTitle === "") {

        editInput.focus();

        return;

    }


    tasks = tasks.map(function(task) {

        if (task.id === editingTaskId) {

            return {

                ...task,

                title: updatedTitle,

                priority: editPriorityInput.value,

                dueDate: editDueDateInput.value,

                category: editCategoryInput.value

            };

        }

        return task;

    });


    saveTasks();

    editDialog.close();

    editingTaskId = null;

    displayTasks();

});


cancelEdit.addEventListener("click", function() {

    editDialog.close();

    editingTaskId = null;

});


editDialog.addEventListener("close", function() {

    editingTaskId = null;

});


// ======================================
// 16. FILTER TASKS
// ======================================

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        updateFilterButtons();

        displayTasks();

    });

});


function updateFilterButtons() {

    filterButtons.forEach(function(button) {

        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );

    });

}


// ======================================
// 17. SEARCH TASKS
// ======================================

searchInput.addEventListener("input", function() {

    displayTasks();

});


// ======================================
// 18. CLEAR COMPLETED TASKS
// ======================================

clearCompleted.addEventListener("click", function() {

    const completedCount = tasks.filter(
        task => task.completed
    ).length;

    if (completedCount === 0) return;

    tasks = tasks.filter(function(task) {

        return !task.completed;

    });

    saveTasks();

    displayTasks();

});


// ======================================
// 19. DARK / LIGHT THEME
// ======================================

function updateThemeIcon() {

    const isDark = document.body.classList.contains("dark-theme");

    themeToggle.innerHTML = isDark
        ? '<i class="fas fa-sun"></i>'
        : '<i class="fas fa-moon"></i>';

}


const savedTheme = localStorage.getItem("todoTheme");

if (savedTheme === "dark") {

    document.body.classList.add("dark-theme");

}

updateThemeIcon();


themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark-theme");

    const theme = document.body.classList.contains("dark-theme")
        ? "dark"
        : "light";

    localStorage.setItem("todoTheme", theme);

    updateThemeIcon();

});


// ======================================
// 20. FOOTER YEAR
// ======================================

document.getElementById("year").textContent =
    new Date().getFullYear();


// ======================================
// 21. INITIAL DISPLAY
// ======================================

displayTasks();
