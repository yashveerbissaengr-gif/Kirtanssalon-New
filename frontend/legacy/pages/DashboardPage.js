import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, BarChart3, Users, Ticket, IndianRupee, TrendingUp, Star, Check, X, Play, Lock, Phone as PhoneIcon, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { AuthContext } from '../App';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, login } = useContext(AuthContext);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loginForm, setLoginForm] = useState({ phone: '', password: '' });
  const [loginLoading, setLoginLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [tokens, setTokens] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [selectedBarber, setSelectedBarber] = useState(null);
  const [barberStats, setBarberStats] = useState(null);
  const [feedback, setFeedback] = useState([]);

  useEffect(() => {
    if (user?.role === 'admin') {
      setIsAdmin(true);
      loadDashboard();
    }
  }, [user]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const res = await axios.post(`${API}/auth/login`, loginForm);
      if (res.data.customer.role === 'admin') {
        login(res.data.token, res.data.customer);
        setIsAdmin(true);
        toast.success('Welcome, Admin!');
      } else {
        toast.error('Not an admin account');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally { setLoginLoading(false); }
  };

  const loadDashboard = async () => {
    try {
      const [statsRes, tokensRes, customersRes, barbersRes, fbRes] = await Promise.all([
        axios.get(`${API}/admin/stats`),
        axios.get(`${API}/tokens/queue`),
        axios.get(`${API}/admin/customers`),
        axios.get(`${API}/barbers`),
        axios.get(`${API}/feedback`)
      ]);
      setStats(statsRes.data);
      setTokens(tokensRes.data);
      setCustomers(customersRes.data);
      setBarbers(barbersRes.data);
      setFeedback(fbRes.data);
      if (barbersRes.data.length > 0) {
        setSelectedBarber(barbersRes.data[0]);
        loadBarberStats(barbersRes.data[0].id);
      }
    } catch (e) { console.error(e); }
  };

  const loadBarberStats = async (barberId) => {
    try {
      const res = await axios.get(`${API}/admin/barber-stats/${barberId}`);
      setBarberStats(res.data);
    } catch (e) { console.error(e); }
  };

  const updateTokenStatus = async (tokenId, status) => {
    try {
      await axios.put(`${API}/tokens/${tokenId}/status`, { status });
      toast.success(`Token ${status}`);
      loadDashboard();
    } catch { toast.error('Failed to update'); }
  };

  // Admin Login Gate
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F9F5EF] flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <Button variant="ghost" onClick={() => navigate('/')} className="mb-6 text-[#636E72] hover:text-[#008F53]">
            <ArrowLeft className="mr-2 h-4 w-4" /> Home
          </Button>
          <div className="bento-card p-8">
            <div className="text-center mb-6">
              <Lock className="h-10 w-10 text-[#008F53] mx-auto mb-3" />
              <h1 className="text-2xl font-bold font-[Playfair_Display]">Admin Access</h1>
              <p className="text-xs text-[#636E72] mt-1">Owner login required</p>
            </div>
            <form onSubmit={handleAdminLogin} data-testid="admin-login-form" className="space-y-4">
              <div>
                <Label className="text-sm text-[#636E72]">Phone</Label>
                <div className="relative mt-1">
                  <PhoneIcon className="absolute left-3 top-3 h-4 w-4 text-[#636E72]" />
                  <Input data-testid="admin-phone-input" type="tel" placeholder="Admin phone" value={loginForm.phone}
                    onChange={(e) => setLoginForm({...loginForm, phone: e.target.value.replace(/\D/g, '').slice(0, 10)})}
                    required className="pl-10 rounded-xl border-[#EDE7DD] focus:border-[#008F53]" />
                </div>
              </div>
              <div>
                <Label className="text-sm text-[#636E72]">Password</Label>
                <Input data-testid="admin-password-input" type="password" placeholder="Password" value={loginForm.password}
                  onChange={(e) => setLoginForm({...loginForm, password: e.target.value})} required
                  className="rounded-xl border-[#EDE7DD] focus:border-[#008F53]" />
              </div>
              <Button data-testid="admin-login-btn" type="submit" disabled={loginLoading}
                className="w-full bg-[#008F53] hover:bg-[#006B3F] text-white rounded-full py-5">
                {loginLoading ? 'Logging in...' : 'Login'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F5EF] py-6 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Button data-testid="dashboard-back-btn" variant="ghost" onClick={() => navigate('/')} className="mb-2 text-[#636E72] hover:text-[#008F53] -ml-3">
              <ArrowLeft className="mr-2 h-4 w-4" /> Home
            </Button>
            <h1 className="text-3xl font-bold font-[Playfair_Display] text-[#2D3436]">Command Center</h1>
            <p className="text-sm text-[#636E72]">Kirtan's Salon Owner Dashboard</p>
          </div>
          <div className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-[#008F53]" />
            <span className="text-sm font-medium text-[#2D3436]">{user?.name}</span>
          </div>
        </div>

        {/* KPI Tiles (Bento Grid) */}
        {stats && (
          <div data-testid="kpi-grid" className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bento-card p-5">
              <IndianRupee className="h-6 w-6 text-[#008F53] mb-2" />
              <p className="text-2xl font-bold font-[Playfair_Display]">Rs.{stats.total_revenue + stats.total_token_revenue}</p>
              <p className="text-xs text-[#636E72]">Total Revenue</p>
            </div>
            <div className="bento-card p-5">
              <TrendingUp className="h-6 w-6 text-[#008F53] mb-2" />
              <p className="text-2xl font-bold font-[Playfair_Display]">Rs.{stats.today_revenue + stats.today_token_revenue}</p>
              <p className="text-xs text-[#636E72]">Today's Revenue</p>
            </div>
            <div className="bento-card p-5">
              <Ticket className="h-6 w-6 text-[#008F53] mb-2" />
              <p className="text-2xl font-bold font-[Playfair_Display]">{stats.today_tokens}</p>
              <p className="text-xs text-[#636E72]">Today's Tokens</p>
            </div>
            <div className="bento-card p-5">
              <Users className="h-6 w-6 text-[#008F53] mb-2" />
              <p className="text-2xl font-bold font-[Playfair_Display]">{stats.total_customers}</p>
              <p className="text-xs text-[#636E72]">Total Customers</p>
            </div>
          </div>
        )}

        {/* Dashboard Tabs */}
        <Tabs defaultValue="queue" className="w-full">
          <TabsList data-testid="admin-tabs" className="flex flex-wrap bg-white rounded-full p-1 border border-[#EDE7DD] gap-1 mb-6">
            <TabsTrigger value="queue" className="rounded-full data-[state=active]:bg-[#008F53] data-[state=active]:text-white text-sm">Token Queue</TabsTrigger>
            <TabsTrigger value="analytics" className="rounded-full data-[state=active]:bg-[#008F53] data-[state=active]:text-white text-sm">Analytics</TabsTrigger>
            <TabsTrigger value="barbers" className="rounded-full data-[state=active]:bg-[#008F53] data-[state=active]:text-white text-sm">Barber Stats</TabsTrigger>
            <TabsTrigger value="crm" className="rounded-full data-[state=active]:bg-[#008F53] data-[state=active]:text-white text-sm">CRM</TabsTrigger>
            <TabsTrigger value="reviews" className="rounded-full data-[state=active]:bg-[#008F53] data-[state=active]:text-white text-sm">Reviews</TabsTrigger>
          </TabsList>

          {/* Token Queue */}
          <TabsContent value="queue">
            <div className="bento-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold font-[Playfair_Display]">Today's Token Queue</h2>
                <Badge className="bg-green-100 text-green-700">{tokens.length} active</Badge>
              </div>
              {tokens.length === 0 ? (
                <p className="text-center text-[#636E72] py-8">No tokens today</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Token</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Services</TableHead>
                        <TableHead>Barber</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tokens.map(t => (
                        <TableRow key={t.id} data-testid={`queue-row-${t.id}`}>
                          <TableCell className="font-bold">{t.token_number}</TableCell>
                          <TableCell>{t.customer_name}</TableCell>
                          <TableCell className="text-xs">{t.customer_phone}</TableCell>
                          <TableCell className="text-xs">{t.service_names?.join(', ')}</TableCell>
                          <TableCell>{t.barber_name || 'Any'}</TableCell>
                          <TableCell className="font-medium">Rs.{t.total_price + t.token_fee}</TableCell>
                          <TableCell>
                            <Badge className={`${t.service_status === 'waiting' ? 'bg-blue-100 text-blue-700' : t.service_status === 'in_progress' ? 'bg-yellow-100 text-yellow-700' : t.service_status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                              {t.service_status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {t.service_status === 'waiting' && (
                                <Button size="sm" data-testid={`start-btn-${t.id}`} onClick={() => updateTokenStatus(t.id, 'in_progress')}
                                  className="bg-yellow-500 hover:bg-yellow-600 text-white h-7 w-7 p-0 rounded-lg">
                                  <Play className="h-3 w-3" />
                                </Button>
                              )}
                              {(t.service_status === 'waiting' || t.service_status === 'in_progress') && (
                                <>
                                  <Button size="sm" data-testid={`complete-btn-${t.id}`} onClick={() => updateTokenStatus(t.id, 'completed')}
                                    className="bg-green-500 hover:bg-green-600 text-white h-7 w-7 p-0 rounded-lg">
                                    <Check className="h-3 w-3" />
                                  </Button>
                                  <Button size="sm" data-testid={`cancel-btn-${t.id}`} onClick={() => updateTokenStatus(t.id, 'cancelled')}
                                    className="bg-red-500 hover:bg-red-600 text-white h-7 w-7 p-0 rounded-lg">
                                    <X className="h-3 w-3" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Analytics */}
          <TabsContent value="analytics">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Best Services */}
              <div className="bento-card p-6">
                <h3 className="text-lg font-semibold font-[Playfair_Display] mb-4">Top Services</h3>
                {stats?.best_services?.length ? (
                  <div className="space-y-3">
                    {stats.best_services.map((svc, i) => (
                      <div key={svc.name} data-testid={`top-service-${i}`} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-[#008F53] text-white' : 'bg-[#F7F7F7] text-[#636E72]'}`}>
                            {i + 1}
                          </span>
                          <span className="text-sm font-medium">{svc.name}</span>
                        </div>
                        <span className="text-sm font-bold text-[#008F53]">{svc.count} bookings</span>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-sm text-[#636E72]">No data yet</p>}
              </div>

              {/* Weekly Revenue */}
              <div className="bento-card p-6">
                <h3 className="text-lg font-semibold font-[Playfair_Display] mb-4">Weekly Revenue</h3>
                {stats?.weekly_revenue?.length ? (
                  <div className="space-y-3">
                    {stats.weekly_revenue.map(d => (
                      <div key={d.date} className="flex items-center justify-between">
                        <span className="text-sm text-[#636E72]">{d.date}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-[#636E72]">{d.tokens} tokens</span>
                          <span className="text-sm font-bold text-[#008F53]">Rs.{d.revenue}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-sm text-[#636E72]">No revenue data yet</p>}
              </div>
            </div>
          </TabsContent>

          {/* Barber Stats / Leaderboard */}
          <TabsContent value="barbers">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Barber Selector */}
              <div className="bento-card p-6 md:col-span-1">
                <h3 className="text-lg font-semibold font-[Playfair_Display] mb-4">Barbers</h3>
                <div className="space-y-2">
                  {barbers.map(b => (
                    <button key={b.id} data-testid={`barber-tab-${b.id}`}
                      onClick={() => { setSelectedBarber(b); loadBarberStats(b.id); }}
                      className={`w-full p-3 rounded-xl text-left transition-all flex items-center gap-3 ${selectedBarber?.id === b.id ? 'bg-[#008F53]/10 border border-[#008F53]/30' : 'hover:bg-[#F7F7F7] border border-transparent'}`}>
                      <img src={b.photo_url || ''} alt={b.name} className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <p className="text-sm font-medium">{b.name}</p>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-[#008F53] text-[#008F53]" />
                          <span className="text-xs text-[#636E72]">{b.rating}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
                {/* Leaderboard */}
                {stats?.top_barbers?.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-sm font-semibold mb-3 text-[#636E72]">Revenue Leaderboard</h4>
                    {stats.top_barbers.map((b, i) => (
                      <div key={b.barber_id} data-testid={`leaderboard-${i}`} className="flex justify-between items-center py-2 border-b border-[#EDE7DD] last:border-0">
                        <span className="text-sm">{i + 1}. {b.name}</span>
                        <span className="text-sm font-bold text-[#008F53]">Rs.{b.revenue}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Selected Barber Stats */}
              <div className="bento-card p-6 md:col-span-2">
                {selectedBarber && barberStats ? (
                  <>
                    <div className="flex items-center gap-4 mb-6">
                      <img src={selectedBarber.photo_url || ''} alt={selectedBarber.name} className="w-16 h-16 rounded-full object-cover" />
                      <div>
                        <h3 className="text-xl font-semibold font-[Playfair_Display]">{selectedBarber.name}</h3>
                        <p className="text-sm text-[#636E72]">{selectedBarber.bio}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-[#F7F7F7] rounded-xl p-4 text-center">
                        <p className="text-2xl font-bold text-[#2D3436]">{barberStats.today_services}</p>
                        <p className="text-xs text-[#636E72]">Today's Services</p>
                      </div>
                      <div className="bg-[#F7F7F7] rounded-xl p-4 text-center">
                        <p className="text-2xl font-bold text-[#008F53]">Rs.{barberStats.today_revenue}</p>
                        <p className="text-xs text-[#636E72]">Today's Revenue</p>
                      </div>
                      <div className="bg-[#F7F7F7] rounded-xl p-4 text-center">
                        <p className="text-2xl font-bold text-[#2D3436]">Rs.{barberStats.commission}</p>
                        <p className="text-xs text-[#636E72]">Commission</p>
                      </div>
                      <div className="bg-[#F7F7F7] rounded-xl p-4 text-center">
                        <p className="text-2xl font-bold text-[#2D3436]">{barberStats.rating}</p>
                        <p className="text-xs text-[#636E72]">Rating</p>
                      </div>
                    </div>
                  </>
                ) : <p className="text-center text-[#636E72] py-8">Select a barber</p>}
              </div>
            </div>
          </TabsContent>

          {/* CRM */}
          <TabsContent value="crm">
            <div className="bento-card p-6">
              <h2 className="text-lg font-semibold font-[Playfair_Display] mb-4">Customer Database</h2>
              {customers.length === 0 ? (
                <p className="text-center text-[#636E72] py-8">No customers yet</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Gender</TableHead>
                        <TableHead>Visits</TableHead>
                        <TableHead>Total Spent</TableHead>
                        <TableHead>Joined</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customers.map(c => (
                        <TableRow key={c.id} data-testid={`customer-row-${c.id}`}>
                          <TableCell className="font-medium">{c.name}</TableCell>
                          <TableCell>{c.phone}</TableCell>
                          <TableCell className="text-xs">{c.email || '-'}</TableCell>
                          <TableCell>{c.gender || '-'}</TableCell>
                          <TableCell>{c.visit_count || 0}</TableCell>
                          <TableCell className="font-medium text-[#008F53]">Rs.{c.total_spent || 0}</TableCell>
                          <TableCell className="text-xs text-[#636E72]">{c.created_at?.split('T')[0]}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Reviews */}
          <TabsContent value="reviews">
            <div className="bento-card p-6">
              <h2 className="text-lg font-semibold font-[Playfair_Display] mb-4">Customer Reviews</h2>
              {feedback.length === 0 ? (
                <p className="text-center text-[#636E72] py-8">No reviews yet</p>
              ) : (
                <div className="space-y-3">
                  {feedback.map(fb => (
                    <div key={fb.id} data-testid={`review-row-${fb.id}`} className="p-4 rounded-xl border border-[#EDE7DD]">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex gap-0.5 mb-1">
                            {[...Array(5)].map((_, i) => <Star key={i} className={`h-3.5 w-3.5 ${i < fb.rating ? 'fill-[#008F53] text-[#008F53]' : 'text-gray-300'}`} />)}
                          </div>
                          <p className="text-sm text-[#636E72] italic">"{fb.comment}"</p>
                          <p className="text-xs text-[#636E72] mt-1">{fb.customer_name} | {fb.customer_phone}</p>
                        </div>
                        <span className="text-xs text-[#636E72]">{fb.created_at?.split('T')[0]}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
