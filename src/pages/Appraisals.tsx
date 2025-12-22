import React, { useState, useEffect, useCallback } from 'react';
import { Award, TrendingUp, Users, Target, Filter } from 'lucide-react';
import { TenantFilter } from '../components/TenantFilter';

interface PerformanceReview {
  id: string;
  employeeId: string;
  reviewPeriod: string;
  reviewType: string;
  reviewDate: string;
  reviewerId: string;
  overallRating: number;
  technicalSkillsRating: number;
  communicationRating: number;
  leadershipRating: number;
  teamworkRating: number;
  selfAssessmentRating: number;
  strengths: string;
  areasForImprovement: string;
  goalsAchieved: string;
  goalsNextPeriod: string;
  promotionRecommended: boolean;
  status: string;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  workEmail: string;
  jobTitle: string;
}

interface Goal {
  id: string;
  employeeId: string;
  goalTitle: string;
  goalDescription: string;
  goalCategory: string;
  targetDate: string;
  weightPercentage: number;
  status: string;
  achievementPercentage: number;
}

export function Appraisals() {
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [selectedTenant, setSelectedTenant] = useState(sessionStorage.getItem('tenantRealm') || '5006b15c-4549-4858-b694-398064967fbc');
  const [loading, setLoading] = useState(true);
  const [selectedReview, setSelectedReview] = useState<PerformanceReview | null>(null);
  
  const token = sessionStorage.getItem('access_token');

  const fetchData = useCallback(async (tenantId: string) => {
    setLoading(true);
    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        'X-Tenant-ID': tenantId === 'all' ? '5006b15c-4549-4858-b694-398064967fbc' : tenantId,
      };

      const [reviewsRes, employeesRes, goalsRes] = await Promise.all([
        fetch('http://localhost:8095/api/v1/hr/performance-reviews', { headers }),
        fetch('http://localhost:8095/api/v1/employees?size=1000', { headers }),
        fetch('http://localhost:8095/api/v1/hr/goals', { headers })
      ]);

      if (reviewsRes.ok) {
        const reviewsData = await reviewsRes.json();
        setReviews(reviewsData);
      }

      if (employeesRes.ok) {
        const employeesData = await employeesRes.json();
        setEmployees(employeesData.content || employeesData);
      }

      if (goalsRes.ok) {
        const goalsData = await goalsRes.json();
        setGoals(goalsData);
      }
    } catch (error) {
      console.error('Error fetching appraisal data:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData(selectedTenant);
  }, [selectedTenant, fetchData]);

  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown';
  };

  const getEmployeeTitle = (employeeId: string) => {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee?.jobTitle || 'N/A';
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return 'text-green-400';
    if (rating >= 3.5) return 'text-blue-400';
    if (rating >= 2.5) return 'text-yellow-400';
    return 'text-red-400';
  };

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length).toFixed(2)
    : '0.00';

  const promotionEligible = reviews.filter(r => r.promotionRecommended).length;
  const completedReviews = reviews.filter(r => r.status === 'COMPLETED').length;

  const ratingDistribution = {
    '5.0': reviews.filter(r => r.overallRating >= 4.5).length,
    '4.0-4.5': reviews.filter(r => r.overallRating >= 4.0 && r.overallRating < 4.5).length,
    '3.0-4.0': reviews.filter(r => r.overallRating >= 3.0 && r.overallRating < 4.0).length,
    '<3.0': reviews.filter(r => r.overallRating < 3.0).length,
  };

  return (
    <div className="p-6 bg-[#1a1a1a] min-h-full text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Performance Appraisals & Reviews</h1>
        <TenantFilter selectedTenant={selectedTenant} onTenantChange={setSelectedTenant} />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Reviews</p>
              <p className="text-4xl font-bold text-purple-400">{reviews.length}</p>
            </div>
            <Award className="w-12 h-12 text-purple-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Average Rating</p>
              <p className="text-4xl font-bold text-blue-400">{avgRating}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-blue-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Promotion Ready</p>
              <p className="text-4xl font-bold text-green-400">{promotionEligible}</p>
            </div>
            <Users className="w-12 h-12 text-green-600" />
          </div>
        </div>

        <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Completed</p>
              <p className="text-4xl font-bold text-yellow-400">{completedReviews}</p>
            </div>
            <Target className="w-12 h-12 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Rating Distribution */}
      <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">Rating Distribution</h2>
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-green-400">{ratingDistribution['5.0']}</p>
            <p className="text-sm text-gray-400">Exceptional (4.5-5.0)</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-400">{ratingDistribution['4.0-4.5']}</p>
            <p className="text-sm text-gray-400">Exceeds (4.0-4.5)</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-yellow-400">{ratingDistribution['3.0-4.0']}</p>
            <p className="text-sm text-gray-400">Meets (3.0-4.0)</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-red-400">{ratingDistribution['<3.0']}</p>
            <p className="text-sm text-gray-400">Needs Improvement</p>
          </div>
        </div>
      </div>

      {/* Reviews Table */}
      <div className="bg-[#2a2a2a] p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Performance Reviews</h2>
        {loading ? (
          <p className="text-gray-400">Loading...</p>
        ) : reviews.length === 0 ? (
          <p className="text-gray-400">No performance reviews found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1f1f1f]">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Employee</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Title</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Period</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Review Date</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Overall Rating</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Promotion</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Status</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <tr key={review.id} className="border-b border-[#3a3a3a] hover:bg-[#252525]">
                    <td className="px-4 py-3 text-sm">{getEmployeeName(review.employeeId)}</td>
                    <td className="px-4 py-3 text-sm text-gray-400">{getEmployeeTitle(review.employeeId)}</td>
                    <td className="px-4 py-3 text-sm">{review.reviewPeriod}</td>
                    <td className="px-4 py-3 text-sm">{new Date(review.reviewDate).toLocaleDateString()}</td>
                    <td className={`px-4 py-3 text-center text-lg font-bold ${getRatingColor(review.overallRating)}`}>
                      {review.overallRating.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {review.promotionRecommended ? (
                        <span className="bg-green-600 text-white px-2 py-1 rounded text-xs">Yes</span>
                      ) : (
                        <span className="bg-gray-600 text-white px-2 py-1 rounded text-xs">No</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded text-xs ${
                        review.status === 'COMPLETED' ? 'bg-blue-600' : 'bg-gray-600'
                      }`}>
                        {review.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => setSelectedReview(review)}
                        className="text-purple-400 hover:text-purple-300 text-sm underline"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Details Modal */}
      {selectedReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setSelectedReview(null)}>
          <div className="bg-[#2a2a2a] rounded-lg p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-4">Performance Review Details</h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-400">Employee</p>
                  <p className="font-semibold">{getEmployeeName(selectedReview.employeeId)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Review Period</p>
                  <p className="font-semibold">{selectedReview.reviewPeriod}</p>
                </div>
              </div>

              <div className="bg-[#1f1f1f] p-4 rounded">
                <h3 className="font-semibold mb-3">Rating Breakdown</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Overall:</span>
                    <span className={`font-bold ${getRatingColor(selectedReview.overallRating)}`}>
                      {selectedReview.overallRating.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Technical Skills:</span>
                    <span className="font-bold">{selectedReview.technicalSkillsRating.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Communication:</span>
                    <span className="font-bold">{selectedReview.communicationRating.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Leadership:</span>
                    <span className="font-bold">{selectedReview.leadershipRating.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Teamwork:</span>
                    <span className="font-bold">{selectedReview.teamworkRating.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Self Assessment:</span>
                    <span className="font-bold">{selectedReview.selfAssessmentRating.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-400 mb-1">Strengths</p>
                <p className="bg-[#1f1f1f] p-3 rounded">{selectedReview.strengths}</p>
              </div>

              <div>
                <p className="text-sm text-gray-400 mb-1">Areas for Improvement</p>
                <p className="bg-[#1f1f1f] p-3 rounded">{selectedReview.areasForImprovement}</p>
              </div>

              <div>
                <p className="text-sm text-gray-400 mb-1">Goals Achieved</p>
                <p className="bg-[#1f1f1f] p-3 rounded">{selectedReview.goalsAchieved}</p>
              </div>

              <div>
                <p className="text-sm text-gray-400 mb-1">Goals for Next Period</p>
                <p className="bg-[#1f1f1f] p-3 rounded">{selectedReview.goalsNextPeriod}</p>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-[#3a3a3a]">
                <div>
                  {selectedReview.promotionRecommended && (
                    <span className="bg-green-600 px-3 py-1 rounded">Recommended for Promotion</span>
                  )}
                </div>
                <button
                  onClick={() => setSelectedReview(null)}
                  className="bg-purple-600 hover:bg-purple-700 px-6 py-2 rounded"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

