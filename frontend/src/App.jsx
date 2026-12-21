
import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api";

function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem("taskflow_token") || ""
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("taskflow_user")) || null;
    } catch {
      return null;
    }
  });

  const [tasks, setTasks] = useState([]);
  const [page, setPage] = useState("login");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    status: "pending",
  });

  const [filter, setFilter] = useState("all");

  const request = async (endpoint, options = {}, authToken = token) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  };

  // Load tasks
  const loadTasks = async (currentToken = token) => {
    try {
      setLoading(true);
      const data = await request("/tasks", {}, currentToken);
      setTasks(data.tasks || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadTasks(token);
    }
  }, [token]);

  // Login and registration
  const handleAuth = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const endpoint =
        page === "register" ? "/auth/register" : "/auth/login";

      const body =
        page === "register"
          ? authForm
          : {
              email: authForm.email,
              password: authForm.password,
            };

      const data = await request(endpoint, {
        method: "POST",
        body: JSON.stringify(body),
      }, "");

      localStorage.setItem("taskflow_token", data.token);
      localStorage.setItem("taskflow_user", JSON.stringify(data.user));

      setUser(data.user);
      setToken(data.token);
      setMessage("");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("taskflow_token");
    localStorage.removeItem("taskflow_user");

    setToken("");
    setUser(null);
    setTasks([]);
    setPage("login");
    setMessage("");
  };

  // Create or update task
  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const endpoint = editingId
        ? `/tasks/${editingId}`
        : "/tasks";

      await request(endpoint, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(taskForm),
      });

      setTaskForm({
        title: "",
        description: "",
        priority: "medium",
        status: "pending",
      });

      setEditingId(null);
      await loadTasks();
      setMessage(editingId ? "Task updated successfully!" : "Task created successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Edit task
  const editTask = (task) => {
    setEditingId(task._id);

    setTaskForm({
      title: task.title || "",
      description: task.description || "",
      priority: task.priority || "medium",
      status: task.status || "pending",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete task
  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await request(`/tasks/${id}`, {
        method: "DELETE",
      });

      await loadTasks();
      setMessage("Task deleted successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    return task.status === filter;
  });

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status !== "completed"
  ).length;

  // Authentication screen
  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="brand">
            <span className="brand-icon">✓</span>
            <span>TaskFlow</span>
          </div>

          <h1>
            {page === "login" ? "Welcome back!" : "Create your account"}
          </h1>

          <p className="subtitle">
            {page === "login"
              ? "Sign in to manage your daily tasks."
              : "Start organizing your work today."}
          </p>

          {message && <div className="message error">{message}</div>}

          <form onSubmit={handleAuth}>
            {page === "register" && (
              <div className="field">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={authForm.name}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, name: e.target.value })
                  }
                  required
                />
              </div>
            )}

            <div className="field">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={authForm.email}
                onChange={(e) =>
                  setAuthForm({ ...authForm, email: e.target.value })
                }
                required
              />
            </div>

            <div className="field">
              <label>Password</label>
              <input
                type="password"
                placeholder="Minimum 8 characters"
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({ ...authForm, password: e.target.value })
                }
                minLength={8}
                required
              />
            </div>

            <button className="primary-btn" disabled={loading}>
              {loading
                ? "Please wait..."
                : page === "login"
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>

          <p className="switch-auth">
            {page === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setPage(page === "login" ? "register" : "login");
                setMessage("");
              }}
            >
              {page === "login" ? "Sign Up" : "Sign In"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // Main dashboard
  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">✓</span>
          <span>TaskFlow</span>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <button
          className={`nav-link ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          <span>▦</span> All Tasks
        </button>

        <button
          className={`nav-link ${filter === "pending" ? "active" : ""}`}
          onClick={() => setFilter("pending")}
        >
          <span>◷</span> Pending
        </button>

        <button
          className={`nav-link ${filter === "in-progress" ? "active" : ""}`}
          onClick={() => setFilter("in-progress")}
        >
          <span>◉</span> In Progress
        </button>

        <button
          className={`nav-link ${filter === "completed" ? "active" : ""}`}
          onClick={() => setFilter("completed")}
        >
          <span>✓</span> Completed
        </button>

        <div className="sidebar-bottom">
          <div className="user-info">
            <div className="avatar">
              {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user?.name || "User"}</strong>
              <small>{user?.email}</small>
            </div>
          </div>

          <button className="logout-btn" onClick={logout}>
            ↪ Sign Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome">YOUR WORKSPACE</p>
            <h1>My Tasks</h1>
          </div>

          <button
            className="refresh-btn"
            onClick={() => loadTasks()}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </header>

        {message && (
          <div className="message">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        <section className="stats">
          <div className="stat-card">
            <span>Total Tasks</span>
            <h2>{tasks.length}</h2>
            <small>All your tasks</small>
          </div>

          <div className="stat-card">
            <span>Pending Tasks</span>
            <h2>{pendingTasks}</h2>
            <small>Tasks to work on</small>
          </div>

          <div className="stat-card">
            <span>Completed</span>
            <h2>{completedTasks}</h2>
            <small>Successfully finished</small>
          </div>
        </section>

        <section className="task-form-section">
          <div className="section-title">
            <h2>{editingId ? "Edit Task" : "Create New Task"}</h2>
            {editingId && (
              <button
                className="cancel-btn"
                onClick={() => {
                  setEditingId(null);
                  setTaskForm({
                    title: "",
                    description: "",
                    priority: "medium",
                    status: "pending",
                  });
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form className="task-form" onSubmit={handleTaskSubmit}>
            <div className="field">
              <label>Task Title</label>
              <input
                type="text"
                placeholder="What needs to be done?"
                value={taskForm.title}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, title: e.target.value })
                }
                required
              />
            </div>

            <div className="field">
              <label>Description</label>
              <textarea
                placeholder="Add task details..."
                value={taskForm.description}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, description: e.target.value })
                }
                rows="3"
              />
            </div>

            <div className="form-row">
              <div className="field">
                <label>Priority</label>
                <select
                  value={taskForm.priority}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, priority: e.target.value })
                  }
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="field">
                <label>Status</label>
                <select
                  value={taskForm.status}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, status: e.target.value })
                  }
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            <button className="primary-btn create-btn" disabled={loading}>
              {loading
                ? "Saving..."
                : editingId
                  ? "Update Task"
                  : "+ Add Task"}
            </button>
          </form>
        </section>

        <section className="tasks-section">
          <div className="section-title">
            <div>
              <h2>Task List</h2>
              <p>{filteredTasks.length} tasks found</p>
            </div>
          </div>

          {loading && tasks.length === 0 ? (
            <p className="empty-state">Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <span>✓</span>
              <h3>No tasks found</h3>
              <p>Create a task to get started.</p>
            </div>
          ) : (
            <div className="task-list">
              {filteredTasks.map((task) => (
                <article className="task-card" key={task._id}>
                  <div className="task-details">
                    <h3>{task.title}</h3>
                    <p>{task.description || "No description provided."}</p>

                    <div className="task-tags">
                      <span className={`priority ${task.priority}`}>
                        {task.priority} priority
                      </span>

                      <span className={`status ${task.status}`}>
                        {task.status}
                      </span>
                    </div>
                  </div>

                  <div className="task-actions">
                    <button
                      className="edit-btn"
                      onClick={() => editTask(task)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => deleteTask(task._id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
