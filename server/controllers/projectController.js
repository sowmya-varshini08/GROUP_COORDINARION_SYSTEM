const Project = require('../models/Project');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const User = require('../models/User');

exports.createProject = async (req, res) => {
    const { title, description, deadline, members, inviteCode } = req.body;
    try {
        // Generate a random 6-character code if not provided
        const finalInviteCode = inviteCode || Math.random().toString(36).substring(2, 8).toUpperCase();

        const project = await Project.create({
            title,
            description,
            deadline,
            inviteCode: finalInviteCode,
            createdBy: req.user._id,
            organization: req.user.organization,
            members: [...(members || []), req.user._id]
        });
        res.status(201).json(project);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Invite code already in use. Please try another one.' });
        }
        res.status(500).json({ message: error.message });
    }
};

exports.joinProject = async (req, res) => {
    const { inviteCode } = req.body;
    try {
        const project = await Project.findOne({
            inviteCode: inviteCode.toUpperCase(),
            organization: req.user.organization
        });

        if (!project) {
            return res.status(404).json({ message: 'Invalid invite code or project not found in your organization.' });
        }

        if (project.members.includes(req.user._id)) {
            return res.status(400).json({ message: 'You are already a member of this project.' });
        }

        project.members.push(req.user._id);
        await project.save();

        // Notify project owner
        await Notification.create({
            user: project.createdBy,
            message: `${req.user.name} joined project: ${project.title}`
        });

        res.json({ message: 'Successfully joined project', project });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getProjects = async (req, res) => {
    try {
        const projects = await Project.find({ organization: req.user.organization })
            .populate('members', 'name email')
            .populate('createdBy', 'name email');
        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createTask = async (req, res) => {
    const { title, description, project, assignedTo, priority, dueDate } = req.body;
    try {
        const task = await Task.create({
            title,
            description,
            project,
            assignedTo,
            priority,
            dueDate
        });

        if (assignedTo) {
            await Notification.create({
                user: assignedTo,
                message: `New task assigned: ${title}`
            });
        }

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getTasks = async (req, res) => {
    try {
        // Members see their tasks, admins see all org tasks or project tasks
        const query = req.user.role === 'Admin' ? {} : { assignedTo: req.user._id };
        const tasks = await Task.find(query).populate('project').populate('assignedTo', 'name email');

        // Filter tasks by organization via project reference
        const filteredTasks = tasks.filter(task =>
            task.project && task.project.organization && task.project.organization.toString() === req.user.organization.toString()
        );

        res.json(filteredTasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateTaskStatus = async (req, res) => {
    const { status } = req.body;
    try {
        const task = await Task.findById(req.params.id).populate('project');
        if (!task) return res.status(404).json({ message: 'Task not found' });

        task.status = status;
        await task.save();

        // Notify admin if completed
        const project = await Project.findById(task.project);
        if (status === 'Completed') {
            await Notification.create({
                user: project.createdBy,
                message: `Task "${task.title}" completed by ${req.user.name}`
            });
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.markNotificationRead = async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);
        if (notification) {
            notification.read = true;
            await notification.save();
            res.json(notification);
        } else {
            res.status(404).json({ message: 'Notification not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
