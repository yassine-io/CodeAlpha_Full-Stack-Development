import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import Sidebar from '../components/Sidebar';
import { Plus, Folder, Clock, Users, ArrowRight, Loader2 } from 'lucide-react';

const Dashboard = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newProject, setNewProject] = useState({ name: '', description: '' });
    const [creating, setCreating] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const { data } = await api.get('/projects');
            setProjects(data);
        } catch (err) {
            console.error('Error fetching projects', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            const { data } = await api.post('/projects', newProject);
            setProjects([...projects, data]);
            setIsModalOpen(false);
            setNewProject({ name: '', description: '' });
        } catch (err) {
            console.error('Error creating project', err);
        } finally {
            setCreating(false);
        }
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', paddingLeft: '260px' }}>
            <Sidebar />

            <main style={{ flex: 1, padding: '2rem' }} className="animate-fade-in">
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                    <div>
                        <h1 style={{ fontSize: '1.875rem', fontWeight: '700' }}>My Projects</h1>
                        <p style={{ color: 'var(--text-muted)' }}>Manage your active workspaces and tasks</p>
                    </div>
                    <button className="primary" onClick={() => setIsModalOpen(true)}>
                        <Plus size={20} />
                        New Project
                    </button>
                </header>

                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
                        <Loader2 className="animate-spin" size={32} color="var(--primary)" />
                    </div>
                ) : projects.length === 0 ? (
                    <div className="glass" style={{ padding: '4rem', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
                        <Folder size={48} color="var(--text-muted)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
                        <h3>No projects found</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Start by creating your first collaborative workspace.</p>
                        <button className="primary" style={{ margin: '0 auto' }} onClick={() => setIsModalOpen(true)}>
                            Get Started
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                        {projects.map((project) => (
                            <div
                                key={project.id}
                                className="glass"
                                style={{
                                    padding: '1.5rem',
                                    borderRadius: 'var(--radius-lg)',
                                    cursor: 'pointer',
                                    transition: 'transform 0.2s',
                                    display: 'flex',
                                    flexDirection: 'column'
                                }}
                                onClick={() => navigate(`/project/${project.id}`)}
                                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                    <div className="premium-gradient" style={{ width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Folder size={20} color="white" />
                                    </div>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600' }}>{project.name}</h3>
                                </div>

                                <p style={{
                                    color: 'var(--text-muted)',
                                    fontSize: '0.875rem',
                                    marginBottom: '1.5rem',
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                    flex: 1
                                }}>
                                    {project.description || 'No description provided.'}
                                </p>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                                        <Users size={14} />
                                        <span>{project.members?.length || 0} Members</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--primary)', fontSize: '0.875rem', fontWeight: '600' }}>
                                        Open <ArrowRight size={16} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Create Project Modal */}
                {isModalOpen && (
                    <div style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0, 0, 0, 0.6)',
                        backdropFilter: 'blur(4px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000
                    }}>
                        <form onSubmit={handleCreateProject} className="glass animate-fade-in" style={{
                            width: '100%',
                            maxWidth: '480px',
                            padding: '2rem',
                            borderRadius: 'var(--radius-lg)'
                        }}>
                            <h2 style={{ marginBottom: '0.5rem' }}>Create New Project</h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>Set up a new workspace for your team.</p>

                            <div style={{ marginBottom: '1.25rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>Project Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Website Redesign"
                                    value={newProject.name}
                                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                                    required
                                />
                            </div>

                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>Description (Optional)</label>
                                <textarea
                                    placeholder="What is this project about?"
                                    rows={3}
                                    value={newProject.description}
                                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: 'var(--text-muted)', padding: '0.75rem 1.5rem' }}>Cancel</button>
                                <button type="submit" className="primary" disabled={creating}>
                                    {creating ? <Loader2 className="animate-spin" size={20} /> : 'Create Project'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Dashboard;
