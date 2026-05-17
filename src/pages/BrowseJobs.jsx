import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, Briefcase, DollarSign, Users, ArrowLeft, Filter, Building2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { JobCardSkeleton } from '../components/ui/Skeleton';
import { jobsAPI } from '../lib/api';

const BrowseJobs = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState('all');
    const [selectedLocation, setSelectedLocation] = useState('all');
    const [loading, setLoading] = useState(true);
    const [jobs, setJobs] = useState([]);

    // --- HELPER FUNCTION TO PREVENT CRASHES ---
    const normalizeSkills = (skillsData) => {
        if (!skillsData) return [];
        if (Array.isArray(skillsData)) return skillsData;
        
        if (typeof skillsData === 'string') {
            try {
                // Try parsing if it's a JSON string like '["React", "Node"]'
                if (skillsData.startsWith('[')) {
                    return JSON.parse(skillsData);
                }
                // Otherwise split by comma for strings like "React, Node"
                return skillsData.split(',').map(s => s.trim()).filter(s => s !== '');
            } catch (e) {
                console.error("Error parsing skills:", e);
                return [];
            }
        }
        return [];
    };

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setLoading(true);
                const response = await jobsAPI.getAll();
                const jobsData = response.data?.jobs || [];
                setJobs(jobsData);
            } catch (error) {
                console.error('Error fetching jobs:', error);
                toast.error('Failed to load jobs. Please try again.');
                setJobs([]);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    const filteredJobs = jobs.filter(job => {
        const jobSkills = normalizeSkills(job.skills);

        const matchesSearch = 
            job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
            jobSkills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()));
        
        const matchesType = selectedType === 'all' || job.jobType?.toLowerCase() === selectedType.toLowerCase();
        
        const matchesLocation = selectedLocation === 'all' || 
            job.location.toLowerCase().includes(selectedLocation.toLowerCase()) ||
            (selectedLocation === 'remote' && job.isRemote);
        
        return matchesSearch && matchesType && matchesLocation;
    });

    const handleApply = (jobId) => {
        navigate(`/apply/${jobId}`);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
                <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-primary-600">AI Recruitment</h1>
                    <Button 
                        variant="ghost" 
                        onClick={() => navigate('/dashboard')}
                        icon={<ArrowLeft className="w-4 h-4" />}
                    >
                        Back to Dashboard
                    </Button>
                </div>
            </header>

            <div className="container mx-auto px-6 py-8 max-w-7xl">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <h1 className="text-4xl font-bold text-gray-900">Browse Jobs</h1>
                    <p className="text-gray-600 mt-2">Explore {jobs.length} available positions</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card className="mb-6">
                        <div className="grid md:grid-cols-12 gap-4">
                            <div className="md:col-span-5">
                                <Input
                                    type="text"
                                    placeholder="Search jobs, companies, or skills..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    icon={<Search className="w-5 h-5" />}
                                />
                            </div>
                            <div className="md:col-span-3">
                                <Select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
                                    <option value="all">All Types</option>
                                    <option value="full-time">Full-time</option>
                                    <option value="part-time">Part-time</option>
                                    <option value="contract">Contract</option>
                                    <option value="internship">Internship</option>
                                    <option value="remote">Remote</option>
                                </Select>
                            </div>
                            <div className="md:col-span-3">
                                <Select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)}>
                                    <option value="all">All Locations</option>
                                    <option value="remote">Remote Only</option>
                                    <option value="lahore">Lahore</option>
                                    <option value="karachi">Karachi</option>
                                    <option value="islamabad">Islamabad</option>
                                </Select>
                            </div>
                            <div className="md:col-span-1">
                                <Button className="w-full" icon={<Filter className="w-4 h-4" />}>
                                    <span className="sr-only">Filter</span>
                                </Button>
                            </div>
                        </div>
                    </Card>
                </motion.div>

                <div className="space-y-4">
                    {loading ? (
                        <>
                            <JobCardSkeleton />
                            <JobCardSkeleton />
                        </>
                    ) : filteredJobs.length === 0 ? (
                        <Card className="text-center py-16">
                            <h3 className="text-xl font-semibold mb-2">No jobs found</h3>
                            <Button onClick={() => { setSearchQuery(''); setSelectedType('all'); setSelectedLocation('all'); }}>
                                Clear Filters
                            </Button>
                        </Card>
                    ) : (
                        filteredJobs.map((job, index) => {
                            // SAFE SKILLS PARSING
                            const jobSkills = normalizeSkills(job.skills);

                            const timeAgo = job.createdAt 
                                ? Math.floor((new Date() - new Date(job.createdAt)) / (1000 * 60 * 60 * 24)) 
                                : 0;
                            const postedText = timeAgo === 0 ? 'Today' : `${timeAgo} days ago`;
                            const companyLogo = job.company?.charAt(0).toUpperCase() || '💼';

                            return (
                                <motion.div
                                    key={job.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <Card hover className="p-6">
                                        <div className="flex gap-4">
                                            <div className="flex-shrink-0">
                                                <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-purple-100 rounded-xl flex items-center justify-center text-2xl font-bold text-primary-700">
                                                    {companyLogo}
                                                </div>
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div className="flex-1">
                                                        <h3 className="text-xl font-bold text-gray-900 mb-1">{job.title}</h3>
                                                        <p className="text-gray-600 flex items-center gap-2">
                                                            <Building2 className="w-4 h-4" /> {job.company}
                                                        </p>
                                                    </div>
                                                    <Button onClick={() => handleApply(job.id)} icon={<ArrowRight className="w-4 h-4" />}>
                                                        Apply
                                                    </Button>
                                                </div>

                                                <p className="text-gray-700 mb-4 line-clamp-2">{job.description}</p>

                                                {/* SAFE RENDERING OF SKILLS */}
                                                {jobSkills.length > 0 && (
                                                    <div className="flex flex-wrap gap-2 mb-4">
                                                        {jobSkills.slice(0, 6).map((skill, idx) => (
                                                            <Badge key={idx} variant="default">{skill}</Badge>
                                                        ))}
                                                        {jobSkills.length > 6 && (
                                                            <Badge variant="default">+{jobSkills.length - 6} more</Badge>
                                                        )}
                                                    </div>
                                                )}

                                                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                                                    <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> {job.jobType}</span>
                                                    <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {job.location}</span>
                                                    <span className="text-gray-400 ml-auto">Posted {postedText}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                </motion.div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default BrowseJobs;