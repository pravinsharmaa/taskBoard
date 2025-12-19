import React, { useEffect, useState } from 'react';
import {
    Plus,
    Check,
    Square,
    Edit2,
    Trash2,
    Save,
    X,
    ClipboardList,
    Calendar,
    Download,
    Trash
} from 'lucide-react';

const Todo = () => {
    const [todoList, setTodoList] = useState([]);
    const [item, setItem] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editText, setEditText] = useState("");

    // Load tasks from localStorage on component mount
    useEffect(() => {
        const savedTasks = localStorage.getItem("todoList");
        if (savedTasks) {
            try {
                const parsedTasks = JSON.parse(savedTasks);
                setTodoList(parsedTasks);
            } catch (error) {
                console.error("Error parsing saved tasks:", error);
                localStorage.removeItem("todoList");
            }
        }
    }, []);

    // Save tasks to localStorage whenever todoList changes
    useEffect(() => {
        if (todoList.length > 0) {
            localStorage.setItem("todoList", JSON.stringify(todoList));
        } else {
            localStorage.removeItem("todoList");
        }
    }, [todoList]);

    const handleAdd = (e) => {
        e.preventDefault();

        if (!item.trim()) {
            alert("Please enter a task");
            return;
        }

        // Case-insensitive check for duplicates
        if (todoList.some(task => task.text.toLowerCase() === item.toLowerCase())) {
            alert("Task already exists!");
            setItem("");
            return;
        }

        const newTask = {
            id: Date.now(),
            text: item,
            completed: false,
            createdAt: new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            })
        };

        setTodoList([...todoList, newTask]);
        setItem("");
    };

    const handleDelete = (id) => {
        if (window.confirm("Are you sure you want to delete this task?")) {
            setTodoList(todoList.filter(task => task.id !== id));
        }
    };

    const handleEdit = (task) => {
        setEditingId(task.id);
        setEditText(task.text);
    };

    const handleSaveEdit = (id) => {
        if (!editText.trim()) {
            alert("Task cannot be empty");
            return;
        }

        // Check for duplicates when editing
        if (todoList.some(task => 
            task.id !== id && task.text.toLowerCase() === editText.toLowerCase()
        )) {
            alert("Task already exists!");
            return;
        }

        setTodoList(todoList.map(task =>
            task.id === id ? { ...task, text: editText } : task
        ));
        setEditingId(null);
        setEditText("");
    };

    const handleToggleComplete = (id) => {
        setTodoList(todoList.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        ));
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setEditText("");
    };

    const handleClearAll = () => {
        if (window.confirm("Are you sure you want to clear all tasks?")) {
            setTodoList([]);
            localStorage.removeItem("todoList");
        }
    };

    const handleExportTasks = () => {
        const dataStr = JSON.stringify(todoList, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `tasks-${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    };

    // Count tasks
    const totalTasks = todoList.length;
    const completedTasks = todoList.filter(task => task.completed).length;

    return (
        <div className='todo-app'>
            {/* Input Section */}
            <div className='input-section'>
                <form onSubmit={handleAdd}>
                    <input
                        type="text"
                        value={item}
                        onChange={e => setItem(e.target.value)}
                        placeholder="What needs to be done?"
                        autoFocus
                    />
                    <button className='btn-primary' type='submit'>
                        <Plus size={18} />
                        Add Task
                    </button>
                </form>
            </div>

            {/* Task List */}
            <div className='list-section'>
                {totalTasks === 0 ? (
                    <div className="empty-state">
                        <ClipboardList size={48} className="empty-state-icon" />
                        <p className="empty-state-text">No tasks yet. Add your first task above.</p>
                    </div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <td style={{ width: '60px' }}>Status</td>
                                <td>Task</td>
                                <td style={{ width: '100px' }}>Date</td>
                                <td style={{ width: '120px' }}>Actions</td>
                            </tr>
                        </thead>
                        <tbody>
                            {todoList.map(task => (
                                <tr
                                    key={task.id}
                                    className={task.completed ? 'task-completed' : ''}
                                    data-label={`Task: ${task.text}`}
                                >
                                    <td data-label="Status">
                                        <button
                                            className="action-btn"
                                            onClick={() => handleToggleComplete(task.id)}
                                            title={task.completed ? "Mark as incomplete" : "Mark as complete"}
                                        >
                                            {task.completed ? (
                                                <Check size={18} color="#40c057" />
                                            ) : (
                                                <Square size={18} />
                                            )}
                                        </button>
                                    </td>
                                    <td data-label="Task">
                                        {editingId === task.id ? (
                                            <input
                                                type="text"
                                                className="edit-input"
                                                value={editText}
                                                onChange={e => setEditText(e.target.value)}
                                                onKeyDown={e => {
                                                    if (e.key === 'Enter') handleSaveEdit(task.id);
                                                    if (e.key === 'Escape') handleCancelEdit();
                                                }}
                                                autoFocus
                                            />
                                        ) : (
                                            <span className="task-text">{task.text}</span>
                                        )}
                                    </td>
                                    <td data-label="Date">
                                        <div className="task-date">
                                            <Calendar size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                                            {task.createdAt}
                                        </div>
                                    </td>
                                    <td data-label="Actions">
                                        <div className="action-buttons">
                                            {editingId === task.id ? (
                                                <>
                                                    <button
                                                        className="action-btn save"
                                                        onClick={() => handleSaveEdit(task.id)}
                                                        title="Save"
                                                    >
                                                        <Save size={18} />
                                                    </button>
                                                    <button
                                                        className="action-btn cancel"
                                                        onClick={handleCancelEdit}
                                                        title="Cancel"
                                                    >
                                                        <X size={18} />
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        className="action-btn edit"
                                                        onClick={() => handleEdit(task)}
                                                        title="Edit"
                                                    >
                                                        <Edit2 size={18} />
                                                    </button>
                                                    <button
                                                        className="action-btn delete"
                                                        onClick={() => handleDelete(task.id)}
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Footer Actions */}
            {totalTasks > 0 && (
                <div className="todo-footer">
                    <div className="task-stats">
                        <span className="stat-item">
                            Total: <strong>{totalTasks}</strong>
                        </span>
                        <span className="stat-item">
                            Completed: <strong>{completedTasks}</strong>
                        </span>
                        <span className="stat-item">
                            Remaining: <strong>{totalTasks - completedTasks}</strong>
                        </span>
                    </div>
                    <div className="auto-save-notice">
                        <Save size={14} />
                        <span>Tasks are automatically saved</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Todo;