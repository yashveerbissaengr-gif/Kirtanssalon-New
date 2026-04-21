import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Leaf, Phone, Lock, ArrowLeft, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { AuthContext } from '../App';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ phone: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API}/auth/login`, formData);
      login(res.data.token, res.data.customer);
      toast.success('Welcome back!');
      navigate('/book');
    } catch (error) {
      const d = error.response?.data?.detail;
      toast.error(typeof d === 'string' ? d : 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-brand-bone flex items-center justify-center py-12 px-4 relative overflow-hidden">
      <div className="noise-overlay" />
      <div className="w-full max-w-md relative z-10">
        <button onClick={() => navigate('/')} className="group mb-8 flex items-center gap-2 text-brand-charcoal/40 hover:text-brand-moss transition-colors uppercase tracking-widest text-[0.65rem] font-bold">
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to Home
        </button>
        
        <div className="bg-white p-12 border border-brand-charcoal/5 shadow-2xl relative">
          <div className="absolute top-0 right-0 w-2 h-full bg-brand-moss" />
          
          <div className="text-center mb-10">
            <h1 className="text-5xl font-serif-premium text-brand-charcoal mb-4">Sign In</h1>
            <p className="text-xs font-bold tracking-[0.2em] text-brand-charcoal/40 uppercase">Access Your Sanctuary</p>
          </div>

          <form onSubmit={handleSubmit} data-testid="login-form" className="space-y-8">
            <div className="space-y-2">
              <Label className="text-[0.65rem] font-bold tracking-widest uppercase text-brand-charcoal/40">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-moss" />
                <Input data-testid="phone-input" type="tel" placeholder="9876543210" value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10)})}
                  required pattern="[0-9]{10}" maxLength="10"
                  className="pl-8 rounded-none border-t-0 border-x-0 border-b border-brand-charcoal/10 focus:border-brand-moss focus:ring-0 bg-transparent h-12 text-sm tracking-widest" />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-[0.65rem] font-bold tracking-widest uppercase text-brand-charcoal/40">Password</Label>
              <div className="relative">
                <Lock className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-moss" />
                <Input data-testid="password-input" type="password" placeholder="••••••••" value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})} required
                  className="pl-8 rounded-none border-t-0 border-x-0 border-b border-brand-charcoal/10 focus:border-brand-moss focus:ring-0 bg-transparent h-12 text-sm" />
              </div>
            </div>

            <Button data-testid="login-submit-btn" type="submit" disabled={loading}
              className="w-full bg-brand-charcoal hover:bg-brand-moss text-white rounded-none py-8 text-xs font-bold tracking-widest transition-all">
              {loading ? 'AUTHENTICATING...' : 'LOGIN TO ACCOUNT'}
            </Button>
          </form>

          <div className="mt-12 text-center pt-8 border-t border-brand-charcoal/5">
            <p className="text-[0.65rem] font-bold tracking-widest text-brand-charcoal/30 uppercase">
              New to Kirtan's? <Link to="/signup" className="text-brand-moss ml-2 hover:underline decoration-brand-moss/30 underline-offset-4">Create Sanctuary Account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

