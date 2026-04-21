import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Leaf, User, Phone, Lock, Mail, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { AuthContext } from '../App';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function SignupPage() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', password: '', confirmPassword: '', gender: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (formData.phone.length !== 10) { toast.error('Enter a valid 10-digit phone number'); return; }
    setLoading(true);
    try {
      const { confirmPassword, ...data } = formData;
      if (!data.email) delete data.email;
      if (!data.gender) delete data.gender;
      const res = await axios.post(`${API}/auth/signup`, data);
      login(res.data.token, res.data.customer);
      toast.success('Account created!');
      navigate('/book');
    } catch (error) {
      const d = error.response?.data?.detail;
      toast.error(typeof d === 'string' ? d : 'Signup failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#F9F5EF] flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <Button data-testid="back-to-home" variant="ghost" onClick={() => navigate('/')} className="mb-6 text-[#636E72] hover:text-[#008F53]">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <div className="bento-card p-8">
          <div className="text-center mb-8">
            <Leaf className="h-10 w-10 text-[#008F53] mx-auto mb-3" />
            <h1 className="text-3xl font-bold font-[Playfair_Display] text-[#2D3436] mb-1">Join Us</h1>
            <p className="text-sm text-[#636E72]">Create your account at Kirtan's Salon</p>
          </div>
          <form onSubmit={handleSubmit} data-testid="signup-form" className="space-y-4">
            <div>
              <Label className="text-sm text-[#636E72]">Full Name *</Label>
              <div className="relative mt-1.5">
                <User className="absolute left-3 top-3 h-4 w-4 text-[#636E72]" />
                <Input data-testid="name-input" placeholder="Your name" value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})} required
                  className="pl-10 rounded-xl border-[#EDE7DD] focus:border-[#008F53] bg-white" />
              </div>
            </div>
            <div>
              <Label className="text-sm text-[#636E72]">Phone Number *</Label>
              <div className="relative mt-1.5">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-[#636E72]" />
                <Input data-testid="phone-input" type="tel" placeholder="9876543210" value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10)})}
                  required pattern="[0-9]{10}" maxLength="10"
                  className="pl-10 rounded-xl border-[#EDE7DD] focus:border-[#008F53] bg-white" />
              </div>
              <p className="text-xs text-[#636E72] mt-1">For SMS token confirmations</p>
            </div>
            <div>
              <Label className="text-sm text-[#636E72]">Email (Optional)</Label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-[#636E72]" />
                <Input data-testid="email-input" type="email" placeholder="you@email.com" value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="pl-10 rounded-xl border-[#EDE7DD] focus:border-[#008F53] bg-white" />
              </div>
            </div>
            {/* Gender */}
            <div>
              <Label className="text-sm text-[#636E72]">Gender (Optional)</Label>
              <div className="flex gap-2 mt-1.5">
                {['Men', 'Women'].map(g => (
                  <button key={g} type="button" data-testid={`signup-gender-${g.toLowerCase()}`}
                    onClick={() => setFormData({...formData, gender: g})}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all border ${formData.gender === g ? 'bg-[#008F53] text-white border-[#008F53]' : 'border-[#EDE7DD] text-[#636E72] hover:border-[#008F53]'}`}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-sm text-[#636E72]">Password *</Label>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-[#636E72]" />
                <Input data-testid="password-input" type="password" placeholder="Min 6 characters" value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})} required minLength="6"
                  className="pl-10 rounded-xl border-[#EDE7DD] focus:border-[#008F53] bg-white" />
              </div>
            </div>
            <div>
              <Label className="text-sm text-[#636E72]">Confirm Password *</Label>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-[#636E72]" />
                <Input data-testid="confirm-password-input" type="password" placeholder="Repeat password" value={formData.confirmPassword}
                  onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} required minLength="6"
                  className="pl-10 rounded-xl border-[#EDE7DD] focus:border-[#008F53] bg-white" />
              </div>
            </div>
            <Button data-testid="signup-submit-btn" type="submit" disabled={loading}
              className="w-full bg-[#008F53] hover:bg-[#009555] text-white rounded-full py-6 text-base font-medium mt-2">
              {loading ? 'Creating...' : 'Create Account'}
            </Button>
          </form>
          <div className="mt-6 text-center text-sm">
            <span className="text-[#636E72]">Already have an account? </span>
            <Link to="/login" className="text-[#008F53] font-medium hover:underline" data-testid="login-link">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
