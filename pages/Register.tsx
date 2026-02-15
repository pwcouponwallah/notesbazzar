
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const Register: React.FC = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: `${firstName} ${lastName}`,
            role: 'user', // Default role
            membershipType: 'none',
            referralCode: `NB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
          },
        },
      });

      if (error) throw error;
      
      // If email confirmation is required, Supabase won't sign in immediately by default unless configured.
      // Assuming auto-confirm is off or handling flow:
      if (data.session) {
         // Logged in successfully
      } else {
         alert('Registration successful! Please check your email to confirm your account.');
      }
      
    } catch (err: any) {
      setError(err.message || 'Failed to register');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg bg-white rounded-[32px] p-10 shadow-xl shadow-slate-200/50 border border-slate-100 animate-in fade-in zoom-in duration-300">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-slate-900">Start Cracking Exams</h2>
          <p className="text-slate-500">Join thousands of toppers today.</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm font-bold text-center border border-red-100">
            {error}
          </div>
        )}
        
        <form className="grid grid-cols-2 gap-5" onSubmit={handleRegister}>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-bold text-slate-700 mb-1 ml-1">First Name</label>
            <input 
              type="text" 
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20" 
              placeholder="John" 
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-bold text-slate-700 mb-1 ml-1">Last Name</label>
            <input 
              type="text" 
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20" 
              placeholder="Doe" 
            />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-bold text-slate-700 mb-1 ml-1">Email Address</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20" 
              placeholder="aspirant@exam.com" 
            />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-bold text-slate-700 mb-1 ml-1">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20" 
              placeholder="Min. 8 characters" 
            />
          </div>
          <div className="col-span-2">
             <label className="flex items-start gap-3 cursor-pointer group">
              <input type="checkbox" required className="mt-1 rounded border-slate-300 text-primary focus:ring-primary" />
              <span className="text-xs text-slate-500 font-medium leading-relaxed">
                I agree to NotesBazaar's <Link to="/terms" className="text-primary font-bold hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-primary font-bold hover:underline">Privacy Policy</Link>.
              </span>
            </label>
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="col-span-2 bg-primary text-white py-4 rounded-2xl font-bold shadow-xl shadow-teal-600/20 hover:bg-teal-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-500 font-medium">
          Already have an account? <Link to="/login" className="text-primary font-bold hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
