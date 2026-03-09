const prisma = require('../prismaClient');

exports.getCommentsByTask = async (req, res) => {
    try {
        const comments = await prisma.comment.findMany({
            where: { taskId: req.params.taskId },
            include: { user: { select: { id: true, name: true, email: true } } },
            orderBy: { createdAt: 'asc' } // Oldest first
        });
        res.json(comments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.addComment = async (req, res) => {
    const { text } = req.body;
    const { taskId } = req.params;

    try {
        const task = await prisma.task.findUnique({
            where: { id: taskId },
            include: { project: { include: { members: true } } }
        });

        if (!task) return res.status(404).json({ message: 'Task not found' });

        // Validate if the user is part of the project
        if (task.project.ownerId !== req.user.id && !task.project.members.some(m => m.id === req.user.id)) {
            return res.status(401).json({ message: 'Not authorized for this project' });
        }

        const comment = await prisma.comment.create({
            data: {
                text,
                taskId,
                userId: req.user.id
            },
            include: { user: { select: { id: true, name: true, email: true } } }
        });

        // Emitting real-time event via socket
        const io = req.app.get('io');
        io.to(task.projectId).emit('new_comment', {
            taskId: task.id,
            comment
        });

        // We can also emit a dedicated notification event here if needed
        io.to(task.projectId).emit('notification', {
            message: `${req.user.name} commented on task: ${task.title}`
        });

        res.status(201).json(comment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};
