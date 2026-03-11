const taskTitleInput = document.querySelector('.input');
const categoryInput  = document.querySelectorAll('.dropdown')[0];
const priorityInput  = document.querySelectorAll('.dropdown')[1];
const progressInput  = document.getElementById('progress');
const progressValue  = document.getElementById('progressValue');
const resourceInput  = document.querySelector('.Rtextarea');
const notesInput     = document.querySelector('.Ntextarea');
const addButton      = document.querySelector('.add-btn');
const filterCategory = document.getElementById('filterCategory');
const filterStatus   = document.getElementById('filterStatus');
const sortBy         = document.getElementById('sortBy');
const taskList       = document.getElementById('taskList');




const saved = localStorage.getItem('learningTasks');
let tasks = saved ? JSON.parse(saved) : [];
function saveTasks() {
    localStorage.setItem('learningTasks', JSON.stringify(tasks));
}


progressInput.addEventListener('input', function () {
    progressValue.textContent = progressInput.value + '%';
});

function addTask() {

    const title    = taskTitleInput.value.trim();
    const category = categoryInput.value;
    const priority = priorityInput.value;
    const progress = parseInt(progressInput.value);
    const resource = resourceInput.value.trim();
    const notes    = notesInput.value.trim();

    if (title === '') {
        alert('Please enter a task title!');
        return;
    }

    const newTask = {
        id:        Date.now(),
        title:     title,
        category:  category,
        priority:  priority,
        progress:  progress,
        resource:  resource,
        notes:     notes,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    saveTasks();

    // Clear the form
    taskTitleInput.value      = '';
    resourceInput.value       = '';
    notesInput.value          = '';
    progressInput.value       = 0;
    progressValue.textContent = '0%';

    renderTasks();
}

addButton.addEventListener('click', addTask);

taskTitleInput.addEventListener('keypress', function (event) {
    if (event.key === 'Enter') {
        addTask();
    }
});


function deleteTask(id) {
    tasks = tasks.filter(function (task) {
        return task.id !== id;
    });
    saveTasks();
    renderTasks();
}

function toggleComplete(id) {
    for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].id === id) {
            tasks[i].completed = !tasks[i].completed;
            if (tasks[i].completed) {
                tasks[i].progress = 100;
            }
            break;
        }
    }
    saveTasks();
    renderTasks();
}

function getFilteredAndSortedTasks() {

    const chosenCategory = filterCategory.value;
    const chosenStatus   = filterStatus.value;
    const chosenSort     = sortBy.value;

    let result = tasks.slice();

    // Filter by category
    if (chosenCategory !== 'all') {
        result = result.filter(function (task) {
            return task.category === chosenCategory;
        });
    }

    // Filter by status
    if (chosenStatus === 'active') {
        result = result.filter(function (task) {
            return task.completed === false;
        });
    } else if (chosenStatus === 'completed') {
        result = result.filter(function (task) {
            return task.completed === true;
        });
    }

    // Sort
    const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };

    result.sort(function (a, b) {
        if (chosenSort === 'priority') {
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        }
        if (chosenSort === 'date') {
            return new Date(b.createdAt) - new Date(a.createdAt);
        }
        if (chosenSort === 'progress') {
            return b.progress - a.progress;
        }
        if (chosenSort === 'title') {
            return a.title.localeCompare(b.title);
        }
        return 0;
    });

    return result;
}

filterCategory.addEventListener('change', renderTasks);
filterStatus.addEventListener('change', renderTasks);
sortBy.addEventListener('change', renderTasks);

function createTaskCard(task) {
    const li = document.createElement('li');
    li.className = 'task-item';
    if (task.completed) {
        li.classList.add('completed');
    }

    const row = document.createElement('div');
    row.className = 'task-row';

    const leftSide = document.createElement('div');
    leftSide.className = 'task-left';

    const titleDiv = document.createElement('div');
    titleDiv.className   = 'task-title';
    titleDiv.textContent = task.title;
    const badgesRow = document.createElement('div');
    badgesRow.className = 'task-badges';

    const catBadge = document.createElement('span');
    catBadge.className   = 'badge badge-category';
    catBadge.textContent = task.category;

    const priBadge = document.createElement('span');
    priBadge.className   = 'badge badge-' + task.priority.toLowerCase(); // badge-high / badge-medium / badge-low
    priBadge.textContent = task.priority;

    badgesRow.appendChild(catBadge);
    badgesRow.appendChild(priBadge);

    
    if (task.completed) {
        const doneBadge = document.createElement('span');
        doneBadge.className   = 'badge badge-done';
        doneBadge.textContent = '✓ Completed';
        badgesRow.appendChild(doneBadge);
    }

    const progressTrack = document.createElement('div');
    progressTrack.className = 'progress-track';

    const progressFill = document.createElement('div');
    progressFill.className = 'progress-fill';
    if (task.completed) {
        progressFill.classList.add('fill-done');
    }
    progressFill.style.width = task.progress + '%'; 

    progressTrack.appendChild(progressFill);

    const progressLabel = document.createElement('div');
    progressLabel.className   = 'progress-label';
    progressLabel.textContent = task.progress + '% complete';

    const notesDiv = document.createElement('div');
    if (task.notes) {
        notesDiv.className   = 'task-notes';
        notesDiv.textContent = '📝 ' + task.notes;
    }

    // Resource link — only if entered
    const resourceDiv = document.createElement('div');
    if (task.resource) {
        resourceDiv.className = 'task-resource';
        const link = document.createElement('a');
        link.href        = task.resource;
        link.target      = '_blank';
        link.textContent = '🔗 Resource link';
        resourceDiv.appendChild(link);
    }

    const dateDiv = document.createElement('div');
    dateDiv.className   = 'task-date';
    const dateFormatted = new Date(task.createdAt).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
    });
    dateDiv.textContent = 'Added ' + dateFormatted;

    leftSide.appendChild(titleDiv);
    leftSide.appendChild(badgesRow);
    leftSide.appendChild(progressTrack);
    leftSide.appendChild(progressLabel);
    leftSide.appendChild(notesDiv);
    leftSide.appendChild(resourceDiv);
    leftSide.appendChild(dateDiv);


    const rightSide = document.createElement('div');
    rightSide.className = 'task-right';

    const completeBtn = document.createElement('button');
    completeBtn.className   = 'btn-complete';
    completeBtn.textContent = task.completed ? 'Undo' : '✓';
    completeBtn.addEventListener('click', function () {
        toggleComplete(task.id);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.className   = 'btn-delete';
    deleteBtn.textContent = '✕';
    deleteBtn.addEventListener('click', function () {
        deleteTask(task.id);
    });

    rightSide.appendChild(completeBtn);
    rightSide.appendChild(deleteBtn);

    row.appendChild(leftSide);
    row.appendChild(rightSide);
    li.appendChild(row);

    return li;
}

function renderTasks() {

    taskList.innerHTML = '';

    const filteredTasks = getFilteredAndSortedTasks();

    if (filteredTasks.length === 0) {
        const emptyMsg = document.createElement('p');
        emptyMsg.className   = 'empty-message';
        emptyMsg.textContent = 'No learning tasks yet. Add one to get started!';
        taskList.appendChild(emptyMsg);
        return;
    }

    for (let i = 0; i < filteredTasks.length; i++) {
        const card = createTaskCard(filteredTasks[i]);
        taskList.appendChild(card);
    }
}
renderTasks();
