import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { RegisterClaimModal } from '../components/RegisterClaimModal';
import { ClaimDetailsModal } from '../components/ClaimDetailsModal';
import { type Claim, ClaimStatus, Role } from 'types';
import { Plus, Search, Filter } from 'lucide-react';

export const ClaimsWorklist = () => {
  const { user } = useAuth();
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);
  
  const [filters, setFilters] = useState({
    status: '',
    claimant: '',
  });

  const { data: claims, isLoading, refetch } = useQuery<Claim[]>({
    queryKey: ['claims'],
    queryFn: async () => {
      const res = await api.get('/claims');
      return res.data;
    },
  });

  const getStatusColor = (status: ClaimStatus) => {
    switch (status) {
      case ClaimStatus.REGISTERED: return 'bg-blue-100 text-blue-800 border-blue-200';
      case ClaimStatus.VALIDATED: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case ClaimStatus.APPROVED: return 'bg-green-100 text-green-800 border-green-200';
      case ClaimStatus.PROCESSING: return 'bg-purple-100 text-purple-800 border-purple-200';
      case ClaimStatus.SETTLED: return 'bg-teal-100 text-teal-800 border-teal-200';
      case ClaimStatus.CLOSED: return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredClaims = claims?.filter(c => {
    let match = true;
    if (filters.status && c.status !== filters.status) match = false;
    if (filters.claimant && !c.claimantName.toLowerCase().includes(filters.claimant.toLowerCase())) match = false;
    return match;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center sm:flex-row flex-col gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Claims Worklist</h1>
          <p className="text-gray-500 text-sm mt-1">Manage and track insurance claims</p>
        </div>
        
        {user?.role === Role.VENDOR && (
          <button
            onClick={() => setIsRegisterOpen(true)}
            className="flex items-center px-4 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 shadow-sm shadow-blue-500/30 transition-all border border-transparent focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus className="w-5 h-5 mr-2" />
            Register Claim
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              className="pl-10 w-full border-gray-200 rounded-lg text-sm focus:ring-blue-500 py-2 border bg-gray-50 uppercase placeholder:normal-case"
              placeholder="Search claimant..."
              value={filters.claimant}
              onChange={e => setFilters({ ...filters, claimant: e.target.value })}
            />
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Filter className="h-4 w-4 text-gray-400" />
            </div>
            <select
              className="pl-10 w-full border-gray-200 rounded-lg text-sm focus:ring-blue-500 py-2 border bg-gray-50"
              value={filters.status}
              onChange={e => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">All Statuses</option>
              {Object.values(ClaimStatus).map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-gray-100 rounded-md"></div>
            <div className="h-10 bg-gray-50 rounded-md"></div>
            <div className="h-10 bg-gray-50 rounded-md"></div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold text-gray-900">Claim ID</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-900">Date</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-900">Vendor</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-900">Claimant</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-900">Amount</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-900">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {filteredClaims?.map((claim) => (
                  <tr 
                    key={claim.id} 
                    onClick={() => setSelectedClaimId(claim.id)} 
                    className="hover:bg-blue-50/50 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-blue-600">{claim.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">{new Date(claim.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900 font-medium">{(claim as any).vendor?.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">{claim.claimantName}</td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{claim.currency} {Number(claim.amount).toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusColor(claim.status)}`}>
                        {claim.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredClaims?.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      No claims found matching filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isRegisterOpen && (
        <RegisterClaimModal onClose={() => setIsRegisterOpen(false)} onCreated={() => { setIsRegisterOpen(false); refetch(); }} />
      )}
      
      {selectedClaimId && (
        <ClaimDetailsModal id={selectedClaimId} onClose={() => setSelectedClaimId(null)} onUpdated={refetch} />
      )}
    </div>
  );
};
