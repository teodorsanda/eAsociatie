import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import {
  Building2,
  Users,
  CreditCard,
  TrendingUp,
  TrendingDown,
  Bell,
  Wrench,
  Calendar,
  ChevronRight,
  Plus,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const DashboardPage = () => {
  const { t } = useTranslation();
  const { user, currentAssociation, isAdmin } = useAuth();
  const [stats, setStats] = useState({
    totalApartments: 0,
    totalResidents: 0,
    pendingPayments: 0,
    totalBalance: 0,
  });
  const [announcements, setAnnouncements] = useState([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Always fetch dashboard data once user is logged in
    if (user) {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [user, currentAssociation]);

  const fetchDashboardData = async () => {
    try {
      // Fetch stats - using mock data for now since API may not be connected
      setStats({
        totalApartments: 48,
        totalResidents: 156,
        pendingPayments: 12,
        totalBalance: 45670.50,
      });

      // Mock announcements
      setAnnouncements([
        {
          id: 1,
          title: 'Întrerupere apă caldă',
          type: 'urgent',
          content: 'Întrerupere programată a apei calde pe 15 Ianuarie între orele 10:00-14:00.',
          createdAt: new Date().toISOString(),
        },
        {
          id: 2,
          title: 'Ședință asociație',
          type: 'event',
          content: 'Vă invităm la ședința lunară a asociației pe data de 20 Ianuarie, ora 18:00.',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: 3,
          title: 'Lista cheltuieli Decembrie',
          type: 'general',
          content: 'Lista de cheltuieli pentru luna Decembrie a fost publicată.',
          createdAt: new Date(Date.now() - 172800000).toISOString(),
        },
      ]);

      // Mock maintenance requests
      setMaintenanceRequests([
        {
          id: 1,
          title: 'Conductă spartă etaj 3',
          category: 'plumbing',
          status: 'in_progress',
          priority: 'high',
          apartmentNumber: '12',
        },
        {
          id: 2,
          title: 'Bec ars scara B',
          category: 'electrical',
          status: 'open',
          priority: 'low',
          apartmentNumber: null,
        },
        {
          id: 3,
          title: 'Interfon defect',
          category: 'electrical',
          status: 'resolved',
          priority: 'medium',
          apartmentNumber: '5',
        },
      ]);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'resolved':
        return 'success';
      case 'in_progress':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'urgent':
        return 'destructive';
      case 'event':
        return 'info';
      default:
        return 'secondary';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ro-RO', {
      style: 'currency',
      currency: 'RON',
    }).format(amount);
  };

  const StatCard = ({ icon: Icon, title, value, trend, trendValue, color = 'primary' }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-heading font-bold">{value}</p>
            {trend && (
              <div className={`flex items-center gap-1 text-sm ${trend === 'up' ? 'text-success' : 'text-destructive'}`}>
                {trend === 'up' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                <span>{trendValue}</span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-xl bg-${color}/10`}>
            <Icon className={`h-6 w-6 text-${color}`} style={{ color: color === 'primary' ? 'hsl(var(--primary))' : undefined }} />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-muted rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8" data-testid="dashboard-page">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold">
            {t('dashboard.welcome')}, {user?.firstName}!
          </h1>
          <p className="text-muted-foreground mt-1">
            {currentAssociation?.name || 'Selectează o asociație pentru a începe'}
          </p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <Button asChild>
              <Link to="/expenses/new">
                <Plus className="h-4 w-4 mr-2" />
                {t('expenses.createList')}
              </Link>
            </Button>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={CreditCard}
          title={t('dashboard.totalBalance')}
          value={formatCurrency(stats.totalBalance)}
          trend="up"
          trendValue="+12.5%"
        />
        <StatCard
          icon={Clock}
          title={t('dashboard.pendingPayments')}
          value={stats.pendingPayments}
          color="warning"
        />
        <StatCard
          icon={Building2}
          title={t('dashboard.apartments')}
          value={stats.totalApartments}
        />
        <StatCard
          icon={Users}
          title={t('dashboard.residents')}
          value={stats.totalResidents}
        />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Announcements */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                {t('dashboard.announcements')}
              </CardTitle>
              <CardDescription>Ultimele anunțuri din asociație</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/announcements">
                {t('common.all')}
                <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {announcements.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                {t('announcements.noAnnouncements')}
              </p>
            ) : (
              announcements.map((announcement) => (
                <div
                  key={announcement.id}
                  className="flex items-start gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={getTypeColor(announcement.type)}>
                        {t(`announcements.${announcement.type}`)}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(announcement.createdAt).toLocaleDateString('ro-RO')}
                      </span>
                    </div>
                    <h4 className="font-medium truncate">{announcement.title}</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {announcement.content}
                    </p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Maintenance Requests */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="h-5 w-5" />
                {t('dashboard.maintenanceRequests')}
              </CardTitle>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/maintenance">
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {maintenanceRequests.map((request) => (
              <div
                key={request.id}
                className="flex items-center gap-3 p-3 rounded-lg border bg-card"
              >
                <div className={`p-2 rounded-lg ${
                  request.status === 'resolved' ? 'bg-success/10' :
                  request.status === 'in_progress' ? 'bg-warning/10' : 'bg-muted'
                }`}>
                  {request.status === 'resolved' ? (
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  ) : request.status === 'in_progress' ? (
                    <Clock className="h-4 w-4 text-warning" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{request.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {request.apartmentNumber ? `Apt. ${request.apartmentNumber}` : 'Spațiu comun'}
                  </p>
                </div>
                <Badge variant={getStatusColor(request.status)} className="text-xs">
                  {t(`maintenance.${request.status === 'in_progress' ? 'inProgress' : request.status}`)}
                </Badge>
              </div>
            ))}
            <Button variant="outline" className="w-full" asChild>
              <Link to="/maintenance/new">
                <Plus className="h-4 w-4 mr-2" />
                {t('maintenance.submit')}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>{t('dashboard.quickActions')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
              <Link to="/payments">
                <CreditCard className="h-6 w-6" />
                <span>{t('payments.record')}</span>
              </Link>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
              <Link to="/maintenance/new">
                <Wrench className="h-6 w-6" />
                <span>{t('maintenance.submit')}</span>
              </Link>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
              <Link to="/announcements">
                <Bell className="h-6 w-6" />
                <span>{t('nav.announcements')}</span>
              </Link>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
              <Link to="/meetings">
                <Calendar className="h-6 w-6" />
                <span>{t('nav.meetings')}</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;
