
import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { User } from '../types';

interface NavbarProps {
  user: User | null;
}

const Navbar: React.FC<NavbarProps> = ({ user }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 bg-primary text-white flex items-center justify-center rounded-[18px] font-bold text-xl shadow-lg shadow-teal-600/20 group-hover:scale-105 transition-transform rotate-3 group-hover:rotate-0">
              NB
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold font-heading text-slate-900 leading-tight">NotesBazaar</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest -mt-1">Premium Prep Library</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-10">
            <NavLink to="/" className={({isActive}) => `font-bold text-sm tracking-wide uppercase transition-colors ${isActive ? 'text-primary' : 'text-slate-500 hover:text-primary'}`}>Home</NavLink>
            <NavLink to="/shop" className={({isActive}) => `font-bold text-sm tracking-wide uppercase transition-colors ${isActive ? 'text-primary' : 'text-slate-500 hover:text-primary'}`}>All Notes</NavLink>
            <NavLink to="/membership" className={({isActive}) => `font-bold text-sm tracking-wide uppercase transition-colors ${isActive ? 'text-primary' : 'text-slate-500 hover:text-primary'} flex items-center gap-1.5`}>
              Memberships <span className="bg-accent text-white px-2 py-0.5 rounded-full text-[9px]">New</span>
            </NavLink>
            
            <div className="h-6 w-px bg-slate-100"></div>

            {user ? (
              <div className="flex items-center gap-6">
                <Link to={user.role === 'admin' ? "/admin" : "/dashboard"} className="flex items-center gap-3 group">
                  <div className="text-right hidden xl:block">
                    <p className="text-xs font-bold text-slate-900">{user.displayName}</p>
                    <p className="text-[10px] text-primary font-bold uppercase tracking-tighter">My Account</p>
                  </div>
                  <div className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-500 group-hover:bg-primary group-hover:text-white transition-all overflow-hidden">
                    {user.displayName.charAt(0)}
                  </div>
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login" className="text-slate-500 font-bold text-sm hover:text-primary uppercase tracking-wide">Login</Link>
                <Link to="/register" className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold text-sm shadow-xl shadow-slate-900/10 hover:bg-primary transition-all uppercase tracking-widest">Join Now</Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden p-3 bg-slate-50 rounded-2xl text-slate-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMenuOpen ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 py-8 px-6 space-y-6 animate-in fade-in slide-in-from-top-6 duration-500 shadow-2xl">
          <Link to="/" onClick={() => setIsMenuOpen(false)} className="block text-xl font-bold text-slate-800">Home</Link>
          <Link to="/shop" onClick={() => setIsMenuOpen(false)} className="block text-xl font-bold text-slate-800">All Notes Library</Link>
          <Link to="/membership" onClick={() => setIsMenuOpen(false)} className="block text-xl font-bold text-primary">Membership Plans</Link>
          <div className="pt-6 border-t border-slate-100">
            {user ? (
              <Link to={user.role === 'admin' ? "/admin" : "/dashboard"} onClick={() => setIsMenuOpen(false)} className="block bg-primary text-white text-center py-4 rounded-2xl font-bold shadow-lg">My Dashboard</Link>
            ) : (
              <div className="grid gap-4">
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block text-center text-slate-500 font-bold py-2">Log in</Link>
                <Link to="/register" onClick={() => setIsMenuOpen(false)} className="block bg-slate-900 text-white text-center py-4 rounded-2xl font-bold">Get Started Free</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
