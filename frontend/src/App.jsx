import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, LogOut, Library, UserCircle, Search, ArrowRight, ShieldCheck, Mail, Lock, User as UserIcon, BookMarked, Layers, CheckCircle2, AlertCircle } from 'lucide-react';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [userProfile, setUserProfile] = useState(JSON.parse(localStorage.getItem('profile')) || null);
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [myHistory, setMyHistory] = useState({ currentBooks: [], pastBooks: [] });
  const [analytics, setAnalytics] = useState([]);
  const [currentView, setCurrentView] = useState('browse'); // browse, mybooks, analytics, users, addbook
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [newBook, setNewBook] = useState({ title: '', author: '', category: 'Fiction' });

  // Setup basic user profile context from token decode manually if needed, 
  // but for now we just show a dashboard if token exists.

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
  };

  useEffect(() => {
    if (token) {
      if (!userProfile || !userProfile.id) {
         handleLogout();
         showToast("Session updated. Please log in again.", 'error');
      } else {
         fetchBooks();
      }
    }
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8080/api/auth/login', { email, password });
      handleAuthSuccess(res.data);
      showToast('Login Successful!');
    } catch (err) {
      setError('Invalid credentials or Server down.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8080/api/auth/register', { name, email, password, membershipMonths: 12 });
      setIsRegistering(false);
      setError('');
      // Auto login
      const res = await axios.post('http://localhost:8080/api/auth/login', { email, password });
      handleAuthSuccess(res.data);
      showToast('Account Created successfully!');
    } catch (err) {
      setError('Registration failed. Email might exist.');
    }
  };

  const handleAuthSuccess = (data) => {
    setToken(data.token);
    const profile = { id: data.id, name: data.name, email: data.email, role: data.role };
    setUserProfile(profile);
    localStorage.setItem('token', data.token);
    localStorage.setItem('profile', JSON.stringify(profile));
    fetchBooks(data.token);
  };

  const fetchBooks = async (jwt) => {
    try {
      const res = await axios.get('http://localhost:8080/api/books', {
        headers: { Authorization: `Bearer ${jwt || token}` }
      });
      setBooks(res.data);
    } catch (err) {
      console.error(err);
      if(err.response?.status === 401) handleLogout();
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/users/${userProfile.id}/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMyHistory({ currentBooks: res.data.currentBooks || [], pastBooks: res.data.pastBooks || [] });
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/books/report/category-popularity`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnalytics(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBorrow = async (bookId) => {
    try {
      await axios.post(`http://localhost:8080/api/users/${userProfile.id}/borrow/${bookId}`, { days: 14 }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast('Book borrowed successfully for 14 days!');
      fetchBooks();
    } catch (err) {
      showToast(err.response?.data?.error || err.response?.data || 'Failed to borrow book', 'error');
    }
  };

  const handleReturn = async (bookId) => {
    try {
      await axios.post(`http://localhost:8080/api/users/${userProfile.id}/return/${bookId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast('Book returned successfully!');
      fetchHistory();
      fetchBooks(); // To update availability in browse view
    } catch (err) {
      showToast(err.response?.data?.error || err.response?.data || 'Failed to return book', 'error');
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      showToast('Only admins can view user list', 'error');
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`http://localhost:8080/api/books`, newBook, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast('Book added to library successfully!');
      setNewBook({ title: '', author: '', category: 'Fiction' });
      fetchBooks();
      setCurrentView('browse');
    } catch (err) {
      showToast('Failed to add book. Admin access required.', 'error');
    }
  };

  const handleExtendMembership = async (userId) => {
    try {
      await axios.put(`http://localhost:8080/api/users/${userId}/membership`, { days: 12 }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast('Membership extended for 12 months!');
      fetchUsers();
    } catch (err) {
      showToast('Failed to extend membership', 'error');
    }
  };

  const handleLogout = () => {
    setToken('');
    setUserProfile(null);
    localStorage.removeItem('token');
    localStorage.removeItem('profile');
    setCurrentView('browse');
  };

  // ----------------------------------------------------
  // Reusable Component for Toast
  // ----------------------------------------------------
  const ToastNotification = () => {
    if (!toast.show) return null;
    return (
      <div className="fixed top-6 right-6 z-50 animate-fade-in flex items-center gap-3 bg-white shadow-2xl rounded-xl px-5 py-4 border border-slate-100 min-w-[280px]">
        {toast.type === 'success' ? (
          <CheckCircle2 className="text-emerald-500 w-6 h-6" />
        ) : (
          <AlertCircle className="text-red-500 w-6 h-6" />
        )}
        <div className="flex-1">
          <p className="font-semibold text-slate-800 text-sm">
            {toast.type === 'success' ? 'Success' : 'Error'}
          </p>
          <p className="text-slate-500 text-xs">{toast.message}</p>
        </div>
      </div>
    );
  };

  // ----------------------------------------------------
  // AUTH SCREEN COMPONENT
  // ----------------------------------------------------
  if (!token) {
    return (
      <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-slate-50">
        <ToastNotification />
        {/* Abstract Background Elements */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-400/20 blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-400/20 blur-[100px] pointer-events-none"></div>
        
        <div className="w-full max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-12 p-6 relative z-10 animate-fade-in">
          {/* Left Side branding */}
          <div className="flex-1 text-center md:text-left">
            <div className="inline-flex items-center justify-center p-3 bg-white shadow-xl shadow-indigo-100 rounded-2xl mb-6">
              <Library className="w-10 h-10 text-indigo-600" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight leading-tight">
              Manage your <br/>
              <span className="text-gradient">knowledge space.</span>
            </h1>
            <p className="text-slate-500 text-lg md:text-xl font-light mb-8 max-w-md">
              A premium, intelligent online library system designed to elevate your reading and management experience.
            </p>
            <div className="flex items-center gap-4 justify-center md:justify-start text-sm font-medium text-slate-400">
              <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4" /> Secure access</span>
              <span className="flex items-center gap-1"><BookOpen className="w-4 h-4" /> Vast collection</span>
            </div>
          </div>

          {/* Right Side Form */}
          <div className="w-full max-w-md">
            <div className="glass-panel rounded-3xl p-8 md:p-10 relative">
              <h2 className="text-2xl font-bold mb-2">
                {isRegistering ? 'Create Account' : 'Welcome Back'}
              </h2>
              <p className="text-slate-500 text-sm mb-6">
                {isRegistering ? 'Join our exclusive library platform today.' : 'Enter your credentials to access your library.'}
              </p>

              {error && (
                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 mb-6 flex items-center gap-2">
                  <div className="w-1 h-4 bg-red-500 rounded-full"></div>
                  {error}
                </div>
              )}

              <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
                {isRegistering && (
                  <div className="relative">
                    <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input 
                      type="text" placeholder="Full Name" value={name} 
                      onChange={e => setName(e.target.value)}
                      className="input-modern pl-12" required />
                  </div>
                )}
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="email" placeholder="Email Address" value={email} 
                    onChange={e => setEmail(e.target.value)}
                    className="input-modern pl-12" required />
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="password" placeholder="Password" value={password} 
                    onChange={e => setPassword(e.target.value)}
                    className="input-modern pl-12" required />
                </div>

                <button type="submit" className="btn-primary w-full py-3.5 mt-2 flex items-center justify-center gap-2 text-[15px]">
                  {isRegistering ? 'Create Account' : 'Sign In'} <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-8 text-center border-t border-slate-100 pt-6">
                <p className="text-slate-500 text-sm">
                  {isRegistering ? 'Already have an account?' : "Don't have an account?"}
                  <button 
                    onClick={() => {setIsRegistering(!isRegistering); setError('');}}
                    className="ml-2 font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
                    {isRegistering ? 'Log in now' : 'Register here'}
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // DASHBOARD SCREEN COMPONENT
  // ----------------------------------------------------
  const filteredBooks = books.filter(b => b.title.toLowerCase().includes(searchQuery.toLowerCase()) || b.author.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row font-sans">
      <ToastNotification />
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-100 px-6 py-8 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-10 text-indigo-600">
            <Library className="w-8 h-8" />
            <span className="font-bold text-xl tracking-tight text-slate-800">NexLib</span>
          </div>

          <nav className="space-y-2">
            <button onClick={() => setCurrentView('browse')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${currentView === 'browse' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
              <BookOpen className="w-5 h-5" /> Browse Library
            </button>
            <button onClick={() => { setCurrentView('mybooks'); fetchHistory(); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${currentView === 'mybooks' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
              <BookMarked className="w-5 h-5" /> My Books
            </button>
            <button onClick={() => { setCurrentView('analytics'); fetchAnalytics(); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${currentView === 'analytics' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
              <Layers className="w-5 h-5" /> Analytics
            </button>

            {userProfile?.role === 'ADMIN' && (
              <>
                <div className="pt-4 pb-2 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Administration</div>
                <button onClick={() => { setCurrentView('users'); fetchUsers(); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${currentView === 'users' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
                  <UserCircle className="w-5 h-5" /> User Manager
                </button>
                <button onClick={() => setCurrentView('addbook')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${currentView === 'addbook' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
                  <Library className="w-5 h-5" /> Add New Book
                </button>
              </>
            )}
          </nav>
        </div>

        <div className="pt-6 border-t border-slate-100 mt-auto">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-200">
              {userProfile?.name?.charAt(0) || <UserCircle className="w-6 h-6"/>}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold text-slate-800 truncate">{userProfile?.name || 'Loading...'}</p>
              <p className="text-xs text-slate-500 truncate">{userProfile?.email || 'user@email.com'}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-2 justify-center text-slate-500 hover:text-red-500 hover:bg-red-50 py-2.5 rounded-lg transition-colors text-sm font-medium">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 max-h-screen overflow-y-auto w-full relative">
        {/* Background abstract element for main area */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-slate-200/40 rounded-full blur-[120px] pointer-events-none -z-10"></div>
        
        {/* Dynamic Views */}
        {currentView === 'browse' && (
          <>
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 animate-fade-in stagger-1">
              <div>
                <h2 className="text-3xl font-bold text-slate-800 mb-1">Discover Knowledge</h2>
                <p className="text-slate-500 font-light">Explore our collection of {books.length} curated books.</p>
              </div>
              
              <div className="relative w-full md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search by title or author..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-full focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none shadow-sm transition-all text-sm"
                />
              </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fade-in stagger-2">
              {filteredBooks.length === 0 ? (
                <div className="col-span-full py-20 text-center text-slate-400 flex flex-col items-center">
                  <Search className="w-12 h-12 mb-4 opacity-50" />
                  <p className="text-lg">No books found matching your criteria.</p>
                </div>
              ) : null}

              {filteredBooks.map((book, index) => (
                <div key={book.id} className="glass-card rounded-2xl p-5 flex flex-col h-full animate-fade-in" style={{ animationDelay: `${(index % 10) * 50}ms` }}>
                  <div className="flex justify-between items-start mb-4">
                    <span className="inline-block px-3 py-1 bg-slate-100 text-slate-600 font-medium text-xs rounded-full border border-slate-200 uppercase tracking-wide">{book.category}</span>
                    <span className={`w-2.5 h-2.5 rounded-full ${book.status === 'AVAILABLE' ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]' : 'bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.6)]'}`}></span>
                  </div>
                  <h3 className="font-bold text-lg text-slate-800 leading-snug mb-1 line-clamp-2" title={book.title}>{book.title}</h3>
                  <p className="text-slate-500 text-sm mb-6 pb-4 border-b border-slate-100 font-light flex-1">by {book.author}</p>
                  
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <span className={`text-xs font-semibold ${book.status === 'AVAILABLE' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {book.status === 'AVAILABLE' ? 'Available' : 'Checked Out'}
                    </span>
                    <button 
                      onClick={() => handleBorrow(book.id)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${book.status === 'AVAILABLE' ? 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white' : 'bg-slate-50 text-slate-400 cursor-not-allowed border border-slate-100'}`}
                      disabled={book.status !== 'AVAILABLE'}
                    >
                      Borrow
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {currentView === 'mybooks' && (
          <div className="animate-fade-in">
            <header className="mb-10">
              <h2 className="text-3xl font-bold text-slate-800 mb-1">My Books History</h2>
              <p className="text-slate-500 font-light">Manage your currently borrowed books and view past reading history.</p>
            </header>
            
            <h3 className="text-xl font-semibold mb-4 text-indigo-600">Currently Borrowed</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {myHistory.currentBooks.length === 0 ? <p className="text-slate-400">You don't have any books actively borrowed.</p> : null}
              {myHistory.currentBooks.map(record => (
                <div key={record.id} className="glass-card rounded-2xl p-5 border-l-4 border-l-indigo-500">
                  <h4 className="font-bold text-lg">{record.book?.title}</h4>
                  <p className="text-sm text-slate-500 mb-4">Borrowed: {new Date(record.borrowedAt).toLocaleDateString()}</p>
                  <button onClick={() => handleReturn(record.book.id)} className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors text-sm">
                    Return Book
                  </button>
                </div>
              ))}
            </div>

            <h3 className="text-xl font-semibold mb-4 text-slate-600">Past History</h3>
            <div className="space-y-3">
              {myHistory.pastBooks.length === 0 ? <p className="text-slate-400">No past history found.</p> : null}
              {myHistory.pastBooks.map(record => (
                <div key={record.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold text-slate-800">{record.book?.title}</h4>
                    <p className="text-xs text-slate-500">Returned on: {new Date(record.returnedAt).toLocaleDateString()}</p>
                  </div>
                  <span className="px-3 py-1 bg-slate-100 text-slate-500 text-xs rounded-full font-medium">RETURNED</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentView === 'analytics' && (
          <div className="animate-fade-in">
            <header className="mb-10">
              <h2 className="text-3xl font-bold text-slate-800 mb-1">Library Analytics</h2>
              <p className="text-slate-500 font-light">Distribution of most popular categories among users.</p>
            </header>
            
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm max-w-2xl">
              <h3 className="font-semibold text-lg mb-6">Readership by Category (%)</h3>
              {analytics.length === 0 ? <p className="text-slate-400">No analytics data available yet.</p> : null}
              <div className="space-y-6">
                {analytics.map((stat, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm font-medium mb-2">
                      <span className="text-slate-700">{stat.category}</span>
                      <span className="text-indigo-600">{stat.percentage}% ({stat.count} borrows)</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-3">
                      <div className="bg-gradient-to-r from-indigo-500 to-violet-500 h-3 rounded-full transition-all duration-1000" style={{ width: `${stat.percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {currentView === 'users' && (
          <div className="animate-fade-in">
            <header className="mb-10">
              <h2 className="text-3xl font-bold text-slate-800 mb-1">User Management</h2>
              <p className="text-slate-500 font-light">System administrators can oversee library members and renew memberships.</p>
            </header>
            
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden auto-x-scroll">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">User</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Expiry</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">{u.name}</p>
                        <p className="text-xs text-slate-400 font-light">{u.email}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-tighter ${u.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500 font-light">
                        {u.membershipExpiry ? new Date(u.membershipExpiry).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => handleExtendMembership(u.id)}
                          className="text-indigo-600 hover:text-indigo-800 font-bold text-xs uppercase tracking-wide">
                          Renew Plan
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {currentView === 'addbook' && (
          <div className="animate-fade-in max-w-2xl mx-auto">
            <header className="mb-10 text-center">
              <h2 className="text-3xl font-bold text-slate-800 mb-1">Add Library Stock</h2>
              <p className="text-slate-500 font-light">Increase your collection by adding new books to the inventory.</p>
            </header>
            
            <form onSubmit={handleAddBook} className="glass-panel p-8 md:p-12 rounded-[40px] space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">Book Title</label>
                <input 
                  type="text" placeholder="e.g. Clean Architecture" value={newBook.title} 
                  onChange={e => setNewBook({...newBook, title: e.target.value})}
                  className="input-modern" required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">Author Name</label>
                <input 
                  type="text" placeholder="e.g. Robert Martin" value={newBook.author} 
                  onChange={e => setNewBook({...newBook, author: e.target.value})}
                  className="input-modern" required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">Book Category</label>
                <select 
                  value={newBook.category} 
                  onChange={e => setNewBook({...newBook, category: e.target.value})}
                  className="input-modern bg-white">
                  <option>Fiction</option>
                  <option>Technology</option>
                  <option>Sci-Fi</option>
                  <option>Science</option>
                  <option>Philosophy</option>
                </select>
              </div>
              <button type="submit" className="btn-primary w-full py-4 text-lg mt-4">
                Add to Stock
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
