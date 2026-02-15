
import React from 'react';

const Membership: React.FC = () => {
  const plans = [
    {
      id: 'basic',
      name: 'Standard Aspirant',
      price: 'Free',
      period: 'Forever',
      features: ['Access to 5 Free Notes', 'Community Forum Access', 'Weekly Prep Newsletter', 'Mobile Reading View'],
      buttonText: 'Start for Free',
      recommended: false,
      color: 'bg-white text-slate-900 border-slate-200'
    },
    {
      id: 'pro',
      name: 'Serious Pro',
      price: '₹199',
      period: 'Per Month',
      features: ['Access to 50+ Premium Notes', 'Strategy Mentorship PDFs', 'Ad-free Experience', 'Priority Email Support', 'Download PDFs Instantly'],
      buttonText: 'Go Pro Now',
      recommended: true,
      color: 'bg-primary text-white border-primary shadow-xl shadow-teal-600/30 scale-105 z-10'
    },
    {
      id: 'elite',
      name: 'Topper Elite',
      price: '₹399',
      period: 'Per Month',
      features: ['Unlimited Note Access', 'Personalized Doubt Solving', 'Hardcopy Delivery Options', 'Exclusive Video Strategy', 'Lifetime Note Updates'],
      buttonText: 'Join Elite Club',
      recommended: false,
      color: 'bg-slate-900 text-white border-slate-900'
    }
  ];

  return (
    <div className="py-20 bg-slate-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-5xl font-bold text-slate-900 font-heading">Choose Your Path to Success</h1>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto">Flexible plans designed to help you crack any exam without breaking the bank.</p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Monthly</span>
            <div className="w-12 h-6 bg-slate-200 rounded-full relative cursor-pointer">
              <div className="absolute top-1 left-1 w-4 h-4 bg-primary rounded-full"></div>
            </div>
            <span className="text-sm font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
              Yearly <span className="bg-accent text-white px-2 py-0.5 rounded-full text-[10px]">SAVE 40%</span>
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan) => (
            <div key={plan.id} className={`rounded-[40px] p-10 border-2 flex flex-col transition-all hover:-translate-y-2 ${plan.color}`}>
              {plan.recommended && (
                <div className="bg-accent text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest self-center -mt-14 mb-8">Most Popular</div>
              )}
              <div className="mb-8">
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-bold">{plan.price}</span>
                  <span className="text-sm opacity-60 font-medium">/{plan.period}</span>
                </div>
              </div>
              <ul className="space-y-4 mb-10 flex-grow">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm font-medium">
                    <svg className={`w-5 h-5 flex-shrink-0 ${plan.id === 'basic' ? 'text-primary' : 'text-accent'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    {feature}
                  </li>
                ))}
              </ul>
              <button className={`w-full py-4 rounded-2xl font-bold text-lg transition-all ${plan.id === 'pro' ? 'bg-white text-primary hover:bg-slate-100' : plan.id === 'basic' ? 'bg-slate-900 text-white hover:bg-primary' : 'bg-primary text-white hover:bg-teal-700'}`}>
                {plan.buttonText}
              </button>
            </div>
          ))}
        </div>
        
        <div className="mt-20 text-center text-slate-400 font-medium">
          <p>Secure payments via Razorpay. Cancel anytime with 1-click from your dashboard.</p>
        </div>
      </div>
    </div>
  );
};

export default Membership;
