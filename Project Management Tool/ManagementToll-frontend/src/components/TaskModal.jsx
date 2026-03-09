import { useState, useEffect } from 'react';
import api from '../api';
import { X, Send, User, Clock, MessageSquare, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

const TaskModal = ({ task, onClose }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchComments();
    }, [task.id]);

    const fetchComments = async () => {
        try {
            const { data } = await api.get(`/comments/task/${task.id}`);
            setComments(data);
        } catch (err) {
            console.error('Error fetching comments', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;
        setSubmitting(true);
        try {
            const { data } = await api.post(`/comments/task/${task.id}`, { text: newComment });
            setComments([...comments, data]);
            setNewComment('');
        } catch (err) {
            console.error('Error adding comment', err);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem'
        }}>
            <div className="glass animate-fade-in" style={{
                width: '100%',
                maxWidth: '650px',
                maxHeight: '90vh',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
            }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--primary)', letterSpacing: '0.05em' }}>Task Detail</span>
                        </div>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>{task.title}</h2>
                    </div>
                    <button onClick={onClose} style={{ background: 'var(--glass)', color: 'white', padding: '0.5rem', borderRadius: '50%' }}>
                        <X size={20} />
                    </button>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
                    <div style={{ marginBottom: '2.5rem' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Clock size={18} color="var(--text-muted)" /> Description
                        </h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', lineHeight: '1.6' }}>
                            {task.description || 'No detailed description available for this task. Use the comments section below for communication.'}
                        </p>
                    </div>

                    <div>
                        <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <MessageSquare size={18} color="var(--text-muted)" /> Activity & Comments
                        </h3>

                        {loading ? (
                            <div style={{ textAlign: 'center', padding: '2rem' }}>
                                <Loader2 className="animate-spin" size={24} color="var(--primary)" />
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>
                                {comments.length === 0 ? (
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center', fontStyle: 'italic' }}>No comments yet. Be the first to start the conversation!</p>
                                ) : (
                                    comments.map((comment) => (
                                        <div key={comment.id} style={{ display: 'flex', gap: '1rem' }}>
                                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-sidebar)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                <User size={18} color="var(--text-muted)" />
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.25rem' }}>
                                                    <span style={{ fontWeight: '600', fontSize: '0.875rem' }}>{comment.user.name}</span>
                                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{format(new Date(comment.createdAt), 'MMM d, h:mm a')}</span>
                                                </div>
                                                <div className="glass" style={{ padding: '0.75rem 1rem', borderRadius: '0 1rem 1rem 1rem', fontSize: '0.9375rem', background: 'rgba(255,255,255,0.02)' }}>
                                                    {comment.text}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)', background: 'rgba(15, 23, 42, 0.5)' }}>
                    <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '1rem' }}>
                        <input
                            type="text"
                            placeholder="Write a comment..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            style={{ flex: 1 }}
                        />
                        <button type="submit" className="primary" disabled={submitting || !newComment.trim()}>
                            {submitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default TaskModal;
