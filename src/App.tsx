import React, { useState, useEffect, useCallback } from 'react';
import './styles/main.css';
import { Sidebar, NavTab } from './components/Sidebar';
import { Header } from './components/Header';
import { OverviewPage } from './pages/OverviewPage';
import { WorkersPage } from './pages/WorkersPage';
import { VideosPage } from './pages/VideosPage';
import { CatalogPage } from './pages/CatalogPage';
import { BookingsPage } from './pages/BookingsPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { UsersPage } from './pages/UsersPage';
import { SettingsPage } from './pages/SettingsPage';
import { apiService } from './services/api';
import {
  AdminMetrics,
  Worker,
  VideoReel,
  Booking,
  PaymentTransaction,
  CategoryItem,
  SubcategoryItem,
  ServiceItem,
  AdminUserItem,
} from './types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [quickPasskey, setQuickPasskey] = useState('');
  const [isUnlocking, setIsUnlocking] = useState(false);

  // Core Data States
  const [metrics, setMetrics] = useState<AdminMetrics>({
    total_revenue: 0,
    total_bookings: 0,
    completed_bookings: 0,
    total_workers: 0,
    verified_workers: 0,
    pending_kyc: 0,
    total_customers: 0,
    active_videos: 0,
  });
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [videos, setVideos] = useState<VideoReel[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [subcategories, setSubcategories] = useState<SubcategoryItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [users, setUsers] = useState<AdminUserItem[]>([]);

  const loadData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [m, w, v, c, sc, sv, b, p, u] = await Promise.all([
        apiService.getMetrics(),
        apiService.getWorkers(),
        apiService.getVideos(),
        apiService.getCategories(),
        apiService.getSubcategories(),
        apiService.getServices(),
        apiService.getBookings(),
        apiService.getPayments(),
        apiService.getUsers(),
      ]);
      setMetrics(m);
      setWorkers(w);
      setVideos(v);
      setCategories(c);
      setSubcategories(sc);
      setServices(sv);
      setBookings(b);
      setPayments(p);
      setUsers(u);
      setApiError(apiService.lastError);
    } catch (err: any) {
      console.error('Error loading admin data:', err);
      setApiError(err?.message || 'Error loading admin data');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Actions
  const handleReviewWorker = async (
    workerId: string,
    action: 'APPROVE' | 'REJECT' | 'SUSPEND' | 'ACTIVATE',
    notes: string
  ) => {
    try {
      await apiService.reviewWorker(workerId, action, notes);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Worker review action failed');
    }
  };

  const handleReviewVideo = async (
    videoId: string,
    action: 'APPROVE' | 'REJECT' | 'REMOVE' | 'RESTORE',
    reason?: string
  ) => {
    try {
      await apiService.reviewVideo(videoId, action, reason);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Video moderation action failed');
    }
  };

  const handleCancelBooking = async (bookingId: string, reason: string) => {
    try {
      await apiService.cancelBooking(bookingId, reason);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Booking cancellation failed');
    }
  };

  const handleRefundPayment = async (paymentId: string, reason: string) => {
    try {
      await apiService.refundPayment(paymentId, reason);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Refund processing failed');
    }
  };

  const handleCreateCategory = async (cat: Omit<CategoryItem, 'id' | 'subcategories_count' | 'services_count'>) => {
    try {
      await apiService.createCategory(cat);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to create category');
    }
  };

  const handleToggleCategory = async (catId: string) => {
    try {
      const target = categories.find((c) => c.id === catId);
      await apiService.toggleCategoryStatus(catId, target?.is_active);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to update category status');
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    try {
      await apiService.deleteCategory(catId);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to delete category');
    }
  };

  const handleCreateSubcategory = async (sub: {
    category_id: string;
    name: string;
    slug: string;
    description: string;
    is_active: boolean;
  }) => {
    try {
      await apiService.createSubcategory(sub);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to create subcategory');
    }
  };

  const handleToggleSubcategory = async (subId: string) => {
    try {
      const target = subcategories.find((s) => s.id === subId);
      await apiService.toggleSubcategoryStatus(subId, target?.is_active);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to update subcategory status');
    }
  };

  const handleDeleteSubcategory = async (subId: string) => {
    try {
      await apiService.deleteSubcategory(subId);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to delete subcategory');
    }
  };

  const handleCreateService = async (srv: {
    subcategory_id: string;
    name: string;
    slug: string;
    short_description: string;
    base_price: number;
    price_type: 'FIXED' | 'HOURLY' | 'INSPECTION';
    estimated_duration_minutes: number;
    is_active: boolean;
  }) => {
    try {
      await apiService.createService(srv);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to create service');
    }
  };

  const handleToggleService = async (srvId: string) => {
    try {
      const target = services.find((s) => s.id === srvId);
      await apiService.toggleServiceStatus(srvId, target?.is_active);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to update service status');
    }
  };

  const handleDeleteService = async (srvId: string) => {
    try {
      await apiService.deleteService(srvId);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Failed to delete service');
    }
  };

  const handleReviewDocument = async (
    workerId: string,
    documentId: string,
    action: 'APPROVE' | 'REJECT',
    reason?: string
  ) => {
    try {
      await apiService.reviewWorkerDocument(workerId, documentId, action, reason);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'Document review failed');
    }
  };

  const handleUpdateUserStatus = async (userId: string, status: 'ACTIVE' | 'SUSPENDED') => {
    try {
      await apiService.updateUserStatus(userId, status);
      await loadData();
    } catch (err: any) {
      setApiError(err?.message || 'User status update failed');
    }
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'overview':
        return { title: 'Executive Overview', subtitle: 'Marketplace platform activity & business metrics' };
      case 'workers':
        return { title: 'Worker Management & KYC', subtitle: 'Identity verification and onboarding review queue' };
      case 'users':
        return { title: 'Customers & Platform Users', subtitle: 'Registered customer and partner accounts' };
      case 'videos':
        return { title: 'Showcase Video Moderation', subtitle: '30-second skill videos submitted by specialists' };
      case 'catalog':
        return { title: 'Service & Category Catalog', subtitle: 'Service definitions, hierarchy, and pricing models' };
      case 'bookings':
        return { title: 'Bookings & Dispatch Monitor', subtitle: 'On-demand appointments and dispute resolution' };
      case 'payments':
        return { title: 'Payments & Gateway Settlement', subtitle: 'Razorpay audit trail and administrative refund ledger' };
      case 'settings':
        return { title: 'Console Configuration', subtitle: 'Backend endpoints, credentials, and health monitoring' };
    }
  };

  const pageInfo = getPageTitle();

  return (
    <div className="app-container">
      {/* Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingKycCount={metrics.pending_kyc}
      />

      {/* Main Screen Layout */}
      <div className="main-content">
        <Header
          title={pageInfo.title}
          subtitle={pageInfo.subtitle}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onRefresh={loadData}
          isRefreshing={isRefreshing}
        />

        <main className="page-viewport">
          {apiError && (
            <div
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 16px',
                marginBottom: 20,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                color: '#FCA5A5',
                fontSize: '0.86rem',
              }}
            >
              <span>{apiError}</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!quickPasskey.trim()) return;
                    setIsUnlocking(true);
                    try {
                      const res = await apiService.signInWithPasskey(quickPasskey);
                      if (res.ok) {
                        setQuickPasskey('');
                        setApiError(null);
                        await loadData();
                      } else {
                        setApiError(res.error || 'Invalid admin passkey');
                      }
                    } finally {
                      setIsUnlocking(false);
                    }
                  }}
                  style={{ display: 'flex', gap: 6, alignItems: 'center' }}
                >
                  <input
                    type="password"
                    placeholder="Admin Passkey"
                    value={quickPasskey}
                    onChange={(e) => setQuickPasskey(e.target.value)}
                    style={{
                      backgroundColor: 'var(--bg-dark-800)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '6px 10px',
                      color: 'var(--text-primary)',
                      fontSize: '0.8rem',
                      outline: 'none',
                      width: 160,
                    }}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={isUnlocking}
                  >
                    {isUnlocking ? 'Unlocking...' : 'Enter with Passkey'}
                  </button>
                </form>
                {activeTab !== 'settings' && (
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setActiveTab('settings')}
                  >
                    Settings
                  </button>
                )}
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setApiError(null)}
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewPage
              metrics={metrics}
              recentBookings={bookings}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'workers' && (
            <WorkersPage
              workers={workers}
              globalSearch={searchTerm}
              onReviewWorker={handleReviewWorker}
              onReviewDocument={handleReviewDocument}
            />
          )}

          {activeTab === 'users' && (
            <UsersPage
              users={users}
              globalSearch={searchTerm}
              onUpdateUserStatus={handleUpdateUserStatus}
            />
          )}

          {activeTab === 'videos' && (
            <VideosPage
              videos={videos}
              globalSearch={searchTerm}
              onReviewVideo={handleReviewVideo}
            />
          )}

          {activeTab === 'catalog' && (
            <CatalogPage
              categories={categories}
              subcategories={subcategories}
              services={services}
              globalSearch={searchTerm}
              onCreateCategory={handleCreateCategory}
              onToggleStatus={handleToggleCategory}
              onDeleteCategory={handleDeleteCategory}
              onCreateSubcategory={handleCreateSubcategory}
              onToggleSubcategoryStatus={handleToggleSubcategory}
              onDeleteSubcategory={handleDeleteSubcategory}
              onCreateService={handleCreateService}
              onToggleServiceStatus={handleToggleService}
              onDeleteService={handleDeleteService}
            />
          )}

          {activeTab === 'bookings' && (
            <BookingsPage
              bookings={bookings}
              globalSearch={searchTerm}
              onCancelBooking={handleCancelBooking}
            />
          )}

          {activeTab === 'payments' && (
            <PaymentsPage
              payments={payments}
              globalSearch={searchTerm}
              onRefundPayment={handleRefundPayment}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage onRefresh={loadData} />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
