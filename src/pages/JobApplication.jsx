import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Upload, FileText, CheckCircle, Building, MapPin, Briefcase, DollarSign, Sparkles, Zap, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Progress } from '../components/ui/Progress';
import { jobsAPI, cvAPI, applicationsAPI } from '../lib/api';
import { useAuthStore } from '../stores/authStore';

const JobApplication = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const { user, isPremium, analysesLeft, decrementAnalyses } = useAuthStore();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [matching, setMatching] = useState(false);
    const [cvFile, setCvFile] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const [matchData, setMatchData] = useState(null);
    const [cvUrl, setCvUrl] = useState(null);

    // --- HELPER FUNCTION TO PREVENT SKILLS PARSING CRASHES ---
    const normalizeSkills = (skillsData) => {
        if (!skillsData) return [];
        if (Array.isArray(skillsData)) return skillsData;
        
        if (typeof skillsData === 'string') {
            try {
                if (skillsData.startsWith('[')) {
                    return JSON.parse(skillsData);
                }
                return skillsData.split(',').map(s => s.trim()).filter(s => s !== '');
            } catch (e) {
                console.error("Error parsing skills in JobApplication:", e);
                return [];
            }
        }
        return [];
    };

    useEffect(() => {
        fetchJobDetails();
    }, [jobId]);

    const fetchJobDetails = async () => {
        try {
            setLoading(true);
            const response = await jobsAPI.getById(jobId);
            setJob(response.data);
        } catch (error) {
            console.error('Error fetching job:', error);
            toast.error('Failed to load job details');
            navigate('/browse-jobs');
        } finally {
            setLoading(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragActive(false);
        if (e.dataTransfer.files?.[0]) {
            handleFileSelection(e.dataTransfer.files[0]);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files?.[0]) {
            handleFileSelection(e.target.files[0]);
        }
    };

    const handleFileSelection = (file) => {
        const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        const validExtensions = ['.pdf', '.doc', '.docx'];
        const fileName = file.name.toLowerCase();
        
        const isValidType = validTypes.includes(file.type) || 
                          validExtensions.some(ext => fileName.endsWith(ext));

        if (isValidType) {
            setCvFile(file);
            setMatchData(null); 
            setCvUrl(null);
        } else {
            toast.error('Please upload a PDF, DOC, or DOCX file');
        }
    };

    const handleCheckMatch = async () => {
        if (!cvFile) {
            toast.error('Please upload your CV first');
            return;
        }

        try {
            setMatching(true);
            const formData = new FormData();
            formData.append('cv', cvFile);

            const response = await cvAPI.match(jobId, formData);
            
            setMatchData(response.data.matchResult);
            setCvUrl(response.data.cvUrl);
            
            if (!isPremium) {
                decrementAnalyses();
            }
            
            toast.success('AI Matching complete!');
        } catch (error) {
            console.error('Error matching CV:', error);
            toast.error(error.message || 'Failed to analyze CV. Please try again.');
        } finally {
            setMatching(false);
        }
    };

    const handleSubmitApplication = async () => {
        if (!cvUrl || !matchData) {
            toast.error('Please check your match score first');
            return;
        }

        try {
            setSubmitting(true);

            await applicationsAPI.submit({
                jobId,
                cvUrl,
                matchScore: matchData.matchScore,
                matchedSkills: matchData.matchedSkills,
                missingSkills: matchData.missingSkills,
                aiFeedback: matchData.feedback
            });

            toast.success('Application submitted successfully!');
            setTimeout(() => {
                navigate('/my-applications');
            }, 1500);

        } catch (error) {
            console.error('Error submitting application:', error);
            toast.error(error.message || 'Failed to submit application. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!job) return null;

    // Normalize skills before rendering
    const jobSkills = normalizeSkills(job.skills);

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="container mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
                    <Button variant="ghost" onClick={() => navigate('/browse-jobs')} size="sm">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Jobs
                    </Button>
                    <div className="flex items-center gap-2">
                        {isPremium ? (
                            <Badge variant="warning" className="bg-amber-100 text-amber-700 border-amber-200">
                                <Sparkles className="w-3 h-3 mr-1" /> Premium
                            </Badge>
                        ) : (
                            <Badge variant="info">
                                <Zap className="w-3 h-3 mr-1" /> {analysesLeft} Matches Left
                            </Badge>
                        )}
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 sm:px-6 py-8 max-w-5xl">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Column: Job Details */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card className="p-6 sticky top-24">
                            <div className="mb-6">
                                <div className="w-16 h-16 bg-primary-100 rounded-xl flex items-center justify-center text-2xl font-bold text-primary-600 mb-4">
                                    {job.company?.charAt(0)}
                                </div>
                                <h1 className="text-2xl font-bold text-gray-900 mb-1">{job.title}</h1>
                                <p className="text-gray-600 font-medium">{job.company}</p>
                            </div>

                            <div className="space-y-4 text-sm text-gray-600">
                                <div className="flex items-center gap-3">
                                    <MapPin className="w-4 h-4 text-gray-400" />
                                    <span>{job.location}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Briefcase className="w-4 h-4 text-gray-400" />
                                    <span>{job.jobType}</span>
                                </div>
                            </div>

                            <div className="mt-8 pt-8 border-t border-gray-100">
                                <h3 className="font-semibold text-gray-900 mb-3">Requirements</h3>
                                <div className="flex flex-wrap gap-2">
                                    {/* FIXED SKILLS RENDERING */}
                                    {jobSkills.map((skill, i) => (
                                        <Badge key={i} variant="default">{skill}</Badge>
                                    ))}
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Right Column: Application Flow */}
                    <div className="lg:col-span-2 space-y-6">
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                            <Card className="p-8">
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">Apply for this Position</h2>
                                <p className="text-gray-600 mb-8">Follow the steps below to check your match and submit your application.</p>

                                {/* Step 1: Upload CV */}
                                <div className="mb-10">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold">1</div>
                                        <h3 className="text-lg font-semibold text-gray-900">Upload Your CV</h3>
                                    </div>
                                    
                                    <div
                                        onDrop={handleDrop}
                                        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                                        onDragLeave={() => setDragActive(false)}
                                        className={`border-2 border-dashed rounded-xl p-8 text-center transition cursor-pointer ${
                                            dragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400'
                                        } ${cvFile ? 'bg-green-50 border-green-200' : ''}`}
                                        onClick={() => document.getElementById('cv-upload').click()}
                                    >
                                        <input type="file" id="cv-upload" accept=".pdf,.doc,.docx" onChange={handleFileChange} className="hidden" />
                                        {cvFile ? (
                                            <div className="flex flex-col items-center">
                                                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                                                    <CheckCircle className="w-6 h-6 text-green-600" />
                                                </div>
                                                <p className="text-lg font-medium text-gray-900">{cvFile.name}</p>
                                                <p className="text-sm text-gray-500">Click to change</p>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center">
                                                <Upload className="w-6 h-6 text-gray-400 mb-3" />
                                                <p className="text-lg font-medium text-gray-700">Drag & drop your CV here</p>
                                                <p className="text-sm text-gray-500">PDF, DOC, DOCX up to 5MB</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Step 2: Check Match */}
                                <div className="mb-10">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold">2</div>
                                        <h3 className="text-lg font-semibold text-gray-900">Check Your AI Match Score</h3>
                                    </div>
                                    
                                    <AnimatePresence mode="wait">
                                        {matchData ? (
                                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                                                <div className="bg-gradient-to-br from-primary-50 to-purple-50 rounded-2xl p-6 border border-primary-100">
                                                    <div className="flex items-center justify-between mb-6">
                                                        <div>
                                                            <p className="text-sm font-medium text-primary-600 uppercase mb-1">AI Match Score</p>
                                                            <h4 className="text-4xl font-black text-gray-900">{matchData.matchScore}%</h4>
                                                        </div>
                                                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center border-4 border-primary-600 font-bold text-primary-600">
                                                            {matchData.matchScore}
                                                        </div>
                                                    </div>
                                                    <div className="space-y-4">
                                                        <p className="text-sm text-gray-700"><strong>Feedback:</strong> {matchData.feedback}</p>
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div className="bg-green-50 p-3 rounded-lg border border-green-100">
                                                                <p className="text-xs font-bold text-green-700 uppercase mb-2">Matched</p>
                                                                <div className="flex flex-wrap gap-1">
                                                                    {matchData.matchedSkills?.map((s, i) => <span key={i} className="px-2 py-0.5 bg-white rounded text-[10px] text-green-700 border border-green-200">{s}</span>)}
                                                                </div>
                                                            </div>
                                                            <div className="bg-red-50 p-3 rounded-lg border border-red-100">
                                                                <p className="text-xs font-bold text-red-700 uppercase mb-2">Missing</p>
                                                                <div className="flex flex-wrap gap-1">
                                                                    {matchData.missingSkills?.map((s, i) => <span key={i} className="px-2 py-0.5 bg-white rounded text-[10px] text-red-700 border border-red-200">{s}</span>)}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <Button variant="outline" size="sm" onClick={() => setMatchData(null)}>Use Different CV</Button>
                                            </motion.div>
                                        ) : (
                                            <div className="bg-gray-50 rounded-xl p-8 text-center border border-gray-100">
                                                <Sparkles className="w-10 h-10 text-primary-400 mx-auto mb-4" />
                                                <p className="text-sm text-gray-500 mb-6">Our AI will analyze your CV against the requirements.</p>
                                                <Button 
                                                    onClick={handleCheckMatch} 
                                                    disabled={!cvFile || matching || (!isPremium && analysesLeft <= 0)} 
                                                    loading={matching}
                                                >
                                                    {matching ? 'Analyzing...' : 'Check Match Score'}
                                                </Button>
                                            </div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                {/* Step 3: Apply */}
                                <div>
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold">3</div>
                                        <h3 className="text-lg font-semibold text-gray-900">Finalize & Apply</h3>
                                    </div>
                                    <div className={`p-6 rounded-xl border-2 ${matchData ? 'border-primary-200 bg-white' : 'border-gray-100 bg-gray-50 opacity-60'}`}>
                                        <Button 
                                            onClick={handleSubmitApplication} 
                                            disabled={!matchData || submitting} 
                                            loading={submitting}
                                            className="w-full py-6 text-lg"
                                        >
                                            Submit Application
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobApplication;