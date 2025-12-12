import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import InitialSetup from './components/InitialSetup';
import ResetPassword from './components/ResetPassword';
import Dashboard from './components/Dashboard';
import ProductManager from './components/ProductManager';
import SalesManager from './components/SalesManager';
import MonthlyReport from './components/MonthlyReport';
import BestSeller from './components/BestSeller';
import TrafficSourceManager from './components/TrafficSourceManager';
import PaymentMethodManager from './components/PaymentMethodManager';
import ShopNameManager from './components/ShopNameManager';
import ReturnsManager from './components/ReturnsManager';
import OrderStatusManager from './components/OrderStatusManager';
import ExpenseManager from './components/ExpenseManager';
import AdminManager from './components/AdminManager';
import { LayoutDashboard, Package, ShoppingCart, Calendar, Trophy, Navigation, CreditCard, Store, RotateCcw, CheckCircle, TrendingDown, Users, LogOut } from 'lucide-react';

type View = 'dashboard' | 'products' | 'sales' | 'monthly' | 'bestseller' | 'traffic' | 'payment' | 'shop' | 'returns' | 'status' | 'expenses' | 'admins';

function AppContent() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isResetPassword, setIsResetPassword] = useState(false);
  const { user, adminUser, loading, needsInitialSetup, skipInitialSetup, checkSetupStatus, signOut } = useAuth();

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes('type=recovery')) {
      setIsResetPassword(true);
    }
  }, []);

  if (isResetPassword) {
    return <ResetPassword />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (needsInitialSetup && !skipInitialSetup) {
    return <InitialSetup onSetupComplete={checkSetupStatus} />;
  }

  if (!user || !adminUser) {
    return <Login />;
  }

  const navigation = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'sales', label: 'Sales', icon: ShoppingCart },
    { id: 'expenses', label: 'Expenses', icon: TrendingDown },
    { id: 'returns', label: 'Returns', icon: RotateCcw },
    { id: 'status', label: 'Order Statuses', icon: CheckCircle },
    { id: 'traffic', label: 'Traffic Sources', icon: Navigation },
    { id: 'payment', label: 'Payment Methods', icon: CreditCard },
    { id: 'shop', label: 'Shop Names', icon: Store },
    { id: 'monthly', label: 'Monthly Report', icon: Calendar },
    { id: 'bestseller', label: 'Best Sellers', icon: Trophy },
    { id: 'admins', label: 'Admin Users', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <nav className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="DiginAsia" className="h-10 w-auto" />
              <div className="border-l border-gray-300 pl-3">
                <h1 className="text-lg font-bold text-gray-900">Sales Report Dashboard</h1>
                <p className="text-xs text-gray-600">Indonesian Rupiah (IDR)</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{adminUser.name}</p>
                <p className="text-xs text-gray-600">{adminUser.email}</p>
              </div>
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut size={20} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          <aside className="w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm p-4 sticky top-6">
              <nav className="space-y-2">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setCurrentView(item.id as View)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                        currentView === item.id
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon size={20} />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          <main className="flex-1 min-w-0">
            {currentView === 'dashboard' && <Dashboard />}
            {currentView === 'products' && <ProductManager />}
            {currentView === 'sales' && <SalesManager />}
            {currentView === 'expenses' && <ExpenseManager />}
            {currentView === 'returns' && <ReturnsManager />}
            {currentView === 'status' && <OrderStatusManager />}
            {currentView === 'traffic' && <TrafficSourceManager />}
            {currentView === 'payment' && <PaymentMethodManager />}
            {currentView === 'shop' && <ShopNameManager />}
            {currentView === 'monthly' && <MonthlyReport />}
            {currentView === 'bestseller' && <BestSeller />}
            {currentView === 'admins' && <AdminManager />}
          </main>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
