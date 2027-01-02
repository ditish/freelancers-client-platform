import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { FaBriefcase } from "react-icons/fa6";
import {
  fetchProjects,
  createProject,
  deleteProjectbyID,
} from "../../src/features/Project/projectSlice";
import {  Link } from "react-router-dom";
import API from "../../src/utiles/axiosConfigaxios";
import TaskForm from "../Taskform";

const field = "w-full p-3 rounded-lg glass-input";

const ClientProjects = () => {
  const dispatch = useDispatch();
  const { projects, isLoading } = useSelector((state) => state.projects);
  const [params] = useSearchParams();
  const freelancerId = params.get("freelancer") || "";

  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [taskProjectId, setTaskProjectId] = useState(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    deadline: "",
  });

  const [freelancers, setFreelancers] = useState([]);
  const [assignProject, setAssignProject] = useState(null);
  const [newFreelancerId, setNewFreelancerId] = useState("");

  useEffect(() => {
    dispatch(fetchProjects());
    API.get("/client/freelancers")
      .then((res) => setFreelancers(res.data.freelancers))
      .catch((error) => console.log(error));
  }, [dispatch]);

  // assignedTo may be a plain id or a populated object
  const assignedId = (project) =>
    project?.assignedTo?._id || project?.assignedTo || "";
  const assignedName = (project) =>
    project.assignedTo?.name ||
    freelancers.find((f) => f._id === assignedId(project))?.name;

  const openAssign = (project) => {
    setAssignProject(project);
    setNewFreelancerId(assignedId(project));
  };
  const handleAssignClick = () => {
  const newName = freelancers.find((f) => f._id === newFreelancerId)?.name;
  const hasOther = assignProject.taskFreelancers
    ?.filter(Boolean)
    .some((name) => name !== newName);

  if (hasOther) setShowConfirm(true); // warn first
  else handleAssign();
};

  const handleAssign = async () => {
    try {
      await API.put(`/project/${assignProject._id}/assign`, {
        freelancerId: newFreelancerId,
      });
      dispatch(fetchProjects());
      setAssignProject(null);
setShowConfirm(false);
    } catch (error) {
       console.log(error.response?.data);
    }
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submitHandler = (e) => {
    e.preventDefault();
    dispatch(createProject({ ...form, freelancerId }));
    setShowModal(false);
    setForm({ title: "", description: "", deadline: "" });
  };

  const handleDelete = async (id) => {
    await dispatch(deleteProjectbyID(id));
    dispatch(fetchProjects());
  };

  return (
    <div className="min-h-screen text-white">
      <div className="flex justify-between flex-wrap gap-3 items-center mb-6">
        <h2 className="text-2xl font-display font-bold flex items-center gap-2">
          <FaBriefcase className="text-[#7c6cf6]" /> My Projects
        </h2>
        <button
          className="btn-accent px-4 py-2 rounded-lg"
          onClick={() => setShowModal(true)}
        >
          + Create Project
        </button>
      </div>

      {isLoading ? (
        <p className="text-white/50">Loading...</p>
      ) : projects.length === 0 ? (
        <p className="text-white/40">No projects created yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((project) => {
  // task freelancers, each name once
  const taskNames = [...new Set(project.taskFreelancers?.filter(Boolean))];

  return (
    <div key={project._id} className="glass-card p-6 rounded-xl">
      <h3 className="text-lg font-semibold">{project.title}</h3>
      <p className="text-white/50">{project.description}</p>
      <p className="text-white/50">{project.deadline}</p>
      <p className="text-white/50">totalTask: {project.totalTask}</p>
      <span className="text-white/50">Status:</span>
      <p
        className={
          project.status === "Pending" ? "text-yellow-400" : "text-green-400"
        }
      >
        {project.status}
      </p>

      <p className="mt-2 text-sm text-white/70">
        Freelancer:{" "}
        <span className="font-semibold text-white">
          {taskNames.join(", ") || assignedName(project) || "Not assigned"}
        </span>
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => openAssign(project)}
          className="btn-accent px-3 mt-2 py-1.5 rounded-lg text-sm"
        >
          {assignedId(project) ? "Reassign freelancer" : "Assign freelancer"}
        </button>
        <button
          onClick={() => handleDelete(project._id)}
          className="bg-red-600/80 hover:bg-red-600 px-3 mt-2 py-1.5 rounded-lg text-sm"
        >
          delete
        </button>
        <button
          onClick={() => setTaskProjectId(project._id)}
          className="btn-ghost px-3 mt-2 py-1.5 rounded-lg text-sm"
        >
          create task
        </button>
        <Link to={project._id} relative="path" className="btn-ghost px-3 mt-2 py-1.5 rounded-lg text-sm">
  See project details
</Link>
      </div>
    </div>
  );
})}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel w-full max-w-md p-6 rounded-xl">
            <h3 className="text-xl font-display font-bold mb-4">
              Create Project
            </h3>
            <form onSubmit={submitHandler} className="space-y-4">
              <input
                name="title"
                placeholder="Project Title"
                className={field}
                value={form.title}
                onChange={handleChange}
                required
              />
              <textarea
                name="description"
                placeholder="Project Description"
                className={field}
                value={form.description}
                onChange={handleChange}
                required
              />
              <input
                type="date"
                name="deadline"
                className={field}
                value={form.deadline}
                onChange={handleChange}
                required
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 btn-ghost rounded-lg"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 btn-accent rounded-lg"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {assignProject && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel w-full max-w-md p-6 rounded-xl">
            <h3 className="text-xl font-display font-bold mb-4">
              {assignedId(assignProject)
                ? "Reassign Freelancer"
                : "Assign Freelancer"}
            </h3>
            <p className="text-white/60 mb-4">Project: {assignProject.title}</p>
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
                onClick={() => setAssignProject(null)}

              >
                Cancel
              </button>
              <button
                className="px-4 py-2 btn-accent rounded-lg disabled:opacity-50"
                disabled={
                  !newFreelancerId 
                }
                onClick={handleAssignClick}
              >
                {assignedId(assignProject) ? "Reassign" : "Assign"}
              </button>
            </div>
          </div>
        </div>
      )}

      {taskProjectId && (
        <TaskForm
          projectId={taskProjectId}
          onClose={() => setTaskProjectId(null)}
        />
      )}

  {showConfirm && assignProject && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
    <div className="glass-panel w-full max-w-md p-6 rounded-xl">
      <h3 className="text-xl font-bold mb-3">Change all tasks?</h3>
      <p className="text-white/70 mb-4">
        Some tasks in "{assignProject.title}" have a different freelancer. All tasks
        in this project will be assigned to the selected freelancer.
      </p>
      <div className="flex justify-end gap-3">
        <button
          className="min-w-28 px-6 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 transition-colors"
          onClick={() => setShowConfirm(false)}
        >
          Cancel
        </button>
        <button
          className="min-w-36 px-6 py-2 rounded-lg bg-[#7c6cf6]/30 hover:bg-[#7c6cf6]/45 border border-[#7c6cf6]/40 text-white transition-colors"
          onClick={handleAssign}
        >
          Yes, change all
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default ClientProjects;
