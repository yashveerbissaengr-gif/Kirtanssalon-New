import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Star, Leaf, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function FeedbackPage() {
  const navigate = useNavigate();
  const [barbers, setBarbers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    customer_name: '', customer_phone: '', barber_id: '', rating: 5, comment: ''
  });

  useEffect(() => {
    axios.get(`${API}/barbers`).then(r => setBarbers(r.data)).catch(console.error);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.comment.trim()) { toast.error('Please enter your feedback'); return; }
    setLoading(true);
    try {
      const data = { ...form, barber_id: form.barber_id || null, service_ids: [] };
      await axios.post(`${API}/feedback`, data);
      toast.success('Thank you for your feedback!');
      setForm({ customer_name: '', customer_phone: '', barber_id: '', rating: 5, comment: '' });
    } catch { toast.error('Failed to submit'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#F9F5EF] py-8 px-4">
      <div className="max-w-lg mx-auto">
        <Button data-testid="feedback-back-btn" variant="ghost" onClick={() => navigate('/')} className="mb-6 text-[#636E72] hover:text-[#008F53]">
          <ArrowLeft className="mr-2 h-4 w-4" /> Home
        </Button>

        <div className="bento-card p-8">
          <div className="text-center mb-8">
            <Leaf className="h-10 w-10 text-[#008F53] mx-auto mb-3" />
            <h1 className="text-3xl font-bold font-[Playfair_Display] text-[#2D3436] mb-1">Share Feedback</h1>
            <p className="text-sm text-[#636E72]">Help us improve at Kirtan's Salon</p>
          </div>

          <form onSubmit={handleSubmit} data-testid="feedback-form" className="space-y-5">
            <div>
              <Label className="text-sm text-[#636E72]">Your Name</Label>
              <Input data-testid="feedback-name" placeholder="Name" value={form.customer_name}
                onChange={(e) => setForm({...form, customer_name: e.target.value})} required
                className="mt-1 rounded-xl border-[#EDE7DD] focus:border-[#008F53]" />
            </div>
            <div>
              <Label className="text-sm text-[#636E72]">Phone Number</Label>
              <Input data-testid="feedback-phone" type="tel" placeholder="9876543210" value={form.customer_phone}
                onChange={(e) => setForm({...form, customer_phone: e.target.value.replace(/\D/g, '').slice(0, 10)})}
                className="mt-1 rounded-xl border-[#EDE7DD] focus:border-[#008F53]" />
            </div>
            <div>
              <Label className="text-sm text-[#636E72]">Select Barber (Optional)</Label>
              <select data-testid="feedback-barber" value={form.barber_id}
                onChange={(e) => setForm({...form, barber_id: e.target.value})}
                className="w-full mt-1 px-3 py-2.5 rounded-xl border border-[#EDE7DD] focus:border-[#008F53] focus:outline-none text-sm bg-white">
                <option value="">Choose barber</option>
                {barbers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-sm text-[#636E72]">Rating</Label>
              <div className="flex gap-2 mt-2" data-testid="rating-stars">
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" data-testid={`star-${n}`} onClick={() => setForm({...form, rating: n})}>
                    <Star className={`h-8 w-8 cursor-pointer transition-colors ${n <= form.rating ? 'fill-[#008F53] text-[#008F53]' : 'text-gray-300 hover:text-[#008F53]/50'}`} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-sm text-[#636E72]">Your Feedback</Label>
              <Textarea data-testid="feedback-comment" placeholder="Tell us about your experience..." value={form.comment}
                onChange={(e) => setForm({...form, comment: e.target.value})} required rows={4}
                className="mt-1 rounded-xl border-[#EDE7DD] focus:border-[#008F53] resize-none" />
            </div>
            <Button data-testid="feedback-submit-btn" type="submit" disabled={loading}
              className="w-full bg-[#008F53] hover:bg-[#006B3F] text-white rounded-full py-6 text-base">
              <Send className="mr-2 h-4 w-4" /> {loading ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
