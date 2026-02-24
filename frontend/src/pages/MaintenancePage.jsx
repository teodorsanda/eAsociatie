import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import {
  Wrench,
  Plus,
  Search,
  AlertCircle,
  Clock,
  CheckCircle2,
  Droplets,
  Zap,
  Thermometer,
  Building,
  User,
  Calendar,
} from 'lucide-react';

const MaintenancePage = () => {
  const { t } = useTranslation();
  const { user, isAdmin } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      // Mock data
      const mockRequests = [
        {
          id: 1,
          title: 'Conductă spartă la baie',
          category: 'plumbing',
          priority: 'high',
          status: 'in_progress',
          description: 'Pierdere de apă la conducta de sub chiuvetă. Necesită intervenție urgentă.',
          apartmentNumber: '12',
          submittedBy: 'Ion Popescu',
          submittedAt: '2025-01-20T10:30:00Z',
          assignedTo: 'SC Instalații SRL',
          estimatedCost: 450,
          notes: 'Technician programat pentru 22 Ianuarie',
        },
        {
          id: 2,
          title: 'Bec ars pe hol - Scara A, etaj 3',
          category: 'electrical',
          priority: 'low',
          status: 'open',
          description: 'Becul de pe holul comun de la etajul 3, scara A, este ars.',
          apartmentNumber: null,
          submittedBy: 'Maria Ionescu',
          submittedAt: '2025-01-19T15:00:00Z',
          assignedTo: null,
          estimatedCost: null,
        },
        {
          id: 3,
          title: 'Calorifer nu încălzește',
          category: 'hvac',
          priority: 'medium',
          status: 'open',
          description: 'Calorifrul din dormitor nu se încălzește deloc, deși celelalte funcționează normal.',
          apartmentNumber: '8',
          submittedBy: 'Andrei Popa',
          submittedAt: '2025-01-18T09:00:00Z',
          assignedTo: null,
          estimatedCost: null,
        },
        {
          id: 4,
          title: 'Interfon defect',
          category: 'electrical',
          priority: 'medium',
          status: 'resolved',
          description: 'Interfonul nu funcționează - nu pot deschide ușa de la intrare.',
          apartmentNumber: '5',
          submittedBy: 'Elena Radu',
          submittedAt: '2025-01-10T14:00:00Z',
          assignedTo: 'SC Electro Service',
          resolvedAt: '2025-01-12T11:00:00Z',
          estimatedCost: 150,
          actualCost: 120,
        },
        {
          id: 5,
          title: 'Fisură în perete exterior',
          category: 'structural',
          priority: 'high',
          status: 'in_progress',
          description: 'Fisură vizibilă în peretele exterior al blocului, la nivelul etajului 4.',
          apartmentNumber: null,
          submittedBy: 'Admin Asociație',
          submittedAt: '2025-01-15T08:00:00Z',
          assignedTo: 'SC Construcții Expert',
          estimatedCost: 2500,
          notes: 'În curs de evaluare tehnică',
        },
      ];
      setRequests(mockRequests);
    } catch (error) {
      console.error('Failed to fetch maintenance requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'plumbing':
        return <Droplets className="h-5 w-5 text-blue-500" />;
      case 'electrical':
        return <Zap className="h-5 w-5 text-yellow-500" />;
      case 'hvac':
        return <Thermometer className="h-5 w-5 text-orange-500" />;
      case 'structural':
        return <Building className="h-5 w-5 text-gray-500" />;
      default:
        return <Wrench className="h-5 w-5" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'resolved':
        return <Badge variant="success"><CheckCircle2 className="h-3 w-3 mr-1" /> {t('maintenance.resolved')}</Badge>;
      case 'in_progress':
        return <Badge variant="warning"><Clock className="h-3 w-3 mr-1" /> {t('maintenance.inProgress')}</Badge>;
      default:
        return <Badge variant="secondary"><AlertCircle className="h-3 w-3 mr-1" /> {t('maintenance.open')}</Badge>;
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'critical':
        return <Badge variant="destructive">{t('maintenance.critical')}</Badge>;
      case 'high':
        return <Badge variant="destructive">{t('maintenance.high')}</Badge>;
      case 'medium':
        return <Badge variant="warning">{t('maintenance.medium')}</Badge>;
      default:
        return <Badge variant="outline">{t('maintenance.low')}</Badge>;
    }
  };

  const filteredRequests = requests.filter((request) => {
    const search = searchTerm.toLowerCase();
    return (
      request.title.toLowerCase().includes(search) ||
      request.description.toLowerCase().includes(search)
    );
  });

  const handleView = (request) => {
    setSelectedRequest(request);
    setIsViewDialogOpen(true);
  };

  const formatCurrency = (amount) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('ro-RO', {
      style: 'currency',
      currency: 'RON',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded w-1/4" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-48 bg-muted rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="maintenance-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold">{t('maintenance.title')}</h1>
          <p className="text-muted-foreground mt-1">
            Gestionează cererile de întreținere și reparații
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} data-testid="submit-request-button">
          <Plus className="h-4 w-4 mr-2" />
          {t('maintenance.submit')}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-secondary/10">
                <AlertCircle className="h-5 w-5 text-secondary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{requests.filter(r => r.status === 'open').length}</p>
                <p className="text-sm text-muted-foreground">Deschise</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <Clock className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{requests.filter(r => r.status === 'in_progress').length}</p>
                <p className="text-sm text-muted-foreground">În lucru</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{requests.filter(r => r.status === 'resolved').length}</p>
                <p className="text-sm text-muted-foreground">Rezolvate</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-destructive/10">
                <AlertCircle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{requests.filter(r => r.priority === 'high' || r.priority === 'critical').length}</p>
                <p className="text-sm text-muted-foreground">Urgente</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Caută cereri..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="maintenance-search-input"
            />
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">{t('common.all')}</TabsTrigger>
          <TabsTrigger value="open">Deschise</TabsTrigger>
          <TabsTrigger value="in_progress">În lucru</TabsTrigger>
          <TabsTrigger value="resolved">Rezolvate</TabsTrigger>
        </TabsList>

        {['all', 'open', 'in_progress', 'resolved'].map((tab) => (
          <TabsContent key={tab} value={tab}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRequests
                .filter(r => tab === 'all' || r.status === tab)
                .map((request) => (
                  <Card
                    key={request.id}
                    className="cursor-pointer hover:shadow-lg transition-all duration-200"
                    onClick={() => handleView(request)}
                    data-testid={`maintenance-card-${request.id}`}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-lg bg-muted">
                            {getCategoryIcon(request.category)}
                          </div>
                          <div>
                            <CardTitle className="text-base line-clamp-1">{request.title}</CardTitle>
                            <p className="text-xs text-muted-foreground">
                              {request.apartmentNumber ? `Apt. ${request.apartmentNumber}` : 'Spațiu comun'}
                            </p>
                          </div>
                        </div>
                        {getPriorityBadge(request.priority)}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {request.description}
                      </p>
                      <div className="flex items-center justify-between">
                        {getStatusBadge(request.status)}
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(request.submittedAt).toLocaleDateString('ro-RO')}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedRequest && getCategoryIcon(selectedRequest.category)}
              {selectedRequest?.title}
            </DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2">
                {getStatusBadge(selectedRequest.status)}
                {getPriorityBadge(selectedRequest.priority)}
                <Badge variant="outline">
                  {t(`maintenance.${selectedRequest.category}`)}
                </Badge>
              </div>

              <div className="space-y-2">
                <Label className="text-muted-foreground">Descriere</Label>
                <p>{selectedRequest.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Locație</Label>
                  <p>{selectedRequest.apartmentNumber ? `Apartament ${selectedRequest.apartmentNumber}` : 'Spațiu comun'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Trimis de</Label>
                  <p>{selectedRequest.submittedBy}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Data</Label>
                  <p>{new Date(selectedRequest.submittedAt).toLocaleDateString('ro-RO')}</p>
                </div>
                {selectedRequest.assignedTo && (
                  <div>
                    <Label className="text-muted-foreground">Asignat la</Label>
                    <p>{selectedRequest.assignedTo}</p>
                  </div>
                )}
                {selectedRequest.estimatedCost && (
                  <div>
                    <Label className="text-muted-foreground">Cost estimat</Label>
                    <p>{formatCurrency(selectedRequest.estimatedCost)}</p>
                  </div>
                )}
                {selectedRequest.actualCost && (
                  <div>
                    <Label className="text-muted-foreground">Cost final</Label>
                    <p>{formatCurrency(selectedRequest.actualCost)}</p>
                  </div>
                )}
              </div>

              {selectedRequest.notes && (
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Note</Label>
                  <p className="text-sm bg-muted p-3 rounded-lg">{selectedRequest.notes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            {isAdmin && selectedRequest?.status !== 'resolved' && (
              <Button>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Marchează rezolvat
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Request Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('maintenance.submit')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Titlu</Label>
              <Input id="title" placeholder="Descrieți problema pe scurt" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">{t('maintenance.category')}</Label>
              <select
                id="category"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="plumbing">{t('maintenance.plumbing')}</option>
                <option value="electrical">{t('maintenance.electrical')}</option>
                <option value="hvac">{t('maintenance.hvac')}</option>
                <option value="structural">{t('maintenance.structural')}</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">{t('maintenance.priority')}</Label>
              <select
                id="priority"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="low">{t('maintenance.low')}</option>
                <option value="medium">{t('maintenance.medium')}</option>
                <option value="high">{t('maintenance.high')}</option>
                <option value="critical">{t('maintenance.critical')}</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">{t('maintenance.description')}</Label>
              <textarea
                id="description"
                rows={4}
                className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                placeholder="Descrieți problema în detaliu..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="apartment">Apartament (opțional)</Label>
              <Input id="apartment" placeholder="Lăsați gol pentru spații comune" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={() => setIsAddDialogOpen(false)}>
              {t('common.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MaintenancePage;
