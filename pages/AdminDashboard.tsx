
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { SiteSettings, Note, ExamType } from '../types';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stats' | 'products' | 'settings'>('stats');
  
  // Dashboard Data State
  const [stats, setStats] = useState({ revenue: 0, orders: 0, activeUsers: 0 });
  const [salesData, setSalesData] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({ 
    razorpay_key: '', 
    paypal_client_id: '', 
    enable_razorpay: true, 
    enable_paypal: false 
  });
  
  // Product Management State
  const [products, setProducts] = useState<Note[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Initial Product Form State
  const initialFormState: Partial<Note> = {
    title: '',
    category: '',
    examType: ExamType.ALL,
    description: '',
    price: 0,
    originalPrice: 0,
    fileUrl: '',
    previewImages: [],
    studentsBought: '0',
    isBestseller: false
  };
  const [productForm, setProductForm] = useState<Partial<Note>>(initialFormState);

  const [loading, setLoading] = useState(true);

  // Fetch Data Real-time
  useEffect(() => {
    fetchDashboardData();
    if (activeTab === 'products') {
      fetchProducts();
    }

    // Subscribe to new orders for real-time updates
    const channel = supabase
      .channel('realtime orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        console.log('New Order!', payload);
        fetchDashboardData(); 
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeTab]);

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
        activeUsers: 142 
      });

      setRecentOrders(orders?.slice(0, 5) || []);
      setSalesData(orders?.length ? processChartData(orders) : getMockChartData());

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

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;

      // Map raw DB data to Note interface
      const mappedProducts: Note[] = data.map((item: any) => ({
        id: item.id,
        title: item.title,
        category: item.category,
        examType: item.exam_type as ExamType,
        description: item.description,
        price: item.price,
        originalPrice: item.original_price,
        previewImages: item.preview_images || [],
        fileUrl: item.file_url,
        rating: item.rating,
        reviewsCount: item.reviews_count,
        isBestseller: item.is_bestseller,
        studentsBought: item.students_bought
      }));

      setProducts(mappedProducts);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  // --- Product Management Logic ---

  const handleEditClick = (product: Note) => {
    setProductForm(product);
    setIsEditing(true);
  };

  const handleAddNewClick = () => {
    setProductForm(initialFormState);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setProductForm(initialFormState);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setUploading(true);
    const files = Array.from(e.target.files);
    const newImageUrls: string[] = [];

    try {
      for (const file of files) {
        // Create unique filename
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2, 10)}_${Date.now()}.${fileExt}`;
        const filePath = `previews/${fileName}`;

        // Upload to Supabase Storage (Bucket name: 'notes_assets')
        const { error: uploadError } = await supabase.storage
          .from('notes_assets') 
          .upload(filePath, file);

        if (uploadError) {
             // Fallback: If bucket doesn't exist, we might alert user or handle gracefully
             if(uploadError.message.includes("Bucket not found")) {
                 alert("Please create a public storage bucket named 'notes_assets' in Supabase first.");
                 return;
             }
             throw uploadError;
        }

        // Get Public URL
        const { data } = supabase.storage
          .from('notes_assets')
          .getPublicUrl(filePath);

        if (data.publicUrl) {
          newImageUrls.push(data.publicUrl);
        }
      }

      // Update form state with new URLs appended to existing ones
      setProductForm(prev => ({
        ...prev,
        previewImages: [...(prev.previewImages || []), ...newImageUrls]
      }));

    } catch (error: any) {
      alert('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
      // Reset input value to allow re-uploading same file if needed
      e.target.value = '';
    }
  };

  const removeImage = (indexToRemove: number) => {
    setProductForm(prev => ({
      ...prev,
      previewImages: prev.previewImages?.filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true); // Re-use uploading state for saving indicator

    try {
      const dbData = {
        title: productForm.title,
        category: productForm.category,
        exam_type: productForm.examType,
        description: productForm.description,
        price: productForm.price,
        original_price: productForm.originalPrice,
        file_url: productForm.fileUrl,
        preview_images: productForm.previewImages,
        is_bestseller: productForm.isBestseller,
        students_bought: productForm.studentsBought
      };

      let error;
      
      if (productForm.id) {
        // Update
        const { error: updateError } = await supabase
          .from('products')
          .update(dbData)
          .eq('id', productForm.id);
        error = updateError;
      } else {
        // Insert
        const { error: insertError } = await supabase
          .from('products')
          .insert([dbData]);
        error = insertError;
      }

      if (error) throw error;

      alert('Product saved successfully!');
      setIsEditing(false);
      fetchProducts();
    } catch (err: any) {
      alert('Error saving product: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;
    
    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      fetchProducts(); // Refresh list
    } catch (err: any) {
      alert('Error deleting: ' + err.message);
    }
  };

  // --- Utils ---
  const processChartData = (orders: any[]) => {
    // Basic aggregation by date (mock logic for demo)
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
      .upsert({ id: 1, ...settings });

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
           <button onClick={() => setActiveTab('products')} className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'products' ? 'bg-slate-900 text-white' : 'text-slate-500'}`}>Products</button>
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

      {activeTab === 'products' && (
        <div className="animate-in fade-in duration-300">
           {isEditing ? (
             <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 max-w-4xl mx-auto">
               <div className="flex justify-between items-center mb-6">
                 <h2 className="text-2xl font-bold text-slate-800">{productForm.id ? 'Edit Product' : 'Add New Product'}</h2>
                 <button onClick={handleCancelEdit} className="text-slate-400 hover:text-slate-600 font-bold">Cancel</button>
               </div>
               
               <form onSubmit={handleSaveProduct} className="space-y-6">
                 <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2">
                      <label className="block text-sm font-bold text-slate-700 mb-2">Title</label>
                      <input type="text" required value={productForm.title || ''} onChange={e => setProductForm({...productForm, title: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3" placeholder="UPSC History Notes..." />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Category</label>
                      <input type="text" value={productForm.category || ''} onChange={e => setProductForm({...productForm, category: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3" placeholder="History" />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Exam Type</label>
                      <select value={productForm.examType || ExamType.ALL} onChange={e => setProductForm({...productForm, examType: e.target.value as ExamType})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
                        {Object.values(ExamType).map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>

                    <div className="col-span-2">
                       <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
                       <textarea value={productForm.description || ''} onChange={e => setProductForm({...productForm, description: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 h-24" />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Price (₹)</label>
                      <input type="number" required value={productForm.price || ''} onChange={e => setProductForm({...productForm, price: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3" />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Original Price (₹)</label>
                      <input type="number" value={productForm.originalPrice || ''} onChange={e => setProductForm({...productForm, originalPrice: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3" />
                    </div>
                    
                    <div className="col-span-2">
                       <label className="block text-sm font-bold text-slate-700 mb-2">Secure File URL (PDF)</label>
                       <input type="text" required value={productForm.fileUrl || ''} onChange={e => setProductForm({...productForm, fileUrl: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-mono text-sm" placeholder="https://..." />
                       <p className="text-xs text-slate-400 mt-1">Paste the secure direct download link (e.g. Supabase Storage signed URL or Drive link)</p>
                    </div>

                    {/* Image Upload Section */}
                    <div className="col-span-2">
                       <label className="block text-sm font-bold text-slate-700 mb-2">Preview Images</label>
                       
                       {/* Image Grid */}
                       <div className="grid grid-cols-4 gap-4 mb-4">
                         {productForm.previewImages?.map((url, idx) => (
                           <div key={idx} className="relative group aspect-[3/4] bg-slate-100 rounded-xl overflow-hidden shadow-sm">
                             <img src={url} alt="Preview" className="w-full h-full object-cover" />
                             <button 
                               type="button" 
                               onClick={() => removeImage(idx)}
                               className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                             >
                               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                             </button>
                           </div>
                         ))}
                         
                         <label className="aspect-[3/4] border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-teal-50 transition-all text-slate-400 hover:text-primary">
                            <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                            <span className="text-xs font-bold text-center px-2">{uploading ? 'Uploading...' : 'Upload Images'}</span>
                            <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                         </label>
                       </div>
                    </div>
                    
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={productForm.isBestseller || false} onChange={e => setProductForm({...productForm, isBestseller: e.target.checked})} className="rounded text-primary focus:ring-primary" />
                        <span className="text-sm font-bold text-slate-700">Mark as Bestseller</span>
                      </label>
                    </div>
                 </div>

                 <div className="pt-6 border-t border-slate-100 flex gap-4">
                   <button type="submit" disabled={uploading} className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-teal-700 transition-all shadow-lg disabled:opacity-50">
                     {uploading ? 'Saving...' : 'Save Product'}
                   </button>
                 </div>
               </form>
             </div>
           ) : (
             <div className="space-y-6">
                <div className="flex justify-between items-center">
                   <h3 className="text-2xl font-bold text-slate-800">Your Products</h3>
                   <button onClick={handleAddNewClick} className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-primary transition-all shadow-lg">
                     + Add New Product
                   </button>
                </div>

                <div className="grid gap-4">
                  {products.map(p => (
                    <div key={p.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all">
                      <div className="w-16 h-16 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                        {p.previewImages?.[0] && <img src={p.previewImages[0]} className="w-full h-full object-cover" alt="" />}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-slate-800">{p.title}</h4>
                        <p className="text-xs text-slate-500">{p.category} • ₹{p.price}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleEditClick(p)} className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg font-bold text-sm">Edit</button>
                        <button onClick={() => handleDeleteProduct(p.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg font-bold text-sm">Delete</button>
                      </div>
                    </div>
                  ))}
                  {products.length === 0 && <p className="text-center text-slate-400 py-10">No products found. Add one to get started.</p>}
                </div>
             </div>
           )}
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
