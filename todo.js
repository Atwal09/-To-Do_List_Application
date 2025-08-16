document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const taskInput = document.getElementById('taskInput');
    const taskDateTime = document.getElementById('taskDateTime');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const taskCount = document.getElementById('taskCount');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    const editModal = document.getElementById('editModal');
    const editTaskInput = document.getElementById('editTaskInput');
    const editTaskDateTime = document.getElementById('editTaskDateTime');
    const saveEditBtn = document.getElementById('saveEditBtn');
    const closeBtn = document.querySelector('.close-btn');
    
    // Variables
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    let currentEditIndex = null;
    
    // Initialize the app
    function init() {
        renderTasks();
        updateTaskCount();
        
        // Set minimum datetime to current time
        const now = new Date();
        const timezoneOffset = now.getTimezoneOffset() * 60000;
        const localISOTime = new Date(now - timezoneOffset).toISOString().slice(0, 16);
        taskDateTime.min = localISOTime;
    }
    
    // Add a new task
    function addTask() {
        const text = taskInput.value.trim();
        const dueDateTime = taskDateTime.value;
        
        if (text === '') {
            alert('Please enter a task description');
            return;
        }
        
        const task = {
            text,
            completed: false,
            dueDateTime: dueDateTime || null,
            createdAt: new Date().toISOString()
        };
        
        tasks.push(task);
        saveTasks();
        renderTasks();
        updateTaskCount();
        
        // Reset input fields
        taskInput.value = '';
        taskDateTime.value = '';
        taskInput.focus();
    }
    
    // Render tasks based on current filter
    function renderTasks() {
        taskList.innerHTML = '';
        
        const filteredTasks = tasks.filter(task => {
            if (currentFilter === 'active') return !task.completed;
            if (currentFilter === 'completed') return task.completed;
            return true;
        });
        
        if (filteredTasks.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.textContent = currentFilter === 'all' ? 'No tasks yet!' : 
                                       currentFilter === 'active' ? 'No active tasks!' : 'No completed tasks!';
            emptyMessage.classList.add('empty-message');
            taskList.appendChild(emptyMessage);
            return;
        }
        
        filteredTasks.forEach((task, index) => {
            const taskItem = document.createElement('li');
            taskItem.classList.add('task-item');
            if (task.completed) taskItem.classList.add('completed');
            
            // Format due date if exists
            let dueDateDisplay = '';
            if (task.dueDateTime) {
                const dueDate = new Date(task.dueDateTime);
                const now = new Date();
                
                dueDateDisplay = `Due: ${dueDate.toLocaleString()}`;
                if (dueDate < now && !task.completed) {
                    dueDateDisplay += ' (Overdue)';
                }
            }
            
            taskItem.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                    <span class="task-text">${task.text}</span>
                    ${task.dueDateTime ? `<span class="task-due ${isTaskOverdue(task) ? 'overdue' : ''}">${dueDateDisplay}</span>` : ''}
                </div>
                <div class="task-actions">
                    <button class="edit-btn" title="Edit"><i class="fas fa-edit"></i></button>
                    <button class="delete-btn" title="Delete"><i class="fas fa-trash"></i></button>
                </div>
            `;
            
            // Add event listeners
            const checkbox = taskItem.querySelector('.task-checkbox');
            checkbox.addEventListener('change', () => toggleTaskComplete(index));
            
            const editBtn = taskItem.querySelector('.edit-btn');
            editBtn.addEventListener('click', () => openEditModal(index));
            
            const deleteBtn = taskItem.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTask(index));
            
            taskList.appendChild(taskItem);
        });
    }
    
    // Check if task is overdue
    function isTaskOverdue(task) {
        if (!task.dueDateTime || task.completed) return false;
        const dueDate = new Date(task.dueDateTime);
        const now = new Date();
        return dueDate < now;
    }
    
    // Toggle task completion status
    function toggleTaskComplete(index) {
        // Find the original index in the full tasks array
        const task = tasks[index];
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateTaskCount();
    }
    
    // Delete a task
    function deleteTask(index) {
        if (confirm('Are you sure you want to delete this task?')) {
            tasks.splice(index, 1);
            saveTasks();
            renderTasks();
            updateTaskCount();
        }
    }
    
    // Open edit modal
    function openEditModal(index) {
        currentEditIndex = index;
        const task = tasks[index];
        editTaskInput.value = task.text;
        
        if (task.dueDateTime) {
            // Convert to local datetime string
            const dueDate = new Date(task.dueDateTime);
            const timezoneOffset = dueDate.getTimezoneOffset() * 60000;
            const localISOTime = new Date(dueDate - timezoneOffset).toISOString().slice(0, 16);
            editTaskDateTime.value = localISOTime;
        } else {
            editTaskDateTime.value = '';
        }
        
        editModal.style.display = 'block';
    }
    
    // Save edited task
    function saveEditedTask() {
        const text = editTaskInput.value.trim();
        const dueDateTime = editTaskDateTime.value;
        
        if (text === '') {
            alert('Task description cannot be empty');
            return;
        }
        
        tasks[currentEditIndex].text = text;
        tasks[currentEditIndex].dueDateTime = dueDateTime || null;
        
        saveTasks();
        renderTasks();
        closeEditModal();
    }
    
    // Close edit modal
    function closeEditModal() {
        editModal.style.display = 'none';
        currentEditIndex = null;
    }
    
    // Update task count
    function updateTaskCount() {
        const activeTasks = tasks.filter(task => !task.completed).length;
        taskCount.textContent = `${activeTasks} ${activeTasks === 1 ? 'task' : 'tasks'} remaining`;
    }
    
    // Clear completed tasks
    function clearCompletedTasks() {
        if (confirm('Are you sure you want to clear all completed tasks?')) {
            tasks = tasks.filter(task => !task.completed);
            saveTasks();
            renderTasks();
            updateTaskCount();
        }
    }
    
    // Change filter
    function changeFilter(filter) {
        currentFilter = filter;
        
        // Update active button
        filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        renderTasks();
    }
    
    // Save tasks to localStorage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    // Event listeners
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTask();
    });
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => changeFilter(btn.dataset.filter));
    });
    
    clearCompletedBtn.addEventListener('click', clearCompletedTasks);
    
    saveEditBtn.addEventListener('click', saveEditedTask);
    closeBtn.addEventListener('click', closeEditModal);
    
    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
    
    // Initialize the app
    init();
});