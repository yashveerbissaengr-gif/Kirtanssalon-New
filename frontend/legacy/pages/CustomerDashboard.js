import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Calendar, User, LogOut, Ticket, Clock, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { AuthContext } from '../App';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const { user, logout, checkAuth } = useContext(AuthContext);
  const [tokens, setTokens] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState({ name: '', email: '', gender: '' });
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (user) {
      setProfile({ name: user.name || '', email: user.email || '', gender: user.gender || '' });
      fetchTokens();
    }
  }, [user]);

  const fetchTokens = async () => {
    try {
      const res = await axios.get(`${API}/tokens/my`, { headers });
      setTokens(res.data);
    } catch (e) { console.error(e); }
  };

  const updateProfile = async () => {
    try {
      await axios.put(`${API}/auth/profile`, profile, { headers });
      toast.success('Profile updated');
      setEditMode(false);
      checkAuth();
    } catch { toast.error('Failed to update'); }
  };

  const getStatusColor = (status) => {
    const map = { waiting: 'bg-blue-100 text-blue-700', in_progress: 'bg-yellow-100 text-yellow-700', completed: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' };
    return map[status] || 'bg-gray-100 text-gray-700';
  };

  const getPaymentColor = (status) => status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700';

  const upcomingTokens = tokens.filter(t => t.payment_status === 'paid' && t.service_status === 'waiting');
  const completedTokens = tokens.filter(t => t.service_status === 'completed');

  return (
    <div className="min-h-screen bg-[#F9F5EF] py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Button data-testid="back-home-btn" variant="ghost" onClick={() => navigate('/')} className="mb-4 text-[#636E72] hover:text-[#008F53]">
            <ArrowLeft className="mr-2 h-4 w-4" /> Home
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold font-[Playfair_Display] text-[#2D3436]">My Account</h1>
              <p className="text-sm text-[#636E72]">Welcome, {user?.name}</p>
            </div>
            <Button data-testid="logout-btn" variant="outline" onClick={() => { logout(); navigate('/'); }} className="rounded-full border-red-300 text-red-500 hover:bg-red-50">
              <LogOut className="mr-2 h-4 w-4" /> Logout
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bento-card p-5 cursor-pointer hover:border-[#008F53]" onClick={() => navigate('/book')}>
            <Ticket className="h-7 w-7 text-[#008F53] mb-2" />
            <p className="text-lg font-semibold">{upcomingTokens.length}</p>
            <p className="text-xs text-[#636E72]">Active Tokens</p>
          </div>
          <div className="bento-card p-5">
            <Calendar className="h-7 w-7 text-[#008F53] mb-2" />
            <p className="text-lg font-semibold">{completedTokens.length}</p>
            <p className="text-xs text-[#636E72]">Completed Visits</p>
          </div>
          <div className="bento-card p-5 cursor-pointer hover:border-[#008F53]" onClick={() => navigate('/book')}>
            <Leaf className="h-7 w-7 text-[#008F53] mb-2" />
            <p className="text-lg font-semibold">Book Now</p>
            <p className="text-xs text-[#636E72]">Get your next token</p>
          </div>
        </div>

        <Tabs defaultValue="tokens" className="w-full">
          <TabsList data-testid="customer-tabs" className="grid w-full grid-cols-2 bg-white rounded-full p-1 border border-[#EDE7DD]">
            <TabsTrigger value="tokens" className="rounded-full data-[state=active]:bg-[#008F53] data-[state=active]:text-white">My Tokens</TabsTrigger>
            <TabsTrigger value="profile" className="rounded-full data-[state=active]:bg-[#008F53] data-[state=active]:text-white">Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="tokens" className="mt-6">
            <div className="bento-card p-6">
              <h2 className="text-lg font-semibold font-[Playfair_Display] mb-4">Token History</h2>
              {tokens.length === 0 ? (
                <div className="text-center py-12">
                  <Ticket className="h-12 w-12 text-[#DDD] mx-auto mb-3" />
                  <p className="text-[#636E72] mb-4">No tokens yet</p>
                  <Button onClick={() => navigate('/book')} className="bg-[#008F53] hover:bg-[#006B3F] text-white rounded-full">Book Your First Token</Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {tokens.map(t => (
                    <div key={t.id} data-testid={`token-card-${t.id}`} className="p-4 rounded-xl border border-[#EDE7DD] hover:border-[#008F53]/20 transition-all">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="text-lg font-bold text-[#2D3436] font-[Playfair_Display]">{t.token_number}</span>
                          <span className="ml-2 text-xs text-[#636E72]">{t.date}</span>
                        </div>
                        <div className="flex gap-1">
                          <Badge className={getPaymentColor(t.payment_status)}>{t.payment_status}</Badge>
                          <Badge className={getStatusColor(t.service_status)}>{t.service_status}</Badge>
                        </div>
                      </div>
                      <p className="text-sm text-[#636E72]">{t.service_names?.join(', ')}</p>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-xs text-[#636E72]">Barber: {t.barber_name || 'Any'}</span>
                        <span className="font-semibold text-[#008F53]">Rs.{t.total_price + t.token_fee}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <div className="bento-card p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold font-[Playfair_Display]">Profile</h2>
                <Button variant="outline" onClick={() => editMode ? updateProfile() : setEditMode(true)}
                  className="rounded-full border-[#008F53] text-[#008F53] hover:bg-[#008F53] hover:text-white text-sm">
                  {editMode ? 'Save' : 'Edit'}
                </Button>
              </div>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm text-[#636E72]">Name</Label>
                  <Input value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} disabled={!editMode}
                    className="rounded-xl border-[#EDE7DD] focus:border-[#008F53] mt-1" />
                </div>
                <div>
                  <Label className="text-sm text-[#636E72]">Phone</Label>
                  <Input value={user?.phone || ''} disabled className="rounded-xl bg-[#F7F7F7] border-[#EDE7DD] mt-1" />
                  <p className="text-xs text-[#636E72] mt-1">Phone cannot be changed</p>
                </div>
                <div>
                  <Label className="text-sm text-[#636E72]">Email</Label>
                  <Input value={profile.email} onChange={(e) => setProfile({...profile, email: e.target.value})} disabled={!editMode}
                    className="rounded-xl border-[#EDE7DD] focus:border-[#008F53] mt-1" />
                </div>
                <div>
                  <Label className="text-sm text-[#636E72]">Gender</Label>
                  <div className="flex gap-2 mt-1">
                    {['Men', 'Women'].map(g => (
                      <button key={g} disabled={!editMode} onClick={() => setProfile({...profile, gender: g})}
                        className={`flex-1 py-2 rounded-xl text-sm font-medium border ${profile.gender === g ? 'bg-[#008F53] text-white border-[#008F53]' : 'border-[#EDE7DD] text-[#636E72]'} ${!editMode ? 'opacity-60' : ''}`}>
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
