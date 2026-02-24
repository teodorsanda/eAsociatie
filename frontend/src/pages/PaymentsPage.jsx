import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import {
  CreditCard,
  Search,
  Plus,
  Banknote,
  Building,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const PaymentsPage = () => {
  const { t } = useTranslation();
  const { currentAssociation, isAdmin } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchPayments();
  }, [currentAssociation]);

  const fetchPayments = async () => {
    try {
      // Mock data
      const mockPayments = Array.from({ length: 35 }, (_, i) => ({
        id: i + 1,
        apartmentNumber: String(Math.floor(Math.random() * 48) + 1),
        ownerName: ['Ion Popescu', 'Maria Ionescu', 'Andrei Popa', 'Elena Radu', 'Mihai Stan'][Math.floor(Math.random() * 5)],
        amount: 150 + Math.floor(Math.random() * 500),
        method: ['cash', 'bank_transfer', 'card'][Math.floor(Math.random() * 3)],
        status: ['completed', 'completed', 'completed', 'pending', 'failed'][Math.floor(Math.random() * 5)],
        reference: `PAY-${2024}${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`,
        paymentDate: new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000).toISOString(),
        description: `Plată întreținere ${['Decembrie', 'Noiembrie', 'Octombrie'][Math.floor(Math.random() * 3)]} 2024`,
      }));
      setPayments(mockPayments);
    } catch (error) {
      console.error('Failed to fetch payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ro-RO', {
      style: 'currency',
      currency: 'RON',
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <Badge variant="success"><CheckCircle2 className="h-3 w-3 mr-1" /> {t('payments.completed')}</Badge>;
      case 'pending':
        return <Badge variant="warning"><Clock className="h-3 w-3 mr-1" /> {t('payments.pending')}</Badge>;
      case 'failed':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" /> {t('payments.failed')}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getMethodIcon = (method) => {
    switch (method) {
      case 'cash':
        return <Banknote className="h-4 w-4 text-success" />;
      case 'bank_transfer':
        return <Building className="h-4 w-4 text-blue-500" />;
      case 'card':
        return <CreditCard className="h-4 w-4 text-purple-500" />;
      default:
        return null;
    }
  };

  const filteredPayments = payments.filter((payment) => {
    const search = searchTerm.toLowerCase();
    return (
      payment.apartmentNumber.includes(search) ||
      payment.ownerName.toLowerCase().includes(search) ||
      payment.reference.toLowerCase().includes(search)
    );
  });

  const paginatedPayments = filteredPayments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);

  const totalCompleted = payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0);
  const totalPending = payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded w-1/4" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-24 bg-muted rounded-xl" />
          <div className="h-24 bg-muted rounded-xl" />
          <div className="h-24 bg-muted rounded-xl" />
        </div>
        <div className="h-96 bg-muted rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="payments-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold">{t('payments.title')}</h1>
          <p className="text-muted-foreground mt-1">
            Gestionează și înregistrează plățile
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => setIsAddDialogOpen(true)} data-testid="record-payment-button">
            <Plus className="h-4 w-4 mr-2" />
            {t('payments.record')}
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total încasat</p>
                <p className="text-2xl font-heading font-bold text-success">
                  {formatCurrency(totalCompleted)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle2 className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">În așteptare</p>
                <p className="text-2xl font-heading font-bold text-warning">
                  {formatCurrency(totalPending)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Clock className="h-6 w-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total tranzacții</p>
                <p className="text-2xl font-heading font-bold">{payments.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <CreditCard className="h-6 w-6 text-primary" />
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
              placeholder="Caută după apartament, proprietar, referință..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="payments-search-input"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Referință</TableHead>
                <TableHead>Apartament</TableHead>
                <TableHead>Proprietar</TableHead>
                <TableHead>Descriere</TableHead>
                <TableHead>Metodă</TableHead>
                <TableHead>{t('payments.status')}</TableHead>
                <TableHead>{t('payments.date')}</TableHead>
                <TableHead className="text-right">{t('payments.amount')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedPayments.map((payment) => (
                <TableRow key={payment.id} data-testid={`payment-row-${payment.id}`}>
                  <TableCell className="font-mono text-sm">{payment.reference}</TableCell>
                  <TableCell>Apt. {payment.apartmentNumber}</TableCell>
                  <TableCell>{payment.ownerName}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{payment.description}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getMethodIcon(payment.method)}
                      <span className="capitalize">{t(`payments.${payment.method === 'bank_transfer' ? 'bankTransfer' : payment.method}`)}</span>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(payment.status)}</TableCell>
                  <TableCell>
                    {new Date(payment.paymentDate).toLocaleDateString('ro-RO')}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(payment.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t">
              <p className="text-sm text-muted-foreground">
                Afișează {(currentPage - 1) * itemsPerPage + 1} -{' '}
                {Math.min(currentPage * itemsPerPage, filteredPayments.length)} din{' '}
                {filteredPayments.length}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Payment Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('payments.record')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="apartment">Apartament</Label>
              <Input id="apartment" placeholder="Număr apartament" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">{t('payments.amount')} (RON)</Label>
              <Input id="amount" type="number" placeholder="0.00" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="method">{t('payments.method')}</Label>
              <select
                id="method"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="cash">{t('payments.cash')}</option>
                <option value="bank_transfer">{t('payments.bankTransfer')}</option>
                <option value="card">{t('payments.card')}</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reference">{t('payments.reference')}</Label>
              <Input id="reference" placeholder="Referință bancară (opțional)" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Note</Label>
              <Input id="notes" placeholder="Note adiționale" />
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

export default PaymentsPage;
