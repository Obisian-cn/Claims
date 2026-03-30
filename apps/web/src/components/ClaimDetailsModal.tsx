import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, CheckCircle, ShieldCheck, Check, FileText } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { ClaimStatus, Role, type Claim } from 'types';

const steps = [
  ClaimStatus.REGISTERED,
  ClaimStatus.VALIDATED,
  ClaimStatus.APPROVED,
  ClaimStatus.PROCESSING,
  ClaimStatus.SETTLED,
  ClaimStatus.CLOSED,
];

export const ClaimDetailsModal = ({ id, onClose, onUpdated }: { id: string, onClose: () => void, onUpdated: () => void }) => {
  const { user } = useAuth();
  const [valDocs, setValDocs] = useState(false);
  const [valPolicy, setValPolicy] = useState(false);
  const [valComp, setValComp] = useState(false);
  
  const { data: claim, isLoading, refetch } = useQuery<Claim & { documents: any[], vendor: any }>({
    queryKey: ['claim', id],
    queryFn: async () => {
      const res = await api.get(`/claims/${id}`);
      return res.data;
    },
  });

  if (isLoading) return null;
  if (!claim) return null;

  const handleAction = async (endpoint: string, body?: any) => {
    try {
      await api.post(`/claims/${id}${endpoint}`, body);
      refetch();
      onUpdated();
    } catch (e: any) {
      alert(e.response?.data?.error || 'Action failed');
    }
  };

  const isValidator = user?.role === Role.VALIDATOR || user?.role === Role.MANAGER; // Giving manager access to see demo
  const isManager = user?.role === Role.MANAGER;

  const currentStepIndex = steps.indexOf(claim.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-y-auto flex flex-col">
        {/* HEADER */}
        <div className="bg-[#1e3a8a] text-white px-8 py-6 flex justify-between items-start shrink-0">
          <div>
             <div className="flex items-center gap-4">
               <h2 className="text-[28px] font-bold tracking-tight">{claim.id}</h2>
               <span className="px-3 py-1 bg-white/20 border border-white/30 rounded-full text-xs font-bold tracking-widest uppercase">
                 {claim.status}
               </span>
             </div>
             <p className="text-blue-200 text-sm mt-1.5 font-medium">
               Created on {new Date(claim.createdAt).toLocaleDateString('en-GB')} • {claim.claimType} Claim
             </p>
          </div>
          <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors shrink-0 border border-white/20">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="p-8 flex-1 space-y-6 bg-white overflow-y-auto">
          {/* LIFECYCLE STATUS */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
             <h3 className="text-[11px] font-bold text-gray-400 tracking-widest mb-6">LIFECYCLE STATUS</h3>
             <div className="relative max-w-3xl mx-auto px-4">
                <div className="absolute top-[18px] left-[10%] right-[10%] h-[2px] bg-gray-100 z-0"></div>
                <div 
                  className="absolute top-[18px] left-[10%] h-[2px] bg-blue-600 z-0 transition-all duration-500 ease-in-out" 
                  style={{ width: `${(currentStepIndex / (steps.length - 1)) * 80}%` }}
                ></div>
                
                <div className="relative z-10 flex justify-between text-center">
                  {steps.map((step, idx) => {
                    const isCompleted = idx < currentStepIndex;
                    const isCurrent = idx === currentStepIndex;
                    return (
                      <div key={step} className="flex flex-col items-center">
                        <div className={`w-9 h-9 flex items-center justify-center rounded-full border-2 bg-white ${
                           isCompleted ? 'border-blue-600 bg-blue-600 text-white' : 
                           isCurrent ? 'border-blue-600 text-blue-600' : 
                           'border-gray-300 text-gray-400'
                        } font-semibold text-sm shadow-sm transition-colors`}>
                           {isCompleted ? <Check className="w-5 h-5 text-white" /> : (idx + 1)}
                        </div>
                        <span className={`mt-3 text-[10px] font-bold tracking-widest uppercase ${
                           isCompleted ? 'text-gray-900' : isCurrent ? 'text-blue-600' : 'text-gray-400'
                        }`}>
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
             </div>
          </div>

          {/* TWO COLUMNS: CLAIM ATTRIBUTES & FINANCIAL SETTLEMENT */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {/* CLAIM ATTRIBUTES */}
             <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <h3 className="text-[11px] font-bold text-gray-400 tracking-widest mb-6 border-b border-gray-100 pb-3">CLAIM ATTRIBUTES</h3>
                <div className="grid grid-cols-2 gap-y-6">
                   <div>
                      <p className="text-[13px] text-gray-500 mb-1">Claim Type</p>
                      <p className="text-base font-semibold text-gray-900">{claim.claimType}</p>
                   </div>
                   <div>
                      <p className="text-[13px] text-gray-500 mb-1">Reason Code</p>
                      <p className="text-base font-semibold text-gray-900">{claim.claimReason}</p>
                   </div>
                   <div>
                      <p className="text-[13px] text-gray-500 mb-1">Vendor / Partner</p>
                      <p className="text-base font-semibold text-gray-900">{claim.vendor?.name}</p>
                   </div>
                   <div>
                      <p className="text-[13px] text-gray-500 mb-1">Claimant</p>
                      <p className="text-base font-semibold text-gray-900">{claim.claimantName}</p>
                   </div>
                </div>
                {/* Embedded Documents */}
                {claim.documents && claim.documents.length > 0 && (
                   <div className="mt-6 pt-4 border-t border-gray-100">
                      <p className="text-[13px] text-gray-500 mb-2">Attached PDFs</p>
                      <div className="flex flex-wrap gap-2">
                        {claim.documents.map((doc: any, i) => (
                           <a key={doc.id} href={`http://localhost:4000/${doc.fileUrl}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 bg-blue-50 text-blue-700 rounded-md border border-blue-100 hover:bg-blue-100 transition-colors truncate max-w-full">
                             <FileText className="w-3.5 h-3.5" />
                             {doc.documentCategory || `File ${i + 1}`}
                           </a>
                        ))}
                      </div>
                   </div>
                )}
             </div>

             {/* FINANCIAL SETTLEMENT */}
             <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <h3 className="text-[11px] font-bold text-gray-400 tracking-widest mb-6 border-b border-gray-100 pb-3">FINANCIAL SETTLEMENT</h3>
                <div>
                   <p className="text-[13px] text-gray-500 mb-2 font-medium">Approved Settlement Amount</p>
                   <p className="text-4xl font-black text-gray-800 tracking-tight mt-1">
                      {claim.currency} {Number(claim.approvedAmount || claim.amount).toFixed(2)}
                   </p>
                </div>
             </div>
          </div>

          {/* VALIDATION REQUIRED */}
          {(claim.status === ClaimStatus.REGISTERED || claim.status === ClaimStatus.VALIDATED) && (
            <div className={`bg-${claim.status === ClaimStatus.REGISTERED ? 'blue-50/50' : 'gray-50/50'} p-6 rounded-2xl border ${claim.status === ClaimStatus.REGISTERED ? 'border-blue-100' : 'border-gray-200'} shadow-sm`}>
               <h3 className={`text-sm font-bold flex items-center mb-3 ${claim.status === ClaimStatus.REGISTERED ? 'text-blue-600' : 'text-gray-700'}`}>
                  <ShieldCheck className="w-4 h-4 mr-2" /> {claim.status === ClaimStatus.REGISTERED ? 'VALIDATION REQUIRED' : 'VALIDATION COMPLETED'}
               </h3>
               {claim.status === ClaimStatus.REGISTERED && (
                 <p className="text-sm text-gray-500 mb-5 font-medium">Please verify the following mandatory requirements before this claim can be approved.</p>
               )}
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className={`cursor-pointer bg-white p-4 rounded-xl border ${valDocs ? 'border-blue-500 ring-1 ring-blue-500' : 'border-gray-200'} flex items-start gap-4 transition-all shadow-sm`}>
                     <input disabled={claim.status !== ClaimStatus.REGISTERED} type="checkbox" className="w-[18px] h-[18px] mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-gray-50" checked={valDocs || claim.status !== ClaimStatus.REGISTERED} onChange={e => setValDocs(e.target.checked)} />
                     <div>
                       <p className="text-[13px] font-bold text-gray-900 leading-tight">Supporting Docs</p>
                       <p className="text-xs text-gray-500 mt-1.5 leading-snug">Invoices & evidence legible.</p>
                     </div>
                  </label>

                  <label className={`cursor-pointer bg-white p-4 rounded-xl border ${valPolicy ? 'border-blue-500 ring-1 ring-blue-500' : 'border-gray-200'} flex items-start gap-4 transition-all shadow-sm`}>
                     <input disabled={claim.status !== ClaimStatus.REGISTERED} type="checkbox" className="w-[18px] h-[18px] mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-gray-50" checked={valPolicy || claim.status !== ClaimStatus.REGISTERED} onChange={e => setValPolicy(e.target.checked)} />
                     <div>
                       <p className="text-[13px] font-bold text-gray-900 leading-tight">Policy Coverage</p>
                       <p className="text-xs text-gray-500 mt-1.5 leading-snug">Falls within agreement.</p>
                     </div>
                  </label>

                  <label className={`cursor-pointer bg-white p-4 rounded-xl border ${valComp ? 'border-blue-500 ring-1 ring-blue-500' : 'border-gray-200'} flex items-start gap-4 transition-all shadow-sm`}>
                     <input disabled={claim.status !== ClaimStatus.REGISTERED} type="checkbox" className="w-[18px] h-[18px] mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-gray-50" checked={valComp || claim.status !== ClaimStatus.REGISTERED} onChange={e => setValComp(e.target.checked)} />
                     <div>
                       <p className="text-[13px] font-bold text-gray-900 leading-tight">Compliance</p>
                       <p className="text-xs text-gray-500 mt-1.5 leading-snug">Passes AML/KYC checks.</p>
                     </div>
                  </label>
               </div>
            </div>
          )}

          {/* SYSTEM AUDIT TRAIL */}
          <div className="bg-gray-50/70 p-6 rounded-2xl border border-gray-200/80 shadow-sm mt-4">
             <h3 className="text-[11px] font-bold text-gray-400 tracking-widest mb-5 border-b border-gray-200/60 pb-3">SYSTEM AUDIT TRAIL</h3>
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <p className="text-[13px] text-gray-500 mb-1.5 align-middle">Originating Source System</p>
                  <span className="bg-gray-200/80 text-gray-600 text-[12px] px-2.5 py-1 rounded inline-flex font-mono border border-gray-300/50">Internal UI</span>
                </div>
                <div>
                  <p className="text-[13px] text-gray-500 mb-1">Created By</p>
                  <p className="text-[13px] font-bold text-gray-700">USR_EXT_PORTAL</p>
                </div>
                <div>
                  <p className="text-[13px] text-gray-500 mb-1">Creation Timestamp (Local)</p>
                  <p className="text-[13px] font-bold text-gray-700 uppercase">
                    {new Date(claim.createdAt).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                  </p>
                </div>
             </div>
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="px-8 py-5 bg-white border-t border-gray-200 rounded-b-2xl flex justify-between items-center shrink-0">
          <p className="text-sm text-gray-500 italic font-medium">
             {claim.status === ClaimStatus.REGISTERED ? 'Awaiting review and validation.' : ''}
             {claim.status === ClaimStatus.VALIDATED ? 'Validated. Pending final approval.' : ''}
             {claim.status !== ClaimStatus.REGISTERED && claim.status !== ClaimStatus.VALIDATED ? `Claim is currently ${claim.status}.` : ''}
          </p>
          <div className="flex gap-3">
            {isValidator && claim.status === ClaimStatus.REGISTERED && (
              <button 
                onClick={() => handleAction('/validate', { supportingDocs: valDocs, policyCoverage: valPolicy, compliance: valComp })}
                className="flex items-center px-6 py-2.5 bg-gray-100/50 hover:bg-blue-600 text-gray-400 hover:text-white font-semibold rounded-lg shadow-sm transition-all focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:hover:bg-gray-100/50 disabled:hover:text-gray-400 disabled:cursor-not-allowed"
                disabled={!valDocs || !valPolicy || !valComp}
              >
                <CheckCircle className="w-5 h-5 mr-2" />
                Complete Validation
              </button>
            )}
            {isManager && claim.status === ClaimStatus.VALIDATED && (
              <button 
                onClick={() => handleAction('/approve', { approvedAmount: claim.amount })}
                className="flex items-center px-7 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all"
              >
                <CheckCircle className="w-5 h-5 mr-2" />
                Approve Claim
              </button>
            )}
            {isManager && claim.status === ClaimStatus.APPROVED && (
              <button 
                onClick={() => handleAction('/send-to-finance')}
                className="flex items-center px-7 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg shadow-sm transition-all"
              >
                Send to Finance
              </button>
            )}
            {isManager && claim.status === ClaimStatus.PROCESSING && (
              <button 
                onClick={() => handleAction('/settled')}
                className="flex items-center px-7 py-2.5 bg-slate-600 hover:bg-slate-700 text-white font-semibold rounded-lg shadow-sm transition-all"
              >
                Simulate Webhook (Settle)
              </button>
            )}
            {isManager && claim.status === ClaimStatus.SETTLED && (
              <button 
                onClick={() => handleAction('/close')}
                className="flex items-center px-7 py-2.5 bg-gray-900 hover:bg-black text-white font-semibold rounded-lg shadow-sm transition-all"
              >
                Close Claim
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
