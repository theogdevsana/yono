import React, { useState, useEffect } from 'react';
import { LandingPage } from './pages/LandingPage';
import { AppDetailPage } from './pages/AppDetailPage';
import { AdminAuth } from './pages/admin/AdminAuth';
import { Dashboard } from './pages/admin/Dashboard';
import { AppsManager } from './pages/admin/AppsManager';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { AllYonoAppsPage } from './pages/AllYonoAppsPage';
import { CompareProvider } from './context/CompareContext';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import { AppDetail, Category, Collection, DashboardAnalytics, SiteSettings } from './types';
import { Compass, Database, RefreshCw, LogOut, Send, ShieldCheck, Settings } from 'lucide-react';
import { AnimatedBackground } from './components/AnimatedBackground';

const MainApp: React.FC = () => {
  const { isAuthenticated, token, logout } = useAdminAuth();
  
  // Custom path routing state
  const [path, setPath] = useState(window.location.pathname);
  const [adminSubTab, setAdminSubTab] = useState<'dashboard' | 'crud' | 'settings'>('dashboard');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedApp, setSelectedApp] = useState<AppDetail | null>(null);

  // Data states
  const [apps, setApps] = useState<AppDetail[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);

  const navigate = (newPath: string, clearApp = true) => {
    window.history.pushState(null, '', newPath);
    setPath(newPath);
    if (clearApp) {
      setSelectedApp(null);
    }
    setSelectedCategory(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      setPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync selectedApp based on path when apps load or path changes
  useEffect(() => {
    if (apps.length > 0) {
      if (path.startsWith('/app/')) {
        const slug = path.split('/app/')[1];
        const app = apps.find(a => a.slug === slug);
        if (app) {
          setSelectedApp(app);
        } else {
          // If app slug is not found, fallback to home
          navigate('/', true);
        }
      } else if (path === '/' && selectedApp) {
        setSelectedApp(null);
      }
    }
  }, [path, apps]);

  // Record page view count when an app is selected
  useEffect(() => {
    if (selectedApp) {
      fetch(`/api/apps/${selectedApp.slug}`).catch(err => {
        console.error('Failed to register view analytics:', err);
      });
    }
  }, [selectedApp]);

  // Fetch core data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [appsRes, catsRes, colsRes, settingsRes] = await Promise.all([
        fetch('/api/apps'),
        fetch('/api/categories'),
        fetch('/api/collections'),
        fetch('/api/settings')
      ]);

      if (appsRes.ok && catsRes.ok && colsRes.ok && settingsRes.ok) {
        const appsData = await appsRes.json();
        const catsData = await catsRes.json();
        const colsData = await colsRes.json();
        const settingsData = await settingsRes.json();

        setApps(appsData);
        setCategories(catsData);
        setCollections(colsData);
        setSettings(settingsData);

        if (selectedApp) {
          const updated = appsData.find((a: AppDetail) => a.slug === selectedApp.slug);
          if (updated) setSelectedApp(updated);
        }
      }
    } catch (e) {
      console.error('Data retrieval failed:', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    if (!isAuthenticated || !token) return;
    setAnalyticsLoading(true);
    try {
      const res = await fetch('/api/analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (path === '/admin' && isAuthenticated) {
      fetchAnalytics();
    }
  }, [path, isAuthenticated, token]);

  useEffect(() => {
    const handleScroll = () => {
      setShowStickyCta(window.scrollY > 350);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSelectApp = (app: AppDetail) => {
    setSelectedApp(app);
    navigate(`/app/${app.slug}`, false);
  };

  const handleBackToListings = () => {
    setSelectedApp(null);
    navigate('/');
  };

  useEffect(() => {
    // Determine title and description
    let title = settings?.siteTitle || 'Yono Hub – Premium App Discovery & Play Platform';
    let description = settings?.siteDescription || 'Discover, compare and download premium rummy and skill apps.';
    let imageUrl = '';
    let pageUrl = window.location.href;
    const domain = settings?.siteDomain || 'https://yononewgamess.com';

    // If we have a selected app, use its SEO details
    if (selectedApp) {
      title = selectedApp.seoTitle || `${selectedApp.name} - Download APK & Play | Yono Hub`;
      description = selectedApp.seoDescription || `Download ${selectedApp.name} APK. Bonus: ${selectedApp.bonus || 'N/A'}, Min Withdrawal: ${selectedApp.minWithdrawal || 'N/A'}. Discover key features, FAQs and details.`;
      imageUrl = selectedApp.logo.startsWith('http') ? selectedApp.logo : `${domain}${selectedApp.logo}`;
      pageUrl = `${domain}/app/${selectedApp.slug}`;
    } else {
      // Default logo / image for home page
      imageUrl = settings?.banner1 ? (settings.banner1.startsWith('http') ? settings.banner1 : `${domain}${settings.banner1}`) : '';
      if (path === '/all-yonoapps') {
        title = `All Yono Games Lobbies - Download Verified APKs | Yono Hub`;
        description = `Browse the complete collection of ${apps.length} verified Yono games lobbies. Filter by category, tags, and compare.`;
        pageUrl = `${domain}/all-yonoapps`;
      } else if (path === '/about-us') {
        title = `About Us | Yono Hub`;
        description = `Learn more about Yono Hub, our mission, and our commitment to providing safe and verified gaming app links.`;
        pageUrl = `${domain}/about-us`;
      } else if (path === '/contact-us') {
        title = `Contact Us | Yono Hub`;
        description = `Get in touch with Yono Hub support team for any queries, advertisements or partnerships.`;
        pageUrl = `${domain}/contact-us`;
      } else if (path === '/privacy-policy') {
        title = `Privacy Policy | Yono Hub`;
        description = `Read our privacy policy to understand how we handle data and user privacy at Yono Hub.`;
        pageUrl = `${domain}/privacy-policy`;
      }
    }

    // Update <title>
    document.title = title;

    // Update or create meta tags
    const updateMetaTag = (name: string, value: string, isProperty = false) => {
      let el = isProperty 
        ? document.querySelector(`meta[property="${name}"]`)
        : document.querySelector(`meta[name="${name}"]`);
      
      if (!el) {
        el = document.createElement('meta');
        if (isProperty) {
          el.setAttribute('property', name);
        } else {
          el.setAttribute('name', name);
        }
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    updateMetaTag('description', description);
    
    // Open Graph
    updateMetaTag('og:title', title, true);
    updateMetaTag('og:description', description, true);
    updateMetaTag('og:url', pageUrl, true);
    updateMetaTag('og:type', selectedApp ? 'video.other' : 'website', true);
    if (imageUrl) {
      updateMetaTag('og:image', imageUrl, true);
    }

    // Twitter Card
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', title);
    updateMetaTag('twitter:description', description);
    if (imageUrl) {
      updateMetaTag('twitter:image', imageUrl);
    }

    // Canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', pageUrl);

    // JSON-LD Structured Data Schema for SoftwareApplication
    let ldJsonScript = document.getElementById('jsonld-schema') as HTMLScriptElement;
    if (ldJsonScript) {
      ldJsonScript.remove();
    }

    if (selectedApp) {
      ldJsonScript = document.createElement('script');
      ldJsonScript.id = 'jsonld-schema';
      ldJsonScript.type = 'application/ld+json';
      
      const schema = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        'name': selectedApp.name,
        'operatingSystem': 'Android',
        'applicationCategory': 'GameApplication',
        'image': imageUrl,
        'description': description,
        'offers': {
          '@type': 'Offer',
          'price': '0',
          'priceCurrency': 'INR'
        },
        'aggregateRating': {
          '@type': 'AggregateRating',
          'ratingValue': selectedApp.rating || '4.5',
          'ratingCount': '125',
          'bestRating': '5',
          'worstRating': '1'
        }
      };
      
      ldJsonScript.textContent = JSON.stringify(schema, null, 2);
      document.body.appendChild(ldJsonScript);
    }

    return () => {
      const el = document.getElementById('jsonld-schema');
      if (el) el.remove();
    };
  }, [selectedApp, path, settings, apps]);

  const activeApps = apps.filter(a => a.status === 'active');
  const topApp = activeApps[0];

  const isAdminRoute = path === '/admin';

  const getHeaderStyles = (bgType?: string) => {
    switch (bgType) {
      case 'money-rain':
        return {
          topBar: 'bg-[#065f46]/90 text-white border-b border-emerald-950/20',
          nav: 'bg-white/90 border-b border-emerald-100 text-emerald-900/80',
          tabActive: 'text-emerald-700 bg-emerald-50/70 border-b-2 border-emerald-600 font-extrabold',
          tabInactive: 'text-slate-500 hover:bg-emerald-50/30 hover:text-emerald-900',
          tabBorder: 'border-r border-emerald-50/50',
          brandGlow: 'from-amber-400 to-emerald-300 text-emerald-950 shadow-emerald-500/10',
          telegramBtn: 'bg-emerald-600 hover:bg-emerald-500 text-white border-white/20'
        };
      case 'royal-gold':
        return {
          topBar: 'bg-gradient-to-r from-amber-700 to-amber-600 text-white border-b border-amber-800/10',
          nav: 'bg-[#fffbeb]/90 border-b border-amber-200/50 text-amber-950/80',
          tabActive: 'text-amber-800 bg-amber-50/60 border-b-2 border-amber-600 font-extrabold',
          tabInactive: 'text-slate-500 hover:bg-amber-100/30 hover:text-amber-900',
          tabBorder: 'border-r border-amber-100/40',
          brandGlow: 'from-amber-400 to-amber-300 text-slate-950 shadow-amber-500/10',
          telegramBtn: 'bg-amber-800 hover:bg-amber-750 text-white border-white/20'
        };
      case 'dark-luxury-coin':
        return {
          topBar: 'bg-[#001f54]/90 text-white border-b border-white/5',
          nav: 'bg-[#0a0f24]/85 border-b border-slate-900 text-slate-400',
          tabActive: 'text-cyan-400 bg-white/5 border-b-2 border-cyan-400 font-extrabold',
          tabInactive: 'text-slate-400 hover:bg-white/5 hover:text-slate-200',
          tabBorder: 'border-r border-slate-950/55',
          brandGlow: 'from-cyan-400 to-blue-500 text-slate-950 shadow-cyan-500/10',
          telegramBtn: 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white border-cyan-400/20'
        };
      case 'card-suit-green':
        return {
          topBar: 'bg-[#022c22]/90 text-white border-b border-white/5',
          nav: 'bg-[#064e3b]/85 border-b border-emerald-950/50 text-emerald-150/80',
          tabActive: 'text-amber-400 bg-white/5 border-b-2 border-amber-400 font-extrabold',
          tabInactive: 'text-emerald-200/60 hover:bg-white/5 hover:text-white',
          tabBorder: 'border-r border-emerald-950/40',
          brandGlow: 'from-amber-400 to-yellow-300 text-slate-950 shadow-amber-500/10',
          telegramBtn: 'bg-gradient-to-r from-amber-500 to-emerald-600 hover:from-amber-400 hover:to-emerald-500 text-white border-amber-400/20'
        };
      default: // 'white' or default
        return {
          topBar: 'bg-gradient-to-r from-[#003a92] to-[#0054cc]/95 text-white border-b border-blue-900/10',
          nav: 'bg-white border-b border-slate-200 text-slate-500',
          tabActive: 'text-[#b91c1c] bg-slate-50/50 border-b-2 border-[#b91c1c] font-extrabold',
          tabInactive: 'text-slate-500 hover:bg-slate-50/50 hover:text-slate-800',
          tabBorder: 'border-r border-slate-100',
          brandGlow: 'from-amber-400 to-amber-300 text-slate-950 shadow-blue-500/10',
          telegramBtn: 'bg-[#16a34a] hover:bg-[#15803d] text-white border-white/10'
        };
    }
  };

  const hStyles = getHeaderStyles(settings?.backgroundType);

  return (
    <div className="min-h-screen bg-[#ebebeb] flex items-start justify-center">
      <div className={`mobile-container min-h-screen flex flex-col justify-between relative pb-16 ${
        settings?.backgroundType === 'dark-luxury-coin' || settings?.backgroundType === 'card-suit-green'
          ? 'theme-dark-bg'
          : 'text-slate-800'
      }`}>
        
        <AnimatedBackground backgroundType={settings?.backgroundType} />
        
        {/* Render Header depending on Route Type */}
        {isAdminRoute ? (
          <header className="sticky top-0 z-40 bg-slate-900 text-white px-3.5 py-3 flex items-center justify-between border-b border-white/5 select-none shadow-md">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-400 to-blue-500 flex items-center justify-center text-slate-950 font-black text-base shadow">
                ⚙️
              </div>
              <div>
                <strong className="text-xs font-black tracking-wide block leading-none font-header">YONO HUB</strong>
                <span className="text-[9px] text-cyan-300 font-bold uppercase tracking-wider block mt-0.5">Admin Secured Console</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isAuthenticated && (
                <>
                  <button
                    onClick={() => setAdminSubTab(prev => prev === 'dashboard' ? 'crud' : prev === 'crud' ? 'settings' : 'dashboard')}
                    className="text-[9px] font-extrabold text-slate-300 flex items-center gap-1 border border-slate-700 px-2.5 py-1.5 rounded-xl hover:bg-slate-800 cursor-pointer transition-all"
                  >
                    {adminSubTab === 'dashboard' && 'Manage Listings'}
                    {adminSubTab === 'crud' && 'Configure Settings'}
                    {adminSubTab === 'settings' && 'View Statistics'}
                  </button>
                  <button
                    onClick={logout}
                    className="text-[9px] font-extrabold text-rose-400 flex items-center gap-1 border border-rose-500/20 px-2.5 py-1.5 rounded-xl hover:bg-rose-500/10 cursor-pointer transition-all"
                  >
                    <LogOut size={10} />
                    Logout
                  </button>
                </>
              )}
              <button
                onClick={() => navigate('/')}
                className="text-[9px] font-extrabold text-slate-300 flex items-center gap-1 border border-slate-700 px-2.5 py-1.5 rounded-xl hover:bg-slate-800 cursor-pointer transition-all"
              >
                Public Site
              </button>
            </div>
          </header>
        ) : (
          <header className="sticky top-0 z-40 w-full select-none shadow-md backdrop-blur-md">
            {/* Top Bar */}
            <div className={`px-3.5 py-2.5 flex items-center justify-between transition-all duration-300 ${hStyles.topBar}`}>
              <div className="flex items-center gap-2 cursor-pointer group" onClick={() => navigate('/')}>
                {settings?.headerLogo ? (
                  <img
                    src={settings.headerLogo}
                    alt={settings.headerTitle || "Logo"}
                    className="w-8 h-8 rounded-lg object-cover bg-white border border-white/20 shadow"
                  />
                ) : (
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-tr ${hStyles.brandGlow} flex items-center justify-center font-black text-base shadow transition-all duration-300 group-hover:scale-105 active:scale-95`}>
                    ⚡
                  </div>
                )}
                <div>
                  <strong className="text-xs font-black tracking-wide block leading-none font-header">
                    {settings?.headerTitle || 'YONO HUB'}
                  </strong>
                  <span className="text-[9px] opacity-90 font-bold uppercase tracking-wider block mt-0.5">
                    {settings?.headerSubtitle || 'Verified APK Lobbies'}
                  </span>
                </div>
              </div>

              <a
                href={settings?.telegramLink || 'https://telegram.me/aaron7512'}
                target="_blank"
                rel="noreferrer noopener nofollow"
                className={`inline-flex items-center gap-1 border text-white font-extrabold text-[10px] px-3 py-1.5 rounded-full active:scale-95 transition-all shadow-md ${hStyles.telegramBtn}`}
              >
                <Send size={11} />
                Join Telegram
              </a>
            </div>

            {/* Scrollable Sub-Navigation tabs */}
            <nav className={`flex overflow-x-auto whitespace-nowrap scrollbar-none text-[10.5px] uppercase transition-all duration-300 ${hStyles.nav}`}>
              <button
                onClick={() => navigate('/')}
                className={`flex-1 min-w-[65px] py-3.5 px-3 transition-all flex items-center justify-center gap-1 ${hStyles.tabBorder} ${
                  path === '/' && !selectedApp ? hStyles.tabActive : hStyles.tabInactive
                }`}
              >
                Home
              </button>
              <button
                onClick={() => navigate('/all-yonoapps')}
                className={`flex-1 min-w-[120px] py-3.5 px-3 transition-all flex items-center justify-center gap-1 ${hStyles.tabBorder} ${
                  path === '/all-yonoapps' ? hStyles.tabActive : hStyles.tabInactive
                }`}
              >
                All Yono Apps
              </button>
              <button
                onClick={() => navigate('/about-us')}
                className={`flex-1 min-w-[85px] py-3.5 px-3 transition-all flex items-center justify-center gap-1 ${hStyles.tabBorder} ${
                  path === '/about-us' ? hStyles.tabActive : hStyles.tabInactive
                }`}
              >
                About Us
              </button>
              <button
                onClick={() => navigate('/contact-us')}
                className={`flex-1 min-w-[95px] py-3.5 px-3 transition-all flex items-center justify-center gap-1 ${hStyles.tabBorder} ${
                  path === '/contact-us' ? hStyles.tabActive : hStyles.tabInactive
                }`}
              >
                Contact Us
              </button>
              <button
                onClick={() => navigate('/privacy-policy')}
                className={`flex-1 min-w-[120px] py-3.5 px-3 transition-all flex items-center justify-center gap-1 ${
                  path === '/privacy-policy' ? hStyles.tabActive : hStyles.tabInactive
                }`}
              >
                Privacy Policy
              </button>
            </nav>
          </header>
        )}

        {/* Content body frame */}
        <main className="flex-1 p-4 w-full relative z-10">
          {loading ? (
            <div className="py-32 flex flex-col items-center justify-center gap-2">
              <RefreshCw className="animate-spin text-[#b91c1c] w-6 h-6" />
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                Loading Lobbies...
              </span>
            </div>
          ) : (
            <>
              {/* Route Matching */}
              {(path === '/' || path.startsWith('/app/')) && (
                selectedApp ? (
                  <AppDetailPage
                    app={selectedApp}
                    apps={apps}
                    onBack={handleBackToListings}
                    onSelectApp={handleSelectApp}
                    settings={settings}
                  />
                ) : (
                  <LandingPage
                    apps={apps}
                    categories={categories}
                    collections={collections}
                    selectedCategory={selectedCategory}
                    setSelectedCategory={setSelectedCategory}
                    onSelectApp={handleSelectApp}
                    setActiveTab={() => {}}
                    settings={settings}
                  />
                )
              )}

              {path === '/all-yonoapps' && (
                <AllYonoAppsPage
                  apps={apps}
                  categories={categories}
                  onSelectApp={handleSelectApp}
                  cardStyle={settings?.cardStyle}
                />
              )}

              {path === '/about-us' && <AboutPage />}

              {path === '/contact-us' && <ContactPage />}

              {path === '/privacy-policy' && <PrivacyPolicyPage />}

              {path === '/admin' && (
                !isAuthenticated ? (
                  <AdminAuth />
                ) : (
                  <div className="space-y-5 animate-fadeIn">
                    
                    {/* Admin Dashboard Navigation Bar */}
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                      <div className="flex gap-4">
                        <button
                          onClick={() => setAdminSubTab('dashboard')}
                          className={`pb-2 text-xs font-bold font-header uppercase tracking-wider transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
                            adminSubTab === 'dashboard'
                              ? 'border-slate-800 text-slate-900 font-black'
                              : 'border-transparent text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <Compass size={12} />
                          STATISTICS
                        </button>
                        
                        <button
                          onClick={() => setAdminSubTab('crud')}
                          className={`pb-2 text-xs font-bold font-header uppercase tracking-wider transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
                            adminSubTab === 'crud'
                              ? 'border-slate-800 text-slate-900 font-black'
                              : 'border-transparent text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <Database size={12} />
                          LISTINGS
                        </button>

                        <button
                          onClick={() => setAdminSubTab('settings')}
                          className={`pb-2 text-xs font-bold font-header uppercase tracking-wider transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
                            adminSubTab === 'settings'
                              ? 'border-slate-800 text-slate-900 font-black'
                              : 'border-transparent text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <Settings size={12} />
                          SETTINGS
                        </button>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <button
                          onClick={fetchData}
                          className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-850 hover:bg-slate-50 transition-all active:scale-95 cursor-pointer shadow-sm"
                        >
                          <RefreshCw size={11} />
                        </button>
                      </div>
                    </div>

                    {/* Content view toggle */}
                    {adminSubTab === 'dashboard' && (
                      <Dashboard
                        analytics={analytics}
                        loading={analyticsLoading}
                        settings={settings}
                        onRefreshSettings={fetchData}
                        onNavigateToManager={() => setAdminSubTab('crud')}
                        viewMode="metrics"
                      />
                    )}

                    {adminSubTab === 'crud' && (
                      <AppsManager
                        apps={apps}
                        categories={categories}
                        onRefresh={() => {
                          fetchData();
                          fetchAnalytics();
                        }}
                      />
                    )}

                    {adminSubTab === 'settings' && (
                      <Dashboard
                        analytics={analytics}
                        loading={analyticsLoading}
                        settings={settings}
                        onRefreshSettings={fetchData}
                        onNavigateToManager={() => setAdminSubTab('crud')}
                        viewMode="settings"
                      />
                    )}
                  </div>
                )
              )}
            </>
          )}
        </main>

        {/* Global Footer rendered on all public pages */}
        {!isAdminRoute && settings && (
          <div className="px-4 pb-4 space-y-4">
            
            {/* Footer Ad Placement Configuration */}
            {settings.footerAdActive && (
              <section className="border border-slate-200 bg-white/80 backdrop-blur-md rounded-2xl shadow-md select-none p-3.5 flex items-center justify-between gap-3 relative overflow-hidden">
                {/* Accent glow background */}
                <div className="absolute -right-6 -bottom-6 w-20 h-20 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />
                
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={settings.footerAdLogo || '/scrapperv2/allrummybonus_com/wp-content/uploads/2025/12/all-rummy-bonus-banner1.jpg'}
                    alt=""
                    className="w-12 h-12 rounded-xl object-cover bg-white border border-slate-200 shrink-0 shadow-xs"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full font-black uppercase tracking-wider inline-block">
                      SPONSORED AD
                    </span>
                    <h4 className="text-xs font-black text-slate-800 truncate">
                      {settings.footerAdName || 'Elite Skill App'}
                    </h4>
                    <p className="text-[10.5px] text-slate-500 leading-tight font-semibold line-clamp-2">
                      {settings.footerAdDesc || 'Get the ultimate rummy and skill gaming experience now.'}
                    </p>
                  </div>
                </div>

                <a
                  href={settings.footerAdLink || '#'}
                  target="_blank"
                  rel="noreferrer noopener nofollow"
                  className="px-3.5 py-2 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-750 text-white font-black text-[10.5px] flex items-center justify-center gap-1 shrink-0 shadow-md active:scale-95 transition-all"
                >
                  📲 GET
                </a>
              </section>
            )}

            {/* Responsible Play warning footer */}
            <footer className="pt-2">
              <div className="bg-[#003a92]/10 border border-[#003a92]/20 rounded-xl p-4 text-center space-y-2">
                <h4 className="text-[#003a92] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1">
                  <ShieldCheck size={13} />
                  Play Responsibly
                </h4>
                <p className="text-[10.5px] text-slate-600 font-semibold leading-relaxed">
                  Skill gaming platforms involve financial risk and can be addictive. Must be at least 18 years old. Users from Andhra Pradesh, Assam, Odisha, Nagaland, Sikkim, Tamil Nadu and Telangana are requested to keep distance from cash lobbies.
                </p>
                <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-widest pt-1">
                  {settings.footerText || '© 2026 Yono Hub'}
                </span>
              </div>
            </footer>
          </div>
        )}

        {/* Sticky Bottom Scroll CTA Banner (Shows top app on scroll) */}
        {showStickyCta && topApp && path === '/' && !selectedApp && !isAdminRoute && (
          <div className="fixed bottom-0 left-0 right-0 z-30 bg-slate-950/95 border-t border-white/10 px-3.5 py-2.5 shadow-2xl">
            <div className="max-w-[480px] mx-auto flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <img src={topApp.logo} alt="" className="w-10 h-10 rounded-xl object-cover border border-white/10 shrink-0 bg-white" />
                <div className="text-left min-w-0">
                  <strong className="text-xs text-white block truncate max-w-[130px] font-black">{topApp.name}</strong>
                  <span className="text-[10px] text-emerald-400 block font-bold">{topApp.bonus} Sign Up Reward</span>
                </div>
              </div>
              <a
                href={`/go/${topApp.slug}`}
                target="_blank"
                rel="noreferrer noopener nofollow"
                className="px-4 py-2.5 rounded-xl btn-download-green text-white font-extrabold text-[11px] shrink-0 cursor-pointer shadow-md"
              >
                ⬇️ Download APK
              </a>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AdminAuthProvider>
      <CompareProvider>
        <MainApp />
      </CompareProvider>
    </AdminAuthProvider>
  );
};
export default App;
