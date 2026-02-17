
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, PaymentMode, Note, SiteSettings } from '../types';
import { supabase, verifyAndGetDownloadLink } from '../supabaseClient';
import emailjs from '@emailjs/browser';

interface ProductDetailProps {
  user: User | null;
}

declare global {
  interface Window {
    Razorpay: any;
    paypal: any;
  }
}

const ProductDetail: React.FC<ProductDetailProps> = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const paypalRef = useRef<HTMLDivElement>(null);
  const [paypalLoaded, setPaypalLoaded] = useState(false);

  useEffect(() => {
    fetchProductAndSettings();
  }, [id]);

  useEffect(() => {
    // Render PayPal buttons once script is loaded and container is present
    if (paypalLoaded && settings?.enable_paypal && paypalRef.current && window.paypal) {
        paypalRef.current.innerHTML = "";
        
        try {
          window.paypal.Buttons({
              createOrder: (_data: any, actions: any) => {
                  return actions.order.create({
                      purchase_units: [{
                          description: product?.title,
                          amount: {
                              value: product?.price.toString()
                          }
                      }]
                  });
              },
              onApprove: async (_data: any, actions: any) => {
                  const order = await actions.order.capture();
                  await handlePaymentSuccess(order.id, 'paypal');
              },
              onError: (err: any) => {
                  console.error('PayPal Error:', err);
                  alert("PayPal payment failed. Please try again.");
              }
          }).render(paypalRef.current);
        } catch (e) {
          console.error("Error rendering PayPal buttons:", e);
        }
    }
  }, [paypalLoaded, settings, product]);

  const fetchProductAndSettings = async () => {
    if (!id) return;
    try {
      // Fetch Product
      const { data: productData, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();
      
      if (productError) throw productError;

      // Fetch Settings
      try {
        const { data: settingsData } = await supabase.from('settings').select('*').single();
        if (settingsData) {
          setSettings(settingsData);
          // Load PayPal Script if enabled
          if (settingsData.enable_paypal && settingsData.paypal_client_id) {
            loadPaypalScript(settingsData.paypal_client_id);
          }
        }
      } catch (e) {
        console.warn("Failed to fetch settings, using defaults.", e);
      }

      setProduct({
        id: productData.id,
        title: productData.title,
        category: productData.category,
        examType: productData.exam_type,
        description: productData.description,
        price: productData.price,
        originalPrice: productData.original_price,
        previewImages: productData.preview_images || [],
        fileUrl: productData.file_url,
        rating: productData.rating,
        reviewsCount: productData.reviews_count,
        isBestseller: productData.is_bestseller,
        studentsBought: productData.students_bought
      });
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadPaypalScript = (clientId: string) => {
      if (document.getElementById('paypal-sdk')) {
          setPaypalLoaded(true);
          return;
      }
      const script = document.createElement('script');
      script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=USD`; 
      script.id = 'paypal-sdk';
      script.onload = () => setPaypalLoaded(true);
      script.onerror = () => console.error("PayPal SDK failed to load.");
      document.body.appendChild(script);
  };

  const handleSecureDownload = async () => {
    if (!product || !user) return;
    setDownloading(true);
    try {
      const url = await verifyAndGetDownloadLink(product.id, user.email);
      window.open(url, '_blank');
    } catch (err: any) {
      alert(err.message || "Download verification failed.");
    } finally {
      setDownloading(false);
    }
  };

  const handlePaymentSuccess = async (paymentId: string, provider: 'razorpay' | 'paypal') => {
    if (!product) return;
    setProcessing(true);
    
    const userEmail = user?.email || 'guest@example.com';
    const userName = user?.displayName || 'Aspirant';

    // 1. Record in Database
    const { error } = await supabase
      .from('orders')
      .insert([
        {
          user_email: userEmail,
          amount: product.price,
          status: 'paid',
          product_id: product.id,
          payment_id: paymentId
        }
      ]);

    if (error) {
      console.error('DB Error:', error);
    }

    // 2. Send Email via EmailJS
    if (settings?.emailjs_service_id && settings?.emailjs_template_id && settings?.emailjs_public_key) {
        try {
            await emailjs.send(
                settings.emailjs_service_id,
                settings.emailjs_template_id,
                {
                    to_email: userEmail,
                    to_name: userName,
                    product_name: product.title,
                    download_link: product.fileUrl, // Note: Email link might remain standard unless we generate a long-lived signed URL
                    order_id: paymentId,
                    amount: product.price
                },
                settings.emailjs_public_key
            );
        } catch (e) {
            console.error("Email send failed:", e);
        }
    }

    navigate('/thank-you', { state: { product } });
  };

  const handleRazorpayPayment = async () => {
    if (!product || !settings?.razorpay_key) return;
    
    if (!window.Razorpay) {
      alert("Razorpay SDK not loaded. Please check your internet connection.");
      return;
    }

    setProcessing(true);

    const options = {
      key: settings.razorpay_key,
      amount: product.price * 100, // Amount in paise
      currency: "INR",
      name: "NotesBazaar",
      description: `Purchase: ${product.title}`,
      image: "https://via.placeholder.com/150", 
      handler: async function (response: any) {
        await handlePaymentSuccess(response.razorpay_payment_id, 'razorpay');
      },
      prefill: {
        name: user?.displayName || "",
        email: user?.email || "",
        contact: ""
      },
      theme: {
        color: "#0D9488"
      },
      modal: {
        ondismiss: function() {
            setProcessing(false);
        }
      }
    };

    const rzp1 = new window.Razorpay(options);
    rzp1.open();
    rzp1.on('payment.failed', function (response: any){
        setProcessing(false);
        alert(response.error.description);
    });
  };

  const initPayment = async (mode: PaymentMode) => {
    if (!user) {
      alert("Please login to purchase.");
      navigate('/login');
      return;
    }
    if (mode === PaymentMode.RAZORPAY) {
        await handleRazorpayPayment();
    }
  };

  const isPurchased = user?.purchasedNotes.includes(id || '');

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading product...</div>;
  if (!product) return <div className="min-h-screen flex items-center justify-center">Product not found.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
      <div className="flex flex-col gap-8">
        {/* Header */}
        <div className="relative bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
          <div className="absolute top-4 right-4 z-10 bg-orange-500 text-white px-3 py-1 rounded-md text-xs font-bold shadow-md">
            {product.studentsBought} Students Buy
          </div>
          <div className="bg-slate-50 p-6 md:p-12 text-center border-b border-slate-100">
             <h1 className="text-2xl md:text-3xl font-bold text-slate-800 font-heading uppercase">{product.title}</h1>
             <p className="text-slate-500 font-medium">{product.category} | {product.description}</p>
          </div>
          <div className="p-6 md:p-8 bg-white space-y-4 max-w-lg mx-auto w-full">
            {isPurchased ? (
               <button 
               onClick={handleSecureDownload}
               disabled={downloading}
               className="w-full bg-green-600 text-white py-4 rounded-md font-bold text-lg hover:bg-green-700 transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-70"
             >
               {downloading ? 'Generating Secure Link...' : 'Download PDF'}
             </button>
            ) : (
             <div className="space-y-4">
               {/* Razorpay Button */}
               {settings?.enable_razorpay && (
                   <button 
                    onClick={() => initPayment(PaymentMode.RAZORPAY)}
                    disabled={processing}
                    className="w-full bg-[#3b71ca] text-white py-4 rounded-md font-bold text-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                  >
                    {processing ? 'Processing...' : `Pay ₹${product.price} via Razorpay`}
                  </button>
               )}

               {/* PayPal Container */}
               {settings?.enable_paypal && (
                 <div className="w-full">
                    {paypalLoaded ? (
                         <div ref={paypalRef} className="flex justify-center z-0 relative"></div>
                    ) : (
                        <div className="text-center text-sm text-slate-400">Loading PayPal...</div>
                    )}
                 </div>
               )}

               {!settings?.enable_razorpay && !settings?.enable_paypal && (
                   <p className="text-red-500 text-center font-bold">No payment methods configured.</p>
               )}
             </div>
            )}
            <div className="text-center text-xs text-slate-400">
              Secured Payments. PDF link emailed instantly.
            </div>
          </div>
        </div>

        {/* Notes Preview Logic */}
        <div id="notes-content" className="space-y-6">
           <div className="flex border-b border-slate-200">
            <button className={`px-6 py-3 font-bold border-b-2 border-primary text-primary`}>Preview</button>
           </div>
           <div className="relative bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm min-h-[500px]">
             <div className="flex flex-col">
               {product.previewImages && product.previewImages.length > 0 ? product.previewImages.map((img, i) => (
                 <div key={i} className="w-full relative bg-white border-b border-slate-100 p-4 md:p-8">
                    <img 
                      src={img} 
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x1000?text=Preview+Image+Unavailable';
                      }}
                      className="w-full h-auto shadow-md" 
                      alt={`Page ${i+1}`} 
                    />
                 </div>
               )) : (
                 <div className="p-10 text-center text-slate-400">No preview images available.</div>
               )}
               {!isPurchased && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-20 flex items-center justify-center p-6">
                    <div className="bg-white rounded-[24px] p-10 max-w-sm w-full text-center shadow-2xl">
                      <h3 className="text-3xl font-bold text-slate-900 mb-2 font-heading">Unlock Full Notes</h3>
                      <p className="text-slate-500 mb-8 font-medium">Affordable handwritten notes.</p>
                      <button 
                        onClick={() => initPayment(PaymentMode.RAZORPAY)}
                        className="w-full bg-[#3b71ca] text-white py-4 rounded-md font-bold text-lg hover:bg-blue-700 transition-all shadow-lg"
                      >
                        Buy @{product.price} Only
                      </button>
                    </div>
                  </div>
               )}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
