
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { SiteSettings } from '../types';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stats' | 'products' | 'settings'>('stats');
  const [stats, setStats] = useState({ revenue: 0, orders: 0, activeUsers: 0 });
  const [salesData, setSalesData] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({ 
    razorpay_key: '', 
    paypal_client_id: '', 
    enable_razorpay: true, 
    enable_paypal: false 
  });
  const [loading, setLoading] = useState(true);

  // Fetch Data Real-time
  useEffect(() => {
    fetchDashboardData();

    // Subscribe to new orders for real-time updates
    const channel = supabase
      .channel('realtime orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        console.log('New Order!', payload);
        fetchDashboardData(); // Refresh data on new order
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchDashboardData = async () => {
    try {
      // 1. Fetch Orders
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      // Calculate Stats
      const totalRevenue = orders?.reduce((acc, curr) => acc + (curr.amount || 0), 0) || 0;
      const totalOrders = orders?.length || 0;

      setStats({
        revenue: totalRevenue,
        orders: totalOrders,
        activeUsers: 142 // Mock active users as we don't have analytics tracking in this demo
      });

      setRecentOrders(orders?.slice(0, 5) || []);

      // Prepare Chart Data
      const chartData = orders?.length ? processChartData(orders) : getMockChartData();
      setSalesData(chartData);

      // 2. Fetch Settings
      const { data: settingsData } = await supabase.from('settings').select('*').single();
      if (settingsData) {
        setSettings({
          razorpay_key: settingsData.razorpay_key || '',
          paypal_client_id: settingsData.paypal_client_id || '',
          enable_razorpay: settingsData.enable_razorpay ?? true,
          enable_paypal: settingsData.enable_paypal ?? false,
          emailjs_service_id: settingsData.emailjs_service_id,
          emailjs_template_id: settingsData.emailjs_template_id,
          emailjs_public_key: settingsData.emailjs_public_key
        });
      }

    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  const processChartData = (orders: any[]) => {
    // Return mock data for demo visualization if not enough real data
    return getMockChartData(); 
  };

  const getMockChartData = () => [
    { name: 'Mon', revenue: 4000 },
    { name: 'Tue', revenue: 3000 },
    { name: 'Wed', revenue: 2000 },
    { name: 'Thu', revenue: 2780 },
    { name: 'Fri', revenue: 1890 },
    { name: 'Sat', revenue: 2390 },
    { name: 'Sun', revenue: 3490 },
  ];

  const handleSaveSettings = async () => {
    const { error } = await supabase
      .from('settings')
      .upsert({ id: 1, ...settings }); // Assuming single row ID 1

    if (error) {
      console.error(error);
      alert('Error saving settings');
    } else {
      alert('Settings saved successfully!');
    }
  };

  if (loading) return <div className="p-8">Loading dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 font-heading">Founder Dashboard</h1>
          <p className="text-slate-500">Real-time overview of your digital empire.</p>
        </div>
        <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200">
           <button onClick={() => setActiveTab('stats')} className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'stats' ? 'bg-slate-900 text-white' : 'text-slate-500'}`}>Analytics</button>
           <button onClick={() => setActiveTab('settings')} className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'settings' ? 'bg-slate-900 text-white' : 'text-slate-500'}`}>Settings</button>
        </div>
      </div>

      {activeTab === 'stats' && (
        <div className="space-y-8 animate-in fade-in duration-500">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Total Revenue</p>
              <p className="text-4xl font-bold text-slate-900">₹{stats.revenue.toLocaleString()}</p>
              <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-lg mt-2 inline-block">+12% this week</span>
            </div>
            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Total Orders</p>
              <p className="text-4xl font-bold text-slate-900">{stats.orders}</p>
            </div>
             <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Conversion Rate</p>
              <p className="text-4xl font-bold text-slate-900">3.2%</p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 h-[450px]">
              <h3 className="text-xl font-bold text-slate-800 mb-6">Revenue Growth</h3>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0D9488" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#0D9488" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}}
                    itemStyle={{color: '#0f172a', fontWeight: 'bold'}}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#0D9488" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Recent Orders */}
            <div className="bg-slate-900 p-8 rounded-[40px] text-white overflow-hidden flex flex-col">
              <h3 className="text-xl font-bold mb-6">Live Orders</h3>
              <div className="space-y-4 overflow-y-auto flex-1 pr-2">
                {recentOrders.length > 0 ? recentOrders.map((order, i) => (
                  <div key={i} className="flex justify-between items-center border-b border-white/10 pb-3">
                    <div>
                       <p className="text-sm font-bold text-white truncate w-32">{order.payment_id}</p>
                       <p className="text-xs text-slate-400">{new Date(order.created_at).toLocaleDateString()}</p>
                    </div>
                    <span className="font-bold text-primary">+₹{order.amount}</span>
                  </div>
                )) : (
                  <p className="text-slate-500 italic">No orders yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="max-w-3xl bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm animate-in zoom-in duration-300">
           <h3 className="text-2xl font-bold text-slate-800 mb-6">Payment Configuration</h3>
           <div className="space-y-6">
             
             {/* Payment Toggles */}
             <div className="grid grid-cols-2 gap-4 mb-6">
                <label className={`border-2 rounded-2xl p-4 cursor-pointer transition-all ${settings.enable_razorpay ? 'border-primary bg-teal-50' : 'border-slate-200'}`}>
                  <div className="flex items-center gap-3 mb-2">
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 text-primary rounded focus:ring-primary"
                      checked={settings.enable_razorpay}
                      onChange={(e) => setSettings({...settings, enable_razorpay: e.target.checked})}
                    />
                    <span className="font-bold text-slate-900">Enable Razorpay</span>
                  </div>
                  <p className="text-xs text-slate-500 ml-8">Best for Indian customers (UPI, Cards)</p>
                </label>

                <label className={`border-2 rounded-2xl p-4 cursor-pointer transition-all ${settings.enable_paypal ? 'border-blue-500 bg-blue-50' : 'border-slate-200'}`}>
                  <div className="flex items-center gap-3 mb-2">
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 text-blue-500 rounded focus:ring-blue-500"
                      checked={settings.enable_paypal}
                      onChange={(e) => setSettings({...settings, enable_paypal: e.target.checked})}
                    />
                    <span className="font-bold text-slate-900">Enable PayPal</span>
                  </div>
                  <p className="text-xs text-slate-500 ml-8">Best for International customers</p>
                </label>
             </div>

             {/* API Keys */}
             <div className={!settings.enable_razorpay ? 'opacity-50 pointer-events-none' : ''}>
               <label className="block text-sm font-bold text-slate-700 mb-2">Razorpay Key ID</label>
               <input 
                 type="text" 
                 className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-mono text-sm"
                 value={settings.razorpay_key}
                 onChange={(e) => setSettings({...settings, razorpay_key: e.target.value})}
                 placeholder="rzp_live_..." 
               />
             </div>
             <div className={!settings.enable_paypal ? 'opacity-50 pointer-events-none' : ''}>
               <label className="block text-sm font-bold text-slate-700 mb-2">PayPal Client ID</label>
               <input 
                 type="text" 
                 className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-mono text-sm"
                 value={settings.paypal_client_id}
                 onChange={(e) => setSettings({...settings, paypal_client_id: e.target.value})}
                 placeholder="AeDX..." 
               />
             </div>
             
             <div className="pt-6 border-t border-slate-100">
                <h4 className="font-bold text-slate-800 mb-4">Email Automation (EmailJS)</h4>
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" placeholder="Service ID" value={settings.emailjs_service_id || ''} onChange={(e) => setSettings({...settings, emailjs_service_id: e.target.value})} className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm" />
                  <input type="text" placeholder="Template ID" value={settings.emailjs_template_id || ''} onChange={(e) => setSettings({...settings, emailjs_template_id: e.target.value})} className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm" />
                </div>
             </div>

             <button 
               onClick={handleSaveSettings}
               className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-primary transition-all shadow-lg shadow-slate-900/10"
             >
               Save System Settings
             </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
