
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PurchaseToast from './components/PurchaseToast';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Membership from './pages/Membership';
import ThankYou from './pages/ThankYou';
import { User } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    // 1. Failsafe Timeout: Force app load if auth hangs for more than 3 seconds
    const failsafeTimer = setTimeout(() => {
      if (mountedRef.current && loading) {
        console.warn("Auth check timed out. Forcing app load as guest.");
        setLoading(false);
      }
    }, 3000);

    // 2. Auth Check Logic
    const initializeAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        
        if (error) throw error;
        
        if (data.session?.user && mountedRef.current) {
          await mapSupabaseUserToAppUser(data.session.user);
        } else if (mountedRef.current) {
          setLoading(false);
        }
      } catch (error) {
        console.error('Session check failed:', error);
        if (mountedRef.current) setLoading(false);
      }
    };

    initializeAuth();

    // 3. Auth State Listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user && mountedRef.current) {
        await mapSupabaseUserToAppUser(session.user);
      } else if (mountedRef.current) {
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      mountedRef.current = false;
      clearTimeout(failsafeTimer);
      subscription.unsubscribe();
    };
  }, []);

  const mapSupabaseUserToAppUser = async (sbUser: any) => {
    try {
      // Fetch purchased notes from 'orders' table
      const { data: orders, error } = await supabase
        .from('orders')
        .select('product_id')
        .eq('user_email', sbUser.email || '')
        .eq('status', 'paid');
      
      if (error) console.warn("Could not fetch orders:", error.message);

      const purchasedIds = orders?.map((o: any) => o.product_id) || [];

      // Construct User object using metadata
      const appUser: User = {
        uid: sbUser.id,
        email: sbUser.email || '',
        displayName: sbUser.user_metadata?.full_name || sbUser.email?.split('@')[0] || 'Aspirant',
        role: sbUser.user_metadata?.role || 'user',
        purchasedNotes: purchasedIds,
        membershipType: sbUser.user_metadata?.membershipType || 'none',
        membershipExpiry: sbUser.user_metadata?.membershipExpiry,
        referralCode: sbUser.user_metadata?.referralCode || `NB-${sbUser.id.substring(0, 6).toUpperCase()}`
      };

      if (mountedRef.current) {
        setUser(appUser);
        setLoading(false);
      }
    } catch (error) {
      console.error('Error mapping user:', error);
      if (mountedRef.current) setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Loading NotesBazaar...</p>
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      <div className="flex flex-col min-h-screen">
        <Navbar user={user} />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/membership" element={<Membership />} />
            <Route path="/product/:id" element={<ProductDetail user={user} />} />
            <Route path="/thank-you" element={<ThankYou />} />
            
            {/* Redirect if already logged in */}
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
            <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
            
            <Route path="/dashboard" element={user ? <Dashboard user={user} /> : <Navigate to="/login" />} />
            <Route 
              path="/admin/*" 
              element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />} 
            />
          </Routes>
        </main>
        <PurchaseToast />
        <Footer />
      </div>
    </HashRouter>
  );
};

export default App;
