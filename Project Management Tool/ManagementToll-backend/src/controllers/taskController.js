const prisma = require('../prismaClient');

exports.getTasksByProject = async (req, res) => {
    try {
        const tasks = await prisma.task.findMany({
            where: { projectId: req.params.projectId },
            include: { assignees: { select: { id: true, name: true, email: true } } }
        });
        res.json(tasks);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.createTask = async (req, res) => {
    const { title, description, status, assignees } = req.body;
    const { projectId } = req.params;

    try {
        // Check if project exists and user has access
        const project = await prisma.project.findUnique({
            where: { id: projectId },
            include: { members: true }
        });
        if (!project) return res.status(404).json({ message: 'Project not found' });

        if (project.ownerId !== req.user.id && !project.members.some(m => m.id === req.user.id)) {
            return res.status(401).json({ message: 'Not authorized for this project' });
        }

        const task = await prisma.task.create({
            data: {
                title,
                description,
                status: status || 'todo',
                projectId,
                assignees: assignees && assignees.length > 0 ? {
                    connect: assignees.map(id => ({ id }))
                } : undefined
            },
            include: { assignees: { select: { id: true, name: true, email: true } } }
        });

        // Emitting real-time event via socket
        const io = req.app.get('io');
        io.to(projectId).emit('task_created', task);

        res.status(201).json(task);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.updateTaskStatus = async (req, res) => {
    const { taskId } = req.params;
    const { status } = req.body;

    try {
        const task = await prisma.task.update({
            where: { id: taskId },
            data: { status },
            include: { assignees: { select: { id: true, name: true, email: true } } }
        });

        if (!task) return res.status(404).json({ message: 'Task not found' });

        // Emitting real-time event
        const io = req.app.get('io');
        io.to(task.projectId).emit('task_updated', task);

        res.json(task);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};
