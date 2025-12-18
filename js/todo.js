

// Get DOM elements
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const totalTasksSpan = document.getElementById('totalTasks');
const completedTasksSpan = document.getElementById('completedTasks');

// Initialize tasks array (could use localStorage for persistence)
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Initialize the application when page loads
document.addEventListener('DOMContentLoaded', function () {
    loadTasks();
    updateTaskCount();
});

// ========== ADD TASK FUNCTION ==========
addTaskBtn.addEventListener('click', addTask);

// Also allow Enter key to add task
taskInput.addEventListener('keypress', function (event) {
    if (event.key === 'Enter') {
        addTask();
    }
});

function addTask() {
    // Get input value and trim whitespace
    const taskText = taskInput.value.trim();

    // Validate that input is not empty
    if (taskText === '') {
        alert('Please enter a task!');
        taskInput.focus();
        return;
    }

    // Create task object with unique ID
    const taskObj = {
        id: Date.now(),
        text: taskText,
        completed: false
    };

    // Add to tasks array
    tasks.push(taskObj);

    // Save to localStorage
    saveTasks();

    // Create and display task element
    createTaskElement(taskObj);

    // Clear input field and focus
    taskInput.value = '';
    taskInput.focus();

    // Update task count
    updateTaskCount();
}

// ========== CREATE TASK ELEMENT ==========
function createTaskElement(taskObj) {
    // Remove "no tasks" message if it exists
    const noTasksMsg = taskList.querySelector('.text-muted');
    if (noTasksMsg) {
        noTasksMsg.remove();
    }

    // Create list item
    const li = document.createElement('li');
    li.className = 'list-group-item task-item new-task';
    li.setAttribute('data-task-id', taskObj.id);

    // Add completed class if task is marked as done
    if (taskObj.completed) {
        li.classList.add('completed');
    }

    // Create task text span (clickable to mark complete)
    const taskTextSpan = document.createElement('span');
    taskTextSpan.className = 'task-text';
    taskTextSpan.textContent = taskObj.text;
    taskTextSpan.addEventListener('click', function () {
        toggleTaskComplete(taskObj.id, li);
    });

    // Create buttons container
    const buttonsContainer = document.createElement('div');
    buttonsContainer.className = 'task-buttons';

    // Create edit button
    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn-warning btn-sm';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', function () {
        editTask(taskObj.id, li);
    });

    // Create delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn-danger btn-sm';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', function () {
        deleteTask(taskObj.id, li);
    });

    // Append buttons to container
    buttonsContainer.appendChild(editBtn);
    buttonsContainer.appendChild(deleteBtn);

    // Append elements to list item
    li.appendChild(taskTextSpan);
    li.appendChild(buttonsContainer);

    // Append to task list
    taskList.appendChild(li);
}

// ========== DELETE TASK FUNCTION ==========
function deleteTask(taskId, taskElement) {
    // Remove from tasks array
    tasks = tasks.filter(task => task.id !== taskId);

    // Save to localStorage
    saveTasks();

    // Remove element from DOM
    taskElement.remove();

    // Update task count
    updateTaskCount();

    // Show "no tasks" message if list is empty
    if (tasks.length === 0) {
        const noTasksMsg = document.createElement('li');
        noTasksMsg.className = 'list-group-item text-muted text-center py-4';
        noTasksMsg.textContent = 'No tasks yet. Add one to get started!';
        taskList.appendChild(noTasksMsg);
    }
}

// ========== MARK COMPLETE/TOGGLE FUNCTION ==========
function toggleTaskComplete(taskId, taskElement) {
    // Find task in array
    const task = tasks.find(t => t.id === taskId);

    if (task) {
        // Toggle completed status
        task.completed = !task.completed;

        // Save to localStorage
        saveTasks();

        // Toggle CSS class for visual effect
        taskElement.classList.toggle('completed');

        // Update task count
        updateTaskCount();
    }
}

// ========== EDIT TASK FUNCTION ==========
function editTask(taskId, taskElement) {
    const taskTextSpan = taskElement.querySelector('.task-text');
    const editBtn = taskElement.querySelector('.btn-warning');

    if (editBtn.textContent === 'Edit') {
        // Enable edit mode
        const currentText = taskTextSpan.textContent;

        // Create input field
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'form-control form-control-sm';
        input.value = currentText;

        // Replace text with input
        taskTextSpan.replaceWith(input);
        input.focus();
        input.select();

        // Change button text
        editBtn.textContent = 'Save';
        editBtn.classList.remove('btn-warning');
        editBtn.classList.add('btn-success');

        // Save on Enter key
        input.addEventListener('keypress', function (event) {
            if (event.key === 'Enter') {
                saveEditedTask(taskId, input, taskElement);
            }
        });

        // Save on button click
        editBtn.onclick = function () {
            saveEditedTask(taskId, input, taskElement);
        };

    }
}

function saveEditedTask(taskId, inputElement, taskElement) {
    const newText = inputElement.value.trim();

    if (newText === '') {
        alert('Task cannot be empty!');
        inputElement.focus();
        return;
    }

    // Update task in array
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.text = newText;
        saveTasks();
    }

    // Create new text span
    const newTextSpan = document.createElement('span');
    newTextSpan.className = 'task-text';
    newTextSpan.textContent = newText;
    newTextSpan.addEventListener('click', function () {
        toggleTaskComplete(taskId, taskElement);
    });

    // Replace input with text
    inputElement.replaceWith(newTextSpan);

    // Change button back to Edit
    const editBtn = taskElement.querySelector('.btn-success');
    editBtn.textContent = 'Edit';
    editBtn.classList.remove('btn-success');
    editBtn.classList.add('btn-warning');
    editBtn.onclick = function () {
        editTask(taskId, taskElement);
    };
}

// ========== LOAD TASKS FROM STORAGE ==========
function loadTasks() {
    // Clear existing list
    taskList.innerHTML = '';

    if (tasks.length === 0) {
        // Show "no tasks" message
        const noTasksMsg = document.createElement('li');
        noTasksMsg.className = 'list-group-item text-muted text-center py-4';
        noTasksMsg.textContent = 'No tasks yet. Add one to get started!';
        taskList.appendChild(noTasksMsg);
    } else {
        // Create elements for each task
        tasks.forEach(task => {
            createTaskElement(task);
        });
    }
}

// ========== SAVE TASKS TO LOCALSTORAGE ==========
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ========== UPDATE TASK COUNT ==========
function updateTaskCount() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;

    totalTasksSpan.textContent = totalTasks;
    completedTasksSpan.textContent = completedTasks;
}
