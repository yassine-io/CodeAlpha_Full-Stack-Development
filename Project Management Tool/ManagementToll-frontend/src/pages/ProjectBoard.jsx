import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../api';
import Sidebar from '../components/Sidebar';
import { Plus, UserPlus, MoreHorizontal, ChevronLeft, Loader2, MessageSquare, User, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import io from 'socket.io-client';
import TaskModal from '../components/TaskModal';

const COLUMNS = [
    { id: 'todo', title: 'To Do', color: '#6366f1' },
    { id: 'in-progress', title: 'In Progress', color: '#a855f7' },
    { id: 'done', title: 'Done', color: '#10b981' }
];

const ProjectBoard = () => {
    const { id: projectId } = useParams();
    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [socket, setSocket] = useState(null);
    const [selectedTask, setSelectedTask] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        fetchProjectData();

        // Socket initialization
        const newSocket = io('http://localhost:5000');
        setSocket(newSocket);

        newSocket.on('connect', () => {
            newSocket.emit('join_project', projectId);
        });

        newSocket.on('task_created', (newTask) => {
            setTasks(prev => [...prev, newTask]);
        });

        newSocket.on('task_updated', (updatedTask) => {
            setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
        });

        return () => newSocket.close();
    }, [projectId]);

    const fetchProjectData = async () => {
        try {
            const [projRes, tasksRes] = await Promise.all([
                api.get(`/projects/${projectId}`),
                api.get(`/tasks/project/${projectId}`)
            ]);
            setProject(projRes.data);
            setTasks(tasksRes.data);
        } catch (err) {
            console.error('Error fetching project data', err);
            navigate('/');
        } finally {
            setLoading(false);
        }
    };

    const onDragEnd = async (result) => {
        const { destination, source, draggableId } = result;
        if (!destination) return;
        if (destination.droppableId === source.droppableId && destination.index === source.index) return;

        const newStatus = destination.droppableId;

        // Optimistic update
        const updatedTasks = tasks.map(t => t.id === draggableId ? { ...t, status: newStatus } : t);
        setTasks(updatedTasks);

        try {
            await api.put(`/tasks/${draggableId}`, { status: newStatus });
        } catch (err) {
            console.error('Error updating task status', err);
            // Revert if error
            fetchProjectData();
        }
    };

    const addTask = async (columnId) => {
        const title = prompt('Enter task title:');
        if (!title) return;

        try {
            await api.post(`/tasks/project/${projectId}`, {
                title,
                status: columnId
            });
            // Socket will handle the update
        } catch (err) {
            console.error('Error adding task', err);
        }
    };

    const handleAddMember = async () => {
        const userId = prompt('Enter User ID to invite:');
        if (!userId) return;
        try {
            const { data } = await api.post(`/projects/${projectId}/members`, { userId });
            setProject(data);
            alert('Member added successfully!');
        } catch (err) {
            console.error('Error adding member', err);
            alert(err.response?.data?.message || 'Failed to add member');
        }
    };

    if (loading) return (
        <div style={{ display: 'flex', minHeight: '100vh', paddingLeft: '260px', alignItems: 'center', justifyContent: 'center' }}>
            <Sidebar />
            <Loader2 className="animate-spin" size={40} color="var(--primary)" />
        </div>
    );

    return (
        <div style={{ display: 'flex', minHeight: '100vh', paddingLeft: '260px', backgroundColor: '#0b1120' }}>
            <Sidebar />

            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <header style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(8px)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button onClick={() => navigate('/')} style={{ background: 'var(--glass)', color: 'white', padding: '0.5rem', borderRadius: '8px' }}>
                            <ChevronLeft size={20} />
                        </button>
                        <div>
                            <h1 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{project?.name}</h1>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Collaborative Workspace</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ display: 'flex', marginRight: '0.5rem' }}>
                            {project?.members?.slice(0, 3).map((m, i) => (
                                <div key={m.id} style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    background: 'var(--bg-sidebar)',
                                    border: '2px solid #0b1120',
                                    marginLeft: i > 0 ? '-8px' : '0',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    zIndex: 3 - i,
                                    fontSize: '0.75rem',
                                    fontWeight: '600',
                                    cursor: 'help'
                                }} title={m.name}>
                                    {m.name.charAt(0)}
                                </div>
                            ))}
                            {project?.members?.length > 3 && (
                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--glass)', border: '2px solid #0b1120', marginLeft: '-8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    +{project.members.length - 3}
                                </div>
                            )}
                        </div>
                        <button
                            onClick={handleAddMember}
                            style={{
                                background: 'var(--glass)',
                                color: 'white',
                                border: '1px solid var(--glass-border)',
                                padding: '0.375rem 0.75rem',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                fontSize: '0.875rem'
                            }}
                        >
                            <UserPlus size={16} />
                            Invite
                        </button>
                    </div>
                </header>

                <DragDropContext onDragEnd={onDragEnd}>
                    <div style={{ flex: 1, display: 'flex', gap: '1.5rem', padding: '1.5rem 2rem', overflowX: 'auto', alignItems: 'flex-start' }}>
                        {COLUMNS.map(column => (
                            <div key={column.id} style={{ width: '340px', minWidth: '340px', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', padding: '0 0.5rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: column.color }}></div>
                                        <h3 style={{ fontSize: '0.875rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
                                            {column.title}
                                            <span style={{ marginLeft: '0.5rem', opacity: 0.5 }}>({tasks.filter(t => t.status === column.id).length})</span>
                                        </h3>
                                    </div>
                                    <button onClick={() => addTask(column.id)} style={{ background: 'transparent', color: 'var(--text-muted)', padding: '4px' }}>
                                        <Plus size={18} />
                                    </button>
                                </div>

                                <Droppable droppableId={column.id}>
                                    {(provided, snapshot) => (
                                        <div
                                            {...provided.droppableProps}
                                            ref={provided.innerRef}
                                            style={{
                                                background: snapshot.isDraggingOver ? 'rgba(255,255,255,0.02)' : 'transparent',
                                                padding: '0.5rem',
                                                borderRadius: 'var(--radius)',
                                                minHeight: '200px',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '1rem'
                                            }}
                                        >
                                            {tasks
                                                .filter(t => t.status === column.id)
                                                .map((task, index) => (
                                                    <Draggable key={task.id} draggableId={task.id} index={index}>
                                                        {(provided, snapshot) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...provided.dragHandleProps}
                                                                className="glass"
                                                                onClick={() => setSelectedTask(task)}
                                                                style={{
                                                                    ...provided.draggableProps.style,
                                                                    padding: '1rem',
                                                                    borderRadius: 'var(--radius)',
                                                                    boxShadow: snapshot.isDragging ? '0 20px 25px -5px rgba(0,0,0,0.5)' : 'var(--shadow)',
                                                                    userSelect: 'none',
                                                                    border: snapshot.isDragging ? '1px solid var(--primary)' : '1px solid var(--glass-border)'
                                                                }}
                                                            >
                                                                <h4 style={{ fontSize: '0.9375rem', fontWeight: '500', marginBottom: '0.75rem' }}>{task.title}</h4>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                                                                            <MessageSquare size={14} />
                                                                            <span>2</span>
                                                                        </div>
                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                                                                            <Calendar size={14} />
                                                                            <span>{format(new Date(task.createdAt), 'MMM d')}</span>
                                                                        </div>
                                                                    </div>
                                                                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--bg-main)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                        <User size={12} color="var(--text-muted)" />
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                ))}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                            </div>
                        ))}
                    </div>
                </DragDropContext>

                {selectedTask && (
                    <TaskModal
                        task={selectedTask}
                        onClose={() => setSelectedTask(null)}
                    />
                )}
            </main>
        </div>
    );
};

export default ProjectBoard;
