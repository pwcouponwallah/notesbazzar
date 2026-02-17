
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ExamType, Note } from '../types';
import { supabase } from '../supabaseClient';

// Extracted ProductCard for better state management of images
const ProductCard: React.FC<{ note: Note }> = ({ note }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  
  // Use second image for hover if available, otherwise stay on first
  const displayImage = isHovered && note.previewImages[1] ? note.previewImages[1] : (note.previewImages[0] || 'https://via.placeholder.com/400x500');

  return (
    <div 
      className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-xl transition-all group flex flex-col h-full relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="absolute top-7 right-7 z-10 bg-orange-500 text-white px-2 py-0.5 rounded text-[10px] font-bold shadow-sm">
        {note.studentsBought || '0'} Buy
      </div>
      
      <div className="relative aspect-[3/4] bg-slate-100 rounded-xl mb-4 overflow-hidden shadow-inner">
        {/* Skeleton Loader */}
        {!imgLoaded && (
          <div className="absolute inset-0 bg-slate-200 animate-pulse z-0"></div>
        )}
        
        <img 
          src={displayImage}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x500?text=Notes+Bazaar';
            setImgLoaded(true);
          }}
          className={`w-full h-full object-cover transition-transform duration-700 z-10 relative ${isHovered ? 'scale-110' : 'scale-100'} ${imgLoaded ? 'opacity-100' : 'opacity-0'}`} 
          alt={note.title} 
        />
        
        {note.isBestseller && (
          <span className="absolute top-3 left-3 bg-accent text-white px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider z-20">Topper Choice</span>
        )}
      </div>

      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-500 rounded uppercase tracking-wide">{note.examType}</span>
        </div>
        <h3 className="font-bold text-slate-800 mb-2 leading-snug group-hover:text-primary transition-colors text-lg">{note.title}</h3>
        <p className="text-xs text-slate-400 mb-4 line-clamp-1">{note.category} | {note.description}</p>
      </div>
      
      <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
        <span className="text-2xl font-bold text-slate-900">₹{note.price}</span>
        <Link to={`/product/${note.id}`} className="px-5 py-2.5 bg-[#3b71ca] text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-all shadow-md">
          Buy Now
        </Link>
      </div>
    </div>
  );
};

const Shop: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialExam = searchParams.get('exam') as ExamType || ExamType.ALL;
  
  const [activeExam, setActiveExam] = useState<ExamType>(initialExam);
  const [searchQuery, setSearchQuery] = useState('');
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*');
      
      if (error) throw error;

      // Map DB columns (snake_case) to TypeScript interface (camelCase)
      const mappedNotes: Note[] = data.map((item: any) => ({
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

      setNotes(mappedNotes);
    } catch (err) {
      console.error('Error fetching notes:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredNotes = notes.filter(n => 
    (activeExam === ExamType.ALL || n.examType === activeExam) &&
    n.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 space-y-8">
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4 font-heading">Exam Type</h3>
            <div className="space-y-2">
              {[ExamType.ALL, ExamType.SSC, ExamType.BANKING, ExamType.UPSC, ExamType.RAILWAYS].map(exam => (
                <button
                  key={exam}
                  onClick={() => setActiveExam(exam)}
                  className={`w-full text-left px-4 py-2 rounded-lg transition-colors flex justify-between items-center font-medium ${activeExam === exam ? 'bg-primary text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                >
                  {exam}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
             <h4 className="font-bold text-blue-900 mb-2">Need Help?</h4>
             <p className="text-xs text-blue-600 mb-4 leading-relaxed">Confused which notes are best for you? Chat with our experts.</p>
             <button className="w-full bg-blue-600 text-white py-2 rounded-lg text-xs font-bold shadow-md">Chat on WhatsApp</button>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1 space-y-8">
          {/* Header & Search */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <h1 className="text-3xl font-bold text-slate-900 font-heading">
              {activeExam === ExamType.ALL ? 'All Notes' : `${activeExam} Notes`}
            </h1>
            <div className="relative w-full sm:w-80">
              <input 
                type="text" 
                placeholder="Search notes..." 
                className="w-full bg-white border border-slate-200 rounded-full px-5 py-2.5 pl-12 focus:outline-none focus:ring-2 focus:ring-primary/20"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <svg className="w-5 h-5 text-slate-400 absolute left-4 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3].map(i => (
                <div key={i} className="bg-slate-100 h-96 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNotes.length > 0 ? filteredNotes.map(note => (
                <ProductCard key={note.id} note={note} />
              )) : (
                <div className="col-span-full py-20 text-center bg-white rounded-[40px] border border-slate-100">
                  <p className="text-xl text-slate-400">No notes found matching your criteria.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
