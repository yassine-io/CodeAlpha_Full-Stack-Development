const prisma = require('../prismaClient');

exports.getProjects = async (req, res) => {
    try {
        const projects = await prisma.project.findMany({
            where: {
                OR: [
                    { ownerId: req.user.id },
                    { members: { some: { id: req.user.id } } }
                ]
            },
            include: {
                owner: { select: { id: true, name: true, email: true } },
                members: { select: { id: true, name: true, email: true } }
            }
        });
        res.json(projects);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getProjectById = async (req, res) => {
    try {
        const project = await prisma.project.findUnique({
            where: { id: req.params.id },
            include: {
                owner: { select: { id: true, name: true, email: true } },
                members: { select: { id: true, name: true, email: true } }
            }
        });

        if (!project) return res.status(404).json({ message: 'Project not found' });

        // Check access
        if (project.ownerId !== req.user.id && !project.members.some(m => m.id === req.user.id)) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        res.json(project);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.createProject = async (req, res) => {
    const { name, description } = req.body;
    try {
        const project = await prisma.project.create({
            data: {
                name,
                description,
                ownerId: req.user.id,
                members: {
                    connect: { id: req.user.id } // Owner is inherently a member
                }
            },
            include: {
                owner: { select: { id: true, name: true, email: true } },
                members: { select: { id: true, name: true, email: true } }
            }
        });
        res.status(201).json(project);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.addMember = async (req, res) => {
    const { projectId } = req.params;
    const { userId } = req.body;
    try {
        const project = await prisma.project.findUnique({
            where: { id: projectId },
            include: { members: true }
        });

        if (!project) return res.status(404).json({ message: 'Project not found' });

        if (project.ownerId !== req.user.id) {
            return res.status(401).json({ message: 'Only owner can add members' });
        }

        const updatedProject = await prisma.project.update({
            where: { id: projectId },
            data: {
                members: {
                    connect: { id: userId }
                }
            },
            include: {
                owner: { select: { id: true, name: true, email: true } },
                members: { select: { id: true, name: true, email: true } }
            }
        });

        res.json(updatedProject);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};
