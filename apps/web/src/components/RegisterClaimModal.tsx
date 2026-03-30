import { useState } from 'react';
import { X, UploadCloud, Loader2, FileText } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export const RegisterClaimModal = ({ onClose, onCreated }: { onClose: () => void, onCreated: () => void }) => {
  const { user } = useAuth();
  const [claimDate, setClaimDate] = useState(new Date().toISOString().split('T')[0]);
  const [claimType, setClaimType] = useState('Medical');
  const [claimReason, setClaimReason] = useState('');
  const [claimantName, setClaimantName] = useState('');
  const [amount, setAmount] = useState('');
  
  const [supportingDocs, setSupportingDocs] = useState<File | null>(null);
  const [policyCoverage, setPolicyCoverage] = useState<File | null>(null);
  const [compliance, setCompliance] = useState<File | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('claimType', claimType);
    formData.append('claimReason', claimReason);
    formData.append('claimantName', claimantName);
    formData.append('amount', amount);
    
    if (supportingDocs) formData.append('supportingDocs', supportingDocs);
    if (policyCoverage) formData.append('policyCoverage', policyCoverage);
    if (compliance) formData.append('compliance', compliance);

    try {
      await api.post('/claims', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      onCreated();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create claim');
    } finally {
      setLoading(false);
    }
  };

  const renderFileInput = (
    id: string, 
    label: string, 
    file: File | null, 
    setFile: (file: File | null) => void,
    required: boolean = false
  ) => (
    <div className="col-span-2">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className={`mt-1 flex items-center p-3 border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors ${file ? 'border-blue-300 bg-blue-50/50' : ''}`}>
        <div className="flex-shrink-0 mr-3">
          {file ? <FileText className="h-6 w-6 text-blue-500" /> : <UploadCloud className="h-6 w-6 text-gray-400" />}
        </div>
        <div className="flex-1 truncate">
          <div className="flex text-sm text-gray-600">
            <label htmlFor={id} className="relative cursor-pointer rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
              <span>{file ? 'Change file' : 'Upload file'}</span>
              <input id={id} name={id} type="file" accept="application/pdf" className="sr-only" onChange={e => setFile(e.target.files?.[0] || null)} required={required && !file} />
            </label>
            <p className="pl-1 truncate">{file ? `- ${file.name}` : ''}</p>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "PDF up to 10MB"}</p>
        </div>
        {file && (
          <button type="button" onClick={() => setFile(null)} className="ml-2 p-1 text-gray-400 hover:text-red-500 rounded-full">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm transition-opacity">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-y-auto max-h-[95vh] animate-in fade-in zoom-in-95 duration-200 border border-gray-100 flex flex-col">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 bg-gray-50/50 shrink-0">
          <h2 className="text-lg font-semibold text-gray-900 tracking-tight">Register New Claim</h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium shrink-0">{error}</div>}

          <div className="grid grid-cols-2 gap-5 shrink-0">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vendor (Auto-filled)</label>
              <input type="text" disabled value={user?.name || ''} className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100 text-gray-500 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Claim Date</label>
              <input type="date" value={claimDate} onChange={e => setClaimDate(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-gray-50" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Claimant Name</label>
              <input type="text" value={claimantName} onChange={e => setClaimantName(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-gray-50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount (ZAR)</label>
              <input type="number" min="0" value={amount} onChange={e => setAmount(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-gray-50" />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Claim Type</label>
              <select value={claimType} onChange={e => setClaimType(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-gray-50">
                <option>Medical</option>
                <option>Automobile</option>
                <option>Property</option>
                <option>Travel</option>
              </select>
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Claim Reason</label>
              <textarea value={claimReason} onChange={e => setClaimReason(e.target.value)} required rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-gray-50"></textarea>
            </div>

            <div className="col-span-2 border-t border-gray-100 pt-3 mt-1">
               <h3 className="text-sm font-bold text-gray-900 mb-1">Required Documentation</h3>
               <p className="text-xs text-gray-500 mb-4">Please upload the 3 mandatory PDF files for this claim.</p>
            </div>

            {renderFileInput('doc-supporting', 'Supporting Docs', supportingDocs, setSupportingDocs, true)}
            {renderFileInput('doc-policy', 'Policy Coverage', policyCoverage, setPolicyCoverage, true)}
            {renderFileInput('doc-compliance', 'Compliance', compliance, setCompliance, true)}
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-100 gap-3 shrink-0">
            <button type="button" onClick={onClose} disabled={loading} className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors shadow-sm shadow-blue-500/30 flex items-center">
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Submit Claim
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
