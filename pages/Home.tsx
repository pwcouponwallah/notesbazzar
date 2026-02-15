
import React from 'react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  const categories = [
    { name: 'SSC', icon: '🏛️', count: '120+ Notes' },
    { name: 'Banking', icon: '💰', count: '85+ Notes' },
    { name: 'UPSC', icon: '🇮🇳', count: '200+ Notes' },
    { name: 'Railways', icon: '🚂', count: '50+ Notes' }
  ];

  const featuredBundles = [
    { id: 'b1', title: 'Ultimate UPSC GS Master Bundle', count: '12 Notes', price: 1499, originalPrice: 4999, img: 'https://picsum.photos/seed/upsc-bundle/400/300' },
    { id: 'b2', title: 'SSC CGL Tier 1 All-in-One', count: '8 Notes', price: 799, originalPrice: 2499, img: 'https://picsum.photos/seed/ssc-bundle/400/300' }
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative pt-20 pb-24 overflow-hidden">
        <div className="absolute top-0 right-0 -z-10 w-1/2 h-full bg-teal-50/50 rounded-bl-[100px]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 animate-in slide-in-from-left duration-700">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 text-accent rounded-full text-sm font-bold">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
                </span>
                Flash Sale: Extra 20% Off ends in 04:12:00
              </div>
              <h1 className="text-5xl md:text-6xl font-bold leading-tight text-slate-900">
                Turn Every Page into a <span className="text-primary italic">Selection.</span>
              </h1>
              <p className="text-xl text-slate-600 max-w-lg">
                Stop wasting hours on messy notes. Access topper-curated handwritten material that focuses only on what matters for the exam.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/shop" className="bg-primary text-white px-8 py-4 rounded-xl font-bold text-lg shadow-xl shadow-teal-600/20 hover:bg-teal-700 transition-all text-center">
                  Start Learning Today
                </Link>
                <Link to="/membership" className="flex items-center justify-center gap-4 px-8 py-4 bg-white rounded-xl shadow-sm border border-slate-200 font-bold text-slate-700 hover:border-primary transition-all">
                  Join Membership
                </Link>
              </div>
              <div className="flex items-center gap-8 pt-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900">50K+</p>
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-widest">Students</p>
                </div>
                <div className="w-px h-8 bg-slate-200"></div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900">500+</p>
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-widest">Topper Notes</p>
                </div>
                <div className="w-px h-8 bg-slate-200"></div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-900">4.9/5</p>
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-widest">Rating</p>
                </div>
              </div>
            </div>
            <div className="relative animate-in slide-in-from-right duration-700">
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-accent/10 rounded-full blur-3xl"></div>
              <img src="https://picsum.photos/seed/topper/600/500" className="rounded-[40px] shadow-2xl relative z-10 border-8 border-white" alt="Study Material" />
              <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-2xl shadow-xl z-20 flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Purchase Verified</p>
                  <p className="text-xs text-slate-500">100% Secure Transaction</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <div className="w-16 h-16 bg-teal-50 text-primary rounded-2xl flex items-center justify-center text-2xl shadow-sm">⚡</div>
            <h3 className="text-xl font-bold text-slate-800">Instant Delivery</h3>
            <p className="text-slate-500 leading-relaxed">Download your PDFs immediately after payment. No waiting for courier or shipping.</p>
          </div>
          <div className="space-y-4">
            <div className="w-16 h-16 bg-amber-50 text-accent rounded-2xl flex items-center justify-center text-2xl shadow-sm">✍️</div>
            <h3 className="text-xl font-bold text-slate-800">Handwritten Clarity</h3>
            <p className="text-slate-500 leading-relaxed">High-resolution scans of actual topper notebooks. Easy to read, print, and study from.</p>
          </div>
          <div className="space-y-4">
            <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center text-2xl shadow-sm">🔄</div>
            <h3 className="text-xl font-bold text-slate-800">Free Updates</h3>
            <p className="text-slate-500 leading-relaxed">Receive updated versions for Current Affairs and GK for lifetime once purchased.</p>
          </div>
        </div>
      </section>

      {/* Monetization Feature: Bundles */}
      <section className="bg-slate-900 py-24 text-white rounded-[60px] mx-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center mb-16 gap-8 text-center md:text-left">
            <div>
              <h2 className="text-4xl font-bold mb-4">Save Big with Combo Bundles</h2>
              <p className="text-slate-400 text-lg">Get complete subject sets at 70% discount compared to individual notes.</p>
            </div>
            <Link to="/shop?type=bundle" className="bg-primary text-white px-8 py-4 rounded-xl font-bold hover:bg-teal-700 transition-all">Browse Bundles</Link>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {featuredBundles.map(bundle => (
              <div key={bundle.id} className="group bg-slate-800/50 rounded-[40px] p-8 border border-slate-700 hover:border-primary transition-all flex flex-col sm:flex-row gap-8 items-center">
                <div className="w-48 h-48 rounded-3xl overflow-hidden shadow-2xl flex-shrink-0">
                  <img src={bundle.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={bundle.title} />
                </div>
                <div className="space-y-4 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-primary text-white text-[10px] font-bold rounded-full uppercase">Super Bundle</span>
                    <span className="text-xs font-bold text-slate-400 italic">{bundle.count} Notes Inside</span>
                  </div>
                  <h3 className="text-2xl font-bold leading-tight group-hover:text-primary transition-colors">{bundle.title}</h3>
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-bold text-white">₹{bundle.price}</span>
                    <span className="text-lg text-slate-500 line-through">₹{bundle.originalPrice}</span>
                  </div>
                  <button className="w-full bg-white text-slate-900 py-3 rounded-xl font-bold hover:bg-primary hover:text-white transition-all">Unlock Bundle</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Counter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-16 border-y border-slate-100">
          <div className="text-center space-y-2">
            <p className="text-4xl font-bold text-slate-900 font-heading">10K+</p>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">UPSC Selections</p>
          </div>
          <div className="text-center space-y-2">
            <p className="text-4xl font-bold text-slate-900 font-heading">25K+</p>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">SSC Aspirants</p>
          </div>
          <div className="text-center space-y-2">
            <p className="text-4xl font-bold text-slate-900 font-heading">5L+</p>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Downloads</p>
          </div>
          <div className="text-center space-y-2">
            <p className="text-4xl font-bold text-slate-900 font-heading">24/7</p>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Study Access</p>
          </div>
        </div>
      </section>

      {/* Target Exams */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900 mb-4 font-heading">Tailored for Major Exams</h2>
          <p className="text-slate-500">Every note is designed following the latest exam pattern.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categories.map(cat => (
            <Link key={cat.name} to={`/shop?exam=${cat.name}`} className="group p-8 bg-white border border-slate-100 rounded-[32px] text-center shadow-sm hover:shadow-2xl hover:border-primary transition-all">
              <div className="text-5xl mb-6 group-hover:scale-125 transition-transform duration-500 drop-shadow-lg">{cat.icon}</div>
              <h3 className="text-xl font-bold text-slate-800 mb-1">{cat.name}</h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{cat.count}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
