
import React, { useState, useEffect } from 'react';

const PurchaseToast: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [currentInfo, setCurrentInfo] = useState({ name: 'Rahul', city: 'Delhi', item: 'UPSC History Notes' });

  const purchases = [
    { name: 'Priya', city: 'Mumbai', item: 'SSC Math Tricks' },
    { name: 'Ankit', city: 'Patna', item: 'Banking Awareness Vol 1' },
    { name: 'Sneha', city: 'Lucknow', item: 'Railway GS Special' },
    { name: 'Vikram', city: 'Jaipur', item: 'Current Affairs 2024' }
  ];

  useEffect(() => {
    const showToast = () => {
      const randomPurchase = purchases[Math.floor(Math.random() * purchases.length)];
      setCurrentInfo(randomPurchase);
      setVisible(true);
      setTimeout(() => setVisible(false), 5000);
    };

    const interval = setInterval(showToast, 12000);
    setTimeout(showToast, 3000); // Initial delay

    return () => clearInterval(interval);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-8 left-8 z-[100] bg-white rounded-2xl p-4 shadow-2xl border border-slate-100 flex items-center gap-4 animate-in slide-in-from-left duration-500 max-w-sm">
      <div className="w-12 h-12 bg-teal-50 text-primary flex items-center justify-center rounded-xl font-bold text-lg">
        ✓
      </div>
      <div>
        <p className="text-sm font-medium text-slate-900">
          <span className="font-bold">{currentInfo.name}</span> from {currentInfo.city}
        </p>
        <p className="text-xs text-slate-500">Just purchased <span className="text-primary font-bold">{currentInfo.item}</span></p>
        <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-tighter">2 minutes ago</p>
      </div>
    </div>
  );
};

export default PurchaseToast;
