import Project from "../models/Project.js";
import Task from "../models/Task.js";

export async function getProjects(req, res, next) {
  try {
    const username = (req.user?.username || req.query.user || "demo").toLowerCase();
    const { status, search } = req.query;

    const query = { username };
    if (status) query.status = status;
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    const projects = await Project.find(query).sort({ createdAt: -1 });
    return res.status(200).json(projects);
  } catch (err) {
    next(err);
  }
}

export async function createProject(req, res, next) {
  try {
    const username = (req.user?.username || req.body.username || "demo").toLowerCase();
    const { title, description, status } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Project title is required" });
    }

    const project = await Project.create({
      title,
      description: description || "",
      status: status || "Active",
      username,
    });
    return res.status(201).json(project);
  } catch (err) {
    next(err);
  }
}

export async function getTasks(req, res, next) {
  try {
    const username = (req.user?.username || req.query.user || "demo").toLowerCase();
    const { status, priority, search, project } = req.query;

    const query = { username };
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (project) query.project = project;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const tasks = await Task.find(query).populate("project", "title").sort({ createdAt: -1 });
    return res.status(200).json(tasks);
  } catch (err) {
    next(err);
  }
}

export async function createTask(req, res, next) {
  try {
    const username = (req.user?.username || req.body.username || "demo").toLowerCase();
    const { title, description, priority, status, dueDate, project } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Task title is required" });
    }

    const task = await Task.create({
      title,
      description: description || "",
      priority: priority || "Medium",
      status: status || "Open",
      dueDate: dueDate || "",
      project: project || null,
      username,
    });
    return res.status(201).json(task);
  } catch (err) {
    next(err);
  }
}

export async function getDashboardMetrics(req, res, next) {
  try {
    const username = (req.user?.username || req.query.user || "demo").toLowerCase();

    const [total, open, inProgress, completed] = await Promise.all([
      Task.countDocuments({ username }),
      Task.countDocuments({ username, status: "Open" }),
      Task.countDocuments({ username, status: "In Progress" }),
      Task.countDocuments({ username, status: "Completed" }),
    ]);

    return res.status(200).json({
      total,
      open,
      inProgress,
      completed,
    });
  } catch (err) {
    next(err);
  }
}
