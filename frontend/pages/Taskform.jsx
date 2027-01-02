import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createTask, fetchTasks } from "../src/features/task/taskslice"
import { fetchProjects } from "../src/features/Project/projectSlice";

const field = "w-full p-3 rounded-lg glass-input";

// Pass projectId to lock the form to one project; leave it out to show a project picker.
const TaskForm = ({ projectId, onClose }) => {
  const dispatch = useDispatch();
  const { projects } = useSelector((state) => state.projects);
  const [form, setForm] = useState({
    title: "",
    description: "",
    deadline: "",
    technologies: "",
    projectId: projectId || "",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { deadline, technologies, ...taskData } = form;
    if (deadline) taskData.deadline = deadline; // optional: only send if chosen
    const techList = technologies.split(",").map((t) => t.trim()).filter(Boolean);
    if (techList.length) taskData.technologies = techList;
     // if the project already has a freelancer, assign the task to them
  const project = projects.find((p) => p._id === taskData.projectId);
  const freelancer = project?.assignedTo?._id || project?.assignedTo;
  if (freelancer) taskData.assignedTo = freelancer;
    onClose();
    await dispatch(createTask(taskData));
    dispatch(fetchTasks());
    dispatch(fetchProjects()); // keeps totalTask up to date
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-panel text-white w-full max-w-md p-6 rounded-xl">
        <h3 className="text-xl font-display font-bold mb-4">Create Task</h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!projectId && (
            <select name="projectId" value={form.projectId} onChange={handleChange}
              required className={`${field} [&>option]:text-black`}>
              <option value="">Select Project</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>{p.title}</option>
              ))}
            </select>
          )}
          <input name="title" placeholder="Task Title" value={form.title}
            onChange={handleChange} required className={field} />
          <textarea name="description" placeholder="Task Description" value={form.description}
            onChange={handleChange} required className={field} />
          <input name="technologies" placeholder="Technology required (optional), e.g. React, Node.js"
            value={form.technologies} onChange={handleChange} className={field} />
          <label className="block text-sm text-white/60">
            Deadline (optional)
            <input type="date" name="deadline" value={form.deadline}
              onChange={handleChange} className={`${field} mt-1`} />
          </label>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 btn-ghost rounded-lg">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 btn-accent rounded-lg">
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
