import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { fetchProjects } from "../src/features/Project/projectSlice";
import { fetchTasks } from "../src/features/task/taskslice";

// A completed task counts as 100, otherwise use what the freelancer entered
const taskProgress = (task) =>
  task.status === "Completed" ? 100 : Math.min(100, Math.max(0, Number(task.progress) || 0));

const formatDate = (date) => (date ? date.slice(0, 10) : "No deadline");

const ProgressBar = ({ value }) => (
  <div className="flex items-center gap-3">
    <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
      <div className="h-full bg-[#22d3ee]" style={{ width: `${value}%` }} />
    </div>
    <span className="text-sm text-white/70">{value}%</span>
  </div>
);

const ProjectDetail = () => {
  const { projectId } = useParams();
  const dispatch = useDispatch();
  const { projects, isLoading } = useSelector((state) => state.projects);
  const { tasks } = useSelector((state) => state.tasks);

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchTasks());
  }, [dispatch]);

  const project = projects.find((p) => p._id === projectId);

  if (!project) {
    return <p className="text-white/50">{isLoading ? "Loading..." : "Project not found."}</p>;
  }

  const projectTasks = tasks.filter((t) => (t.projectId?._id || t.projectId) === projectId);

  const progress = projectTasks.length
    ? Math.round(projectTasks.reduce((sum, t) => sum + taskProgress(t), 0) / projectTasks.length)
    : 0;

  const taskNames = [...new Set(projectTasks.map((t) => t.assignedTo?.name).filter(Boolean))];
  const freelancers = taskNames.join(", ") || project.assignedTo?.name || "Not assigned";

  return (
    <div className="min-h-screen text-white space-y-6">
      {/* keep this path equal to your projects page route */}
      <Link to=".." relative="path" className="btn-ghost inline-block px-3 py-1.5 rounded-lg text-sm">
        Back to projects
      </Link>
   

      <div className="glass-card p-6 rounded-xl space-y-3">
        <h2 className="text-2xl font-display font-bold">{project.title}</h2>
        <p className="text-white/70">{project.description}</p>
        <p className="text-white/50">Deadline: {formatDate(project.deadline)}</p>
        <p className="text-white/50">Status: {project.status}</p>
        <p className="text-white/50">Freelancer: <span className="text-white">{freelancers}</span></p>
        <p className="font-semibold">Project progress</p>
        <ProgressBar value={progress} />
      </div>

      <h3 className="text-xl font-display font-bold">Tasks ({projectTasks.length})</h3>

      {projectTasks.length === 0 ? (
        <p className="text-white/40">No tasks in this project yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projectTasks.map((task) => (
            <div key={task._id} className="glass-card p-6 rounded-xl space-y-2">
              <h4 className="text-lg font-semibold">{task.title}</h4>
              <p className="text-white/70">{task.description}</p>
              {task.technologies?.length > 0 && (
                <p className="text-white/50">Technology: {task.technologies.join(", ")}</p>
              )}
              <p className="text-white/50">Deadline: {formatDate(task.deadline)}</p>
              <p className="text-white/50">Assigned to: {task.assignedTo?.name || "Not assigned"}</p>
              <p className={task.status === "Pending" ? "text-yellow-400" : "text-green-400"}>{task.status}</p>
              <ProgressBar value={taskProgress(task)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;