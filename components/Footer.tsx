
import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-200 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary text-white flex items-center justify-center rounded-full font-bold">NB</div>
              <span className="text-xl font-bold font-heading text-slate-800">NotesBazaar</span>
            </Link>
            <p className="text-slate-500 leading-relaxed">
              Premium Handwritten Notes for Serious Aspirants. Crack your dream competitive exam with expert curated study material.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold mb-4 text-slate-800">Company</h4>
            <ul className="space-y-2 text-slate-500">
              <li><Link to="/about" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
              <li><Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-bold mb-4 text-slate-800">Exam Notes</h4>
            <ul className="space-y-2 text-slate-500">
              <li><Link to="/shop?exam=SSC" className="hover:text-primary transition-colors">SSC CGL/CHSL</Link></li>
              <li><Link to="/shop?exam=BANKING" className="hover:text-primary transition-colors">Banking & IBPS</Link></li>
              <li><Link to="/shop?exam=UPSC" className="hover:text-primary transition-colors">UPSC Civil Services</Link></li>
              <li><Link to="/shop?exam=RAILWAYS" className="hover:text-primary transition-colors">Railways RRB</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-bold mb-4 text-slate-800">Stay Updated</h4>
            <p className="text-sm text-slate-500 mb-4">Get the latest prep strategies and note updates.</p>
            <div className="flex gap-2">
              <input type="email" placeholder="Email address" className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-primary/20" />
              <button className="bg-primary text-white p-2 rounded-lg hover:bg-teal-700 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>
        </div>
        
        <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-400">
          <p>© {new Date().getFullYear()} NotesBazaar. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-primary">Facebook</a>
            <a href="#" className="hover:text-primary">Twitter</a>
            <a href="#" className="hover:text-primary">Telegram</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
