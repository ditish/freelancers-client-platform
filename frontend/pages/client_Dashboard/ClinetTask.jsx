import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MdOutlineTaskAlt } from "react-icons/md";
import API from "../../src/utiles/axiosConfigaxios";
import {
  deleteTask,
  fetchTasks,
  updateTask,
} from "../../src/features/task/taskslice";
import { fetchProjects } from "../../src/features/Project/projectSlice";
import TaskForm from "../Taskform";

const field = "w-full p-3 rounded-lg glass-input";
const overlay =
  "fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4";
const menuItem =
  "w-full px-4 py-2 text-sm hover:bg-white/10 text-left transition-colors";

const ClientTasks = () => {
  const dispatch = useDispatch();
  const { tasks } = useSelector((state) => state.tasks);
  const [freelancers, setFreelancers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [assignTask, setAssignTask] = useState(null);
  const [newFreelancerId, setNewFreelancerId] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchTasks());
    API.get("/client/freelancers")
      .then((res) => setFreelancers(res.data.freelancers))
      .catch((error) => console.log(error));
  }, [dispatch]);

  const openAssign = (task) => {
    setAssignTask(task);
    setNewFreelancerId(task.assignedTo?._id || "");
    setOpenMenuId(null);
  };

  const handleAssign = async () => {
    await dispatch(
      updateTask({
        taskId: assignTask._id,
        taskData: {
          assignedTo: newFreelancerId,
          oldFreelancerId: assignTask.assignedTo?._id, // undefined on first assignment
        },
      }),
    );
    await dispatch(fetchTasks());
    setAssignTask(null);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const { _id, title, description, deadline, status } = editTask;
    const technologies = String(editTask.technologies || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    await dispatch(
      updateTask({
        taskId: _id,
        taskData: {
          title,
          description,
          technologies,
          status,
          deadline: deadline || null,
        },
      }),
    );
    await dispatch(fetchTasks());
    setEditTask(null);
  };

  const editChange = (e) =>
    setEditTask({ ...editTask, [e.target.name]: e.target.value });

  return (
    <div className="min-h-screen text-white">
      <div className="flex justify-between items-center flex-wrap gap-3 mb-6">
        <h2 className="text-2xl font-display font-bold flex items-center gap-2">
          <MdOutlineTaskAlt className="text-[#22d3ee]" /> My Tasks
        </h2>
        <button
          onClick={() => setShowForm(true)}
          className="btn-accent px-4 py-2 rounded-lg"
        >
          + Create Task
        </button>
      </div>

      {tasks.length === 0 ? (
        <p className="text-white/40">No task created yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tasks.map((task) => (
            <div key={task._id} className="glass-card p-6 rounded-xl relative">
              <button
                className="absolute top-3 right-3 text-white/50 hover:bg-white/10 hover:text-white rounded p-1"
                onClick={() =>
                  setOpenMenuId(openMenuId === task._id ? null : task._id)
                }
              >
                ⋮
              </button>
              {openMenuId === task._id && (
                <div className="absolute top-10 right-3 glass-panel rounded-lg shadow-2xl shadow-black/50 z-10 w-52 overflow-hidden">
                  {task.assignedTo && (
                    <button
                      className={`${menuItem} text-white/80`}
                      onClick={() => openAssign(task)}
                    >
                      Assign to another freelancer
                    </button>
                  )}
                  <button
                    className={`${menuItem} text-white/80`}
                    onClick={() => {
                      setEditTask(task);
                      setOpenMenuId(null);
                    }}
                  >
                    Edit task
                  </button>
                  <button
                    className={`${menuItem} text-red-400`}
                    onClick={async () => {
                      setOpenMenuId(null);
                      await dispatch(deleteTask(task._id));
                      dispatch(fetchTasks());
                    }}
                  >
                    Delete task
                  </button>
                </div>
              )}

              <h3 className="text-lg font-semibold">{task.title}</h3>
              <p className="text-white/70">{task.description}</p>
              {task.technologies?.length > 0 && (
                <p className="text-white/50">
                  Technology: {task.technologies.join(", ")}
                </p>
              )}
              <p className="text-white/50">
                Deadline:{" "}
                {task.deadline ? task.deadline.slice(0, 10) : "No deadline"}
              </p>
              <p className="text-white/50">Project: {task.projectId?.title}</p>
              <p
                className={
                  task.status === "Pending"
                    ? "text-yellow-400"
                    : "text-green-400"
                }
              >
                {task.status}
              </p>

              {task.assignedTo ? (
                <p className="mt-2 text-sm text-white/70">
                  Assigned To:{" "}
                  <span className="font-semibold text-white">
                    {task.assignedTo.name}
                  </span>
                </p>
              ) : (
                <button
                  onClick={() => openAssign(task)}
                  className="btn-accent mt-3 px-3 py-1.5 rounded-lg text-sm"
                >
                  Assign freelancer
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {showForm && <TaskForm onClose={() => setShowForm(false)} />}

      {editTask && (
        <div className={overlay}>
          <div className="glass-panel w-full max-w-md p-6 rounded-xl">
            <h3 className="text-xl font-display font-bold mb-4">Edit Task</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <input
                name="title"
                className={field}
                value={editTask.title}
                onChange={editChange}
                required
              />
              <textarea
                name="description"
                className={field}
                value={editTask.description || ""}
                onChange={editChange}
                required
              />
              <input
                name="technologies"
                placeholder="Technology required (optional)"
                className={field}
                value={String(editTask.technologies || "")}
                onChange={editChange}
              />
              <input
                type="date"
                name="deadline"
                className={field}
                value={editTask.deadline?.slice(0, 10) || ""}
                onChange={editChange}
              />
              <select
                name="status"
                className={`${field} [&>option]:text-black`}
                value={editTask.status}
                onChange={editChange}
              >
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 btn-ghost rounded-lg"
                  onClick={() => setEditTask(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 btn-accent rounded-lg"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {assignTask && (
        <div className={overlay}>
          <div className="glass-panel w-full max-w-md p-6 rounded-xl">
            <h3 className="text-xl font-display font-bold mb-4">
              {assignTask.assignedTo ? "Reassign Task" : "Assign Task"}
            </h3>
            <p className="text-white/60 mb-4">Task: {assignTask.title}</p>
            <select
              className={`${field} mb-4 [&>option]:text-black`}
              value={newFreelancerId}
              onChange={(e) => setNewFreelancerId(e.target.value)}
            >
              <option value="">Select Freelancer</option>
              {freelancers.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name}
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 btn-ghost rounded-lg"
                onClick={() => setAssignTask(null)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 btn-accent rounded-lg disabled:opacity-50"
                disabled={!newFreelancerId}
                onClick={handleAssign}
              >
                {assignTask.assignedTo ? "Reassign" : "Assign"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientTasks;
