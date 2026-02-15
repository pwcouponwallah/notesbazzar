
import React, { useState } from 'react';
import { User } from '../types';
import { supabase, verifyAndGetDownloadLink } from '../supabaseClient';
import { useNavigate } from 'react-router-dom';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const navigate = useNavigate();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const handleSecureDownload = async (noteId: string) => {
    setDownloadingId(noteId);
    try {
      const url = await verifyAndGetDownloadLink(noteId, user.email);
      // Open in new tab
      window.open(url, '_blank');
    } catch (err: any) {
      alert(err.message || "Download failed. Please contact support.");
    } finally {
      setDownloadingId(null);
    }
  };

  const hasPurchased = user.purchasedNotes && user.purchasedNotes.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2 font-heading">Aspirant Dashboard</h1>
          <p className="text-slate-500">Welcome back, <span className="text-primary font-bold">{user.displayName}</span></p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-teal-50 border border-teal-100 px-6 py-3 rounded-2xl flex items-center gap-4">
            <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold">⭐</div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Active Plan</p>
              <p className="text-sm font-bold text-primary">{user.membershipType === 'none' ? 'Free Plan' : user.membershipType.toUpperCase()}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-slate-600 font-bold hover:bg-slate-50 hover:text-red-500 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* User Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 text-center">
            <div className="w-24 h-24 bg-primary text-white rounded-full flex items-center justify-center text-4xl font-bold mx-auto mb-6 shadow-xl shadow-teal-600/20 uppercase">
              {user.displayName.charAt(0)}
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-1">{user.displayName}</h3>
            <p className="text-slate-400 text-sm mb-6">{user.email}</p>
            <button className="w-full py-3 border-2 border-slate-100 rounded-xl text-sm font-bold text-slate-600 hover:border-primary hover:text-primary transition-all">Edit Account</button>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
            <h4 className="font-bold text-slate-800 mb-4 uppercase tracking-widest text-xs">Monetization Rewards</h4>
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 space-y-4">
              <p className="text-xs font-medium text-slate-600">Refer a friend and get <span className="font-bold text-slate-900">₹50 Credit</span> for your next note.</p>
              <div className="bg-white p-3 rounded-xl border border-amber-200 flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-slate-900">{user.referralCode || 'GEN-CODE'}</span>
                <button className="text-primary font-bold text-xs uppercase hover:underline">Copy</button>
              </div>
              <button className="w-full bg-slate-900 text-white py-2 rounded-xl text-xs font-bold hover:bg-primary transition-all">Share Now</button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-2 space-y-8">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center">
              <p className="text-xs font-bold text-slate-400 mb-1 uppercase tracking-widest">Library</p>
              <p className="text-3xl font-bold text-slate-900">{user.purchasedNotes?.length || 0}</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center">
              <p className="text-xs font-bold text-slate-400 mb-1 uppercase tracking-widest">Referrals</p>
              <p className="text-3xl font-bold text-slate-900">0</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center">
              <p className="text-xs font-bold text-slate-400 mb-1 uppercase tracking-widest">Credits</p>
              <p className="text-3xl font-bold text-primary">₹0</p>
            </div>
          </div>

          <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100">
            <h3 className="text-2xl font-bold text-slate-800 mb-6 font-heading">Instant Access Library</h3>
            <div className="space-y-4">
              {hasPurchased ? (
                 user.purchasedNotes.map((noteId) => (
                    <div key={noteId} className="flex flex-col sm:flex-row items-center justify-between p-6 border border-slate-100 rounded-3xl hover:border-primary/30 transition-all group bg-slate-50/50">
                      <div className="flex items-center gap-6 mb-4 sm:mb-0 w-full sm:w-auto">
                        <div className="w-14 h-14 bg-white text-primary flex items-center justify-center rounded-2xl font-bold text-xl shadow-sm group-hover:bg-primary group-hover:text-white transition-all">PDF</div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-lg leading-tight mb-1">Purchased Product #{noteId.substring(0, 8)}...</h4>
                          <div className="flex items-center gap-3 text-xs text-slate-400 font-medium">
                             <span className="flex items-center gap-1">✅ Verified Purchase</span>
                          </div>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleSecureDownload(noteId)}
                        disabled={downloadingId === noteId}
                        className="w-full sm:w-auto bg-slate-900 text-white px-8 py-3 rounded-2xl text-sm font-bold hover:bg-primary shadow-xl shadow-slate-900/10 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait"
                      >
                        {downloadingId === noteId ? 'Verifying...' : 'Download PDF'}
                      </button>
                    </div>
                 ))
              ) : (
                <div className="text-center py-10">
                  <p className="text-slate-400 mb-4">You haven't purchased any notes yet.</p>
                  <button onClick={() => navigate('/shop')} className="text-primary font-bold hover:underline">Browse Store</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
