
import React, { useState } from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { verifyAndGetDownloadLink, supabase } from '../supabaseClient';

const ThankYou: React.FC = () => {
  const location = useLocation();
  const product = location.state?.product;
  const [downloading, setDownloading] = useState(false);

  if (!product) {
    return <Navigate to="/" />;
  }

  const handleDownload = async () => {
    setDownloading(true);
    try {
      // Get current user email for verification
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) throw new Error("User not verified");

      const url = await verifyAndGetDownloadLink(product.id, user.email);
      window.open(url, '_blank');
    } catch (err: any) {
      alert("Verification failed. Please check your Dashboard.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 px-4">
      <div className="max-w-lg w-full bg-white rounded-[40px] p-10 shadow-2xl text-center border border-slate-100 animate-in zoom-in duration-500">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2 font-heading">Payment Successful!</h1>
        <p className="text-slate-500 mb-8">Thank you for your purchase. We have sent a confirmation email with the details.</p>
        
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 mb-8">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Your Product</p>
          <h3 className="text-xl font-bold text-slate-900 mb-4">{product.title}</h3>
          <button 
            onClick={handleDownload}
            disabled={downloading}
            className="block w-full bg-primary text-white py-4 rounded-xl font-bold hover:bg-teal-700 transition-all shadow-lg shadow-teal-600/20 disabled:opacity-70 disabled:cursor-wait"
          >
            {downloading ? 'Verifying Purchase...' : 'Download PDF Now'}
          </button>
        </div>

        <div className="space-y-4">
          <Link to="/dashboard" className="block text-slate-600 font-bold hover:text-primary">Go to Dashboard</Link>
          <Link to="/shop" className="block text-slate-400 text-sm hover:text-slate-600">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
};

export default ThankYou;
