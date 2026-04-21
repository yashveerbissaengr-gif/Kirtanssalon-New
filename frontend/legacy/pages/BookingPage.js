import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Check, ShoppingBag, CreditCard, Sparkles, User, CheckCircle2, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { AuthContext } from '../App';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function BookingPage() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [step, setStep] = useState(1);
  const [gender, setGender] = useState('Men');
  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedBarber, setSelectedBarber] = useState(null);
  const [bookingResult, setBookingResult] = useState(null);
  const [paymentResult, setPaymentResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API}/barbers`).then(r => setBarbers(r.data.filter(b => b.available))).catch(console.error);
  }, []);

  useEffect(() => {
    axios.get(`${API}/services?gender=${gender}`).then(r => setServices(r.data)).catch(console.error);
    setSelectedServices([]);
  }, [gender]);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const toggleService = (svc) => {
    setSelectedServices(prev =>
      prev.find(s => s.id === svc.id) ? prev.filter(s => s.id !== svc.id) : [...prev, svc]
    );
  };

  const tokenFee = gender === 'Men' ? 20 : 25;
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalTokenFee = selectedServices.length * tokenFee;
  const grandTotal = totalPrice + totalTokenFee;

  const handleBook = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API}/bookings`, {
        gender,
        service_ids: selectedServices.map(s => s.id),
        barber_id: selectedBarber?.id || null
      }, { headers });
      setBookingResult(res.data);
      setStep(5);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Booking failed');
    } finally { setLoading(false); }
  };

  const handlePay = async () => {
    if (!bookingResult) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/payments/fake`, { token_id: bookingResult.token_id }, { headers });
      setPaymentResult(res.data);
      setStep(6);
      toast.success('Payment successful!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Payment failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-brand-bone py-12 lg:py-24 px-8 relative">
      <div className="noise-overlay" />
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16 border-b border-brand-charcoal/10 pb-12">
          <div>
            <button onClick={() => step > 1 && step < 6 ? setStep(step - 1) : navigate('/')}
              className="group mb-6 flex items-center gap-2 text-brand-charcoal/40 hover:text-brand-moss transition-colors uppercase tracking-widest text-[0.65rem] font-bold">
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> {step >= 6 ? 'EXIT RESERVATION' : 'PREVIOUS STEP'}
            </button>
            <h1 className="text-5xl lg:text-7xl font-serif-premium text-brand-charcoal">RESERVATION</h1>
          </div>
          <div className="text-right">
             <p className="text-[0.65rem] font-bold tracking-[0.3em] text-brand-moss uppercase mb-2">Step {step} of 6</p>
             <p className="text-sm font-serif-premium italic text-brand-charcoal/60 lowercase">{['identifying gender', 'selecting craft', 'reviewing selection', 'choosing artisan', 'finalizing tribute', 'confirmed'][step-1]}</p>
          </div>
        </div>

        {/* Step 1: Gender */}
        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {['Men', 'Women'].map(g => (
              <div key={g} 
                onClick={() => { setGender(g); setStep(2); }}
                className="group cursor-pointer bg-white p-16 border border-brand-charcoal/5 relative overflow-hidden transition-all hover:bg-brand-charcoal">
                <div className="absolute top-0 right-0 w-2 h-full bg-brand-moss transform translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
                <div className="text-6xl mb-12 group-hover:scale-110 transition-transform duration-500">{g === 'Men' ? '🧔' : '💇‍♀️'}</div>
                <h2 className="text-4xl font-serif-premium text-brand-charcoal group-hover:text-brand-bone mb-2">{g.toUpperCase()}</h2>
                <p className="text-[0.65rem] font-bold tracking-widest text-brand-charcoal/40 group-hover:text-brand-bone/40 uppercase">TOKEN FEE: ₹{g === 'Men' ? 20 : 25}/SVC</p>
              </div>
            ))}
          </div>
        )}

        {/* Step 2: Services */}
        {step === 2 && (
          <div className="space-y-8 animate-in fade-in duration-700">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {services.map(svc => {
                  const isSelected = selectedServices.find(s => s.id === svc.id);
                  return (
                    <div key={svc.id} 
                      onClick={() => toggleService(svc)}
                      className={`p-10 border transition-all duration-500 cursor-pointer ${isSelected ? 'bg-brand-charcoal border-brand-charcoal' : 'bg-white border-brand-charcoal/5 hover:border-brand-moss/30'}`}>
                      <div className="flex justify-between items-start mb-6">
                        <span className={`text-[0.6rem] font-bold tracking-widest uppercase ${isSelected ? 'text-brand-moss' : 'text-brand-charcoal/30'}`}>{svc.category}</span>
                        <span className={`text-xl font-serif-premium ${isSelected ? 'text-brand-bone' : 'text-brand-charcoal'}`}>₹{svc.price}</span>
                      </div>
                      <h3 className={`text-2xl font-serif-premium mb-2 ${isSelected ? 'text-brand-bone' : 'text-brand-charcoal'}`}>{svc.name}</h3>
                      <p className={`text-xs ${isSelected ? 'text-brand-bone/50' : 'text-brand-charcoal/40'} mb-6`}>{svc.duration} MIN</p>
                      <div className={`w-full h-0.5 transition-all duration-500 ${isSelected ? 'bg-brand-moss w-full' : 'bg-brand-charcoal/5 w-0 group-hover:w-1/2'}`} />
                    </div>
                  );
                })}
             </div>
             {selectedServices.length > 0 && (
                <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50">
                   <Button onClick={() => setStep(3)} className="bg-brand-moss text-white rounded-none px-12 h-16 shadow-2xl font-bold tracking-widest">
                     CONTINUE TO SUMMARY ({selectedServices.length})
                   </Button>
                </div>
             )}
          </div>
        )}

        {/* Step 3: Cart */}
        {step === 3 && (
          <div className="max-w-2xl mx-auto space-y-12 animate-in fade-in duration-700">
             <div className="bg-white p-12 border border-brand-charcoal/5">
                <h2 className="text-3xl font-serif-premium mb-10 text-brand-charcoal">SUMMARY</h2>
                <div className="space-y-6 mb-12">
                   {selectedServices.map(svc => (
                      <div key={svc.id} className="flex justify-between items-end border-b border-brand-charcoal/5 pb-4">
                         <div>
                            <p className="text-sm font-bold tracking-widest text-brand-charcoal">{svc.name.toUpperCase()}</p>
                            <p className="text-[10px] text-brand-charcoal/40 uppercase tracking-[0.2em]">{svc.duration} MIN</p>
                         </div>
                         <span className="text-lg font-serif-premium">₹{svc.price}</span>
                      </div>
                   ))}
                </div>
                <div className="space-y-4 pt-4 border-t-2 border-brand-charcoal">
                   <div className="flex justify-between text-xs font-bold tracking-widest text-brand-charcoal/40 uppercase">
                      <span>Service Total</span>
                      <span>₹{totalPrice}</span>
                   </div>
                   <div className="flex justify-between text-xs font-bold tracking-widest text-brand-charcoal/40 uppercase">
                      <span>Token Contribution</span>
                      <span>₹{totalTokenFee}</span>
                   </div>
                   <div className="flex justify-between items-center pt-4 border-t border-brand-charcoal/5">
                      <span className="text-2xl font-serif-premium text-brand-charcoal">TOTAL TRIBUTE</span>
                      <span className="text-4xl font-serif-premium text-brand-moss">₹{grandTotal}</span>
                   </div>
                </div>
                <Button onClick={() => setStep(4)} className="w-full mt-12 bg-brand-charcoal hover:bg-brand-moss text-white rounded-none h-16 font-bold tracking-widest transition-all">
                  CHOOSE YOUR ARTISAN
                </Button>
             </div>
          </div>
        )}

        {/* Step 4: Barber */}
        {step === 4 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in duration-700">
             <div onClick={() => { setSelectedBarber(null); handleBook(); }}
                className="group cursor-pointer bg-brand-charcoal/5 p-12 flex flex-col items-center justify-center text-center space-y-6 hover:bg-brand-charcoal transition-all">
                <Sparkles className="h-12 w-12 text-brand-moss" />
                <div>
                   <h3 className="text-2xl font-serif-premium group-hover:text-brand-bone">ANY ARTISAN</h3>
                   <p className="text-[10px] font-bold tracking-widest text-brand-charcoal/40 uppercase mt-2 group-hover:text-brand-bone/40">FASTEST SERVICE</p>
                </div>
             </div>
             {barbers.map(barber => (
               <div key={barber.id} onClick={() => { setSelectedBarber(barber); }}
                 className={`p-10 border transition-all duration-500 cursor-pointer ${selectedBarber?.id === barber.id ? 'bg-brand-charcoal border-brand-charcoal' : 'bg-white border-brand-charcoal/5 hover:border-brand-moss/30'}`}>
                 <img src={barber.photo_url || 'https://via.placeholder.com/48'} alt={barber.name} className="w-20 h-20 rounded-full object-cover mb-8 grayscale group-hover:grayscale-0 transition-all" />
                 <h3 className={`text-2xl font-serif-premium mb-2 ${selectedBarber?.id === barber.id ? 'text-brand-bone' : 'text-brand-charcoal'}`}>{barber.name}</h3>
                 <p className={`text-[10px] font-bold tracking-widest uppercase mb-6 ${selectedBarber?.id === barber.id ? 'text-brand-moss' : 'text-brand-charcoal/30'}`}>{barber.rating} RATING</p>
                 {selectedBarber?.id === barber.id && (
                    <Button onClick={handleBook} disabled={loading} className="w-full bg-brand-moss text-white rounded-none h-12 text-[10px] font-bold tracking-widest">
                       {loading ? 'BOOKING...' : 'CONFIRM SELECTION'}
                    </Button>
                 )}
               </div>
             ))}
          </div>
        )}

        {/* Step 5: Payment */}
        {step === 5 && bookingResult && (
          <div className="max-w-2xl mx-auto animate-in fade-in duration-700">
             <div className="bg-brand-charcoal p-16 text-brand-bone relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-moss/10 rounded-full blur-3xl" />
                <h2 className="text-4xl font-serif-premium mb-12">FINALIZING TRIBUTE</h2>
                <div className="space-y-6 mb-12 opacity-60">
                   <div className="flex justify-between text-xs font-bold tracking-widest uppercase">
                      <span>Reservation ID</span>
                      <span>{bookingResult.token_number}</span>
                   </div>
                   <div className="flex justify-between text-xs font-bold tracking-widest uppercase">
                      <span>Craft</span>
                      <span>{bookingResult.services?.join(' • ')}</span>
                   </div>
                   <div className="flex justify-between text-xs font-bold tracking-widest uppercase">
                      <span>Artisan</span>
                      <span>{bookingResult.barber}</span>
                   </div>
                </div>
                <div className="pt-8 border-t border-brand-bone/10 mb-12">
                   <div className="flex justify-between items-end">
                      <span className="text-brand-bone font-bold tracking-[0.4em] text-[0.65rem] uppercase mb-2">Total Amount</span>
                      <span className="text-6xl font-serif-premium text-brand-moss">₹{bookingResult.grand_total}</span>
                   </div>
                </div>
                <Button onClick={handlePay} disabled={loading} className="w-full bg-brand-bone text-brand-charcoal hover:bg-brand-moss hover:text-white rounded-none h-20 text-sm font-bold tracking-[0.4em] transition-all">
                  {loading ? 'PROCESSING...' : 'AUTHORIZE PAYMENT'}
                </Button>
             </div>
          </div>
        )}

        {/* Step 6: Token */}
        {step === 6 && paymentResult && (
          <div className="max-w-4xl mx-auto text-center animate-in zoom-in duration-1000">
             <div className="mb-20">
                <div className="w-24 h-24 bg-brand-moss rounded-full flex items-center justify-center mx-auto mb-10 shadow-[0_0_50px_rgba(0,143,83,0.3)]">
                   <Check className="h-12 w-12 text-white" />
                </div>
                <h2 className="text-6xl lg:text-8xl font-serif-premium text-brand-charcoal mb-4">CONFIRMED.</h2>
                <p className="text-brand-charcoal/40 font-bold tracking-widest uppercase">Your identity token has been secured.</p>
             </div>
             
             <div className="bg-brand-charcoal text-brand-bone p-20 inline-block relative group">
                <div className="absolute inset-0 border border-brand-moss m-4 opacity-50" />
                <p className="text-[0.65rem] font-bold tracking-[0.5em] text-brand-moss uppercase mb-6">TOKEN NO.</p>
                <p className="text-[8rem] lg:text-[12rem] font-serif-premium leading-none text-white">{paymentResult.token_number}</p>
             </div>
             
             <div className="mt-20 flex flex-wrap justify-center gap-8">
                <button onClick={() => navigate('/my-account')} className="text-brand-charcoal font-bold tracking-widest text-xs hover:text-brand-moss transition-colors uppercase">
                   View Dashboard &rarr;
                </button>
                <button onClick={() => { setStep(1); setSelectedServices([]); setSelectedBarber(null); setBookingResult(null); setPaymentResult(null); }}
                  className="text-brand-moss font-bold tracking-widest text-xs hover:text-brand-charcoal transition-colors uppercase border-b border-brand-moss pb-2">
                   Reserve Another Slot
                </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}

