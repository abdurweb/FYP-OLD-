import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, Users, Calendar, Plus, CheckCircle, Crown, Zap, LogOut, Eye, Mic, Video } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { NotificationDropdown } from '../components/NotificationDropdown';
import { RECRUITER_PRICING, formatPrice, DEFAULT_CURRENCY } from '../lib/pricing';
import { jobsAPI } from '../lib/api';
import { useAuthStore } from '../stores/authStore';

const RecruiterDashboard = () => {
    const navigate = useNavigate();
    const { logout, user } = useAuthStore();
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState('PROFESSIONAL');
    const [postedJobs, setPostedJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [currentPlan, setCurrentPlan] = useState(() => {
        return localStorage.getItem('recruiterPlan') || null;
    });

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setLoading(true);
                const response = await jobsAPI.getRecruiterJobs();
                setPostedJobs(response.data?.jobs || []);
            } catch (error) {
                console.error('Error fetching jobs:', error);
                toast.error('Failed to load your jobs');
                setPostedJobs([]);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    useEffect(() => {
        if (currentPlan) {
            localStorage.setItem('recruiterPlan', currentPlan);
        }
    }, [currentPlan]);

    const handlePostJobClick = () => {
        navigate('/recruiter/post-job');
    };

    const handleSubscribe = (plan) => {
        setCurrentPlan(plan);
        setShowPaymentModal(false);
        toast.success(`🎉 Welcome to ${RECRUITER_PRICING[plan].name}! Your subscription is active.`);
    };

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="flex">
                <aside className="w-64 bg-white min-h-screen border-r border-gray-200 hidden md:block fixed">
                    <div className="p-6">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                                <Briefcase className="w-5 h-5 text-white" />
                            </div>
                            <span className="text-xl font-bold text-gray-900">Recruiter Portal</span>
                        </div>
                        {currentPlan && (
                            <div className="mb-6 px-3 py-2 bg-gradient-to-r from-purple-100 to-indigo-100 border border-purple-300 rounded-lg">
                                <div className="flex items-center gap-2">
                                    <Crown className="w-4 h-4 text-purple-700" />
                                    <p className="text-xs font-semibold text-purple-700">
                                        {RECRUITER_PRICING[currentPlan].name} Plan
                                    </p>
                                </div>
                            </div>
                        )}

                        <nav className="space-y-1">
                            <button className="flex items-center gap-3 w-full px-4 py-3 bg-indigo-50 text-indigo-700 rounded-lg font-medium">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                                </svg>
                                Dashboard
                            </button>
                            <button onClick={handlePostJobClick} className="flex items-center gap-3 w-full px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition">
                                <Plus className="w-5 h-5" />
                                Post a New Job
                            </button>
                            <button onClick={() => navigate('/recruiter/create-interview')} className="flex items-center gap-3 w-full px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition relative">
                                <div className="flex items-center gap-1">
                                    <Mic className="w-4 h-4" />
                                    <Video className="w-4 h-4" />
                                </div>
                                <span>AI Interviews</span>
                                <Badge variant="primary" className="ml-auto text-xs">New</Badge>
                            </button>
                            <button onClick={() => setShowPaymentModal(true)} className="flex items-center gap-3 w-full px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition">
                                <Crown className="w-5 h-5" />
                                Upgrade Plan
                            </button>
                        </nav>
                    </div>

                    <div className="absolute bottom-0 w-full p-6 border-t border-gray-200">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                <span className="font-semibold text-white">
                                    {user?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase() || 'R'}
                                </span>
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">{user?.fullName || 'Recruiter'}</p>
                                <p className="text-xs text-gray-500">{user?.role || 'recruiter'}</p>
                            </div>
                        </div>
                        <Button variant="outline" onClick={handleLogout} icon={<LogOut className="w-4 h-4" />} className="w-full text-sm">
                            Logout
                        </Button>
                    </div>
                </aside>

                <main className="flex-1 ml-64 p-8">
                    <header className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Welcome back, {user?.fullName?.split(' ')[0] || 'Recruiter'}! 👋
                            </h1>
                            <p className="text-gray-600 mt-1">Manage your job postings and review top talent.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <NotificationDropdown />
                            <Button onClick={() => navigate('/recruiter/create-interview')} variant="outline" icon={<Mic className="w-5 h-5" />}>
                                Create AI Interview
                            </Button>
                            <Button onClick={handlePostJobClick} icon={<Plus className="w-5 h-5" />}>
                                Post New Job
                            </Button>
                        </div>
                    </header>

                    <div className="grid md:grid-cols-3 gap-6 mb-8">
                        <Card hover>
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-2 bg-blue-50 rounded-lg">
                                    <Briefcase className="w-6 h-6 text-blue-600" />
                                </div>
                                {postedJobs.length > 0 && <Badge variant="success">Active</Badge>}
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900">{postedJobs.length}</h3>
                            <p className="text-gray-600 text-sm">Active Job Postings</p>
                        </Card>
                        <Card hover>
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-2 bg-purple-50 rounded-lg">
                                    <Users className="w-6 h-6 text-purple-600" />
                                </div>
                                <Badge variant="default">Coming Soon</Badge>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900">0</h3>
                            <p className="text-gray-600 text-sm">Total Applications</p>
                        </Card>
                        <Card hover onClick={() => navigate('/recruiter/create-interview')} className="cursor-pointer">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-2 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg">
                                    <div className="flex items-center gap-1">
                                        <Mic className="w-4 h-4 text-purple-600" />
                                        <Video className="w-4 h-4 text-indigo-600" />
                                    </div>
                                </div>
                                <Badge variant="primary">New</Badge>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900">AI Interview</h3>
                            <p className="text-gray-600 text-sm">Create Voice/Video Interview</p>
                        </Card>
                    </div>

                    <Card>
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-lg font-bold text-gray-900">Your Active Job Postings</h2>
                        </div>
                        {loading ? (
                            <div className="p-12 text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                                <p className="text-gray-600 mt-4">Loading your jobs...</p>
                            </div>
                        ) : postedJobs.length === 0 ? (
                            <div className="p-12 text-center">
                                <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">No jobs posted yet</h3>
                                <p className="text-gray-600 mb-6">Start attracting top talent by posting your first job!</p>
                                <Button onClick={handlePostJobClick} icon={<Plus className="w-5 h-5" />}>
                                    Post Your First Job
                                </Button>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-200">
                                {postedJobs.map((job) => {
                                    {/* FIX: NORMALIZING SKILLS DATA */}
                                    let skillsArray = [];
                                    try {
                                        if (Array.isArray(job.skills)) {
                                            skillsArray = job.skills;
                                        } else if (typeof job.skills === 'string') {
                                            // Handle both JSON strings and comma-separated strings
                                            if (job.skills.startsWith('[')) {
                                                skillsArray = JSON.parse(job.skills);
                                            } else {
                                                skillsArray = job.skills.split(',').map(s => s.trim()).filter(s => s !== '');
                                            }
                                        }
                                    } catch (e) {
                                        console.error("Skills parsing error", e);
                                        skillsArray = [];
                                    }

                                    return (
                                        <div key={job.id} className="p-6 hover:bg-gray-50 transition">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                                                        <Badge variant={job.status === 'active' ? 'success' : 'default'}>
                                                            {job.status}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-gray-700 mb-3">{job.company}</p>
                                                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                                                        <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" />{job.jobType}</span>
                                                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{new Date(job.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                    
                                                    {/* FIXED SKILLS DISPLAY BLOCK */}
                                                    {skillsArray.length > 0 && (
                                                        <div className="flex flex-wrap gap-2 mb-3">
                                                            {skillsArray.slice(0, 5).map((skill, idx) => (
                                                                <span key={idx} className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full">
                                                                    {skill}
                                                                </span>
                                                            ))}
                                                            {skillsArray.length > 5 && (
                                                                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                                                                    +{skillsArray.length - 5} more
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex flex-col items-end gap-3 ml-6">
                                                    <div className="text-center px-4 py-2 bg-primary-50 rounded-lg">
                                                        <span className="block text-2xl font-bold text-primary-600">{job.applicationCount || 0}</span>
                                                        <span className="text-xs text-gray-500 uppercase tracking-wide">Applications</span>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button onClick={() => navigate(`/recruiter/applications/${job.id}`)} variant="default" size="sm" icon={<Eye className="w-4 h-4" />}>
                                                            View
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </Card>
                </main>
            </div>
            
            {/* Modal code remains the same... */}
        </div>
    );
};

export default RecruiterDashboard;