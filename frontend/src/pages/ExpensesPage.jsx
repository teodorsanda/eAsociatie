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
  Receipt,
  Search,
  Plus,
  Eye,
  FileText,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';

const ExpensesPage = () => {
  const { t } = useTranslation();
  const { currentAssociation, isAdmin } = useAuth();
  const [expenseLists, setExpenseLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedList, setSelectedList] = useState(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  useEffect(() => {
    fetchExpenseLists();
  }, [currentAssociation]);

  const fetchExpenseLists = async () => {
    try {
      // Mock data
      const mockLists = [
        {
          id: 1,
          month: 12,
          year: 2024,
          status: 'published',
          totalAmount: 15420.50,
          itemsCount: 12,
          publishedAt: '2024-12-28',
          createdAt: '2024-12-25',
          items: [
            { name: 'Apă rece', amount: 2340.50, allocationType: 'per_person' },
            { name: 'Apă caldă', amount: 3150.00, allocationType: 'per_person' },
            { name: 'Încălzire', amount: 5200.00, allocationType: 'per_surface' },
            { name: 'Electricitate părți comune', amount: 850.00, allocationType: 'per_apartment' },
            { name: 'Salubrizare', amount: 480.00, allocationType: 'per_person' },
            { name: 'Administrator', amount: 2400.00, allocationType: 'per_apartment' },
            { name: 'Fond reparații', amount: 1000.00, allocationType: 'per_surface' },
          ],
        },
        {
          id: 2,
          month: 11,
          year: 2024,
          status: 'published',
          totalAmount: 14850.00,
          itemsCount: 11,
          publishedAt: '2024-11-29',
          createdAt: '2024-11-26',
          items: [],
        },
        {
          id: 3,
          month: 10,
          year: 2024,
          status: 'published',
          totalAmount: 13200.00,
          itemsCount: 10,
          publishedAt: '2024-10-30',
          createdAt: '2024-10-27',
          items: [],
        },
        {
          id: 4,
          month: 1,
          year: 2025,
          status: 'draft',
          totalAmount: 8500.00,
          itemsCount: 6,
          publishedAt: null,
          createdAt: '2025-01-20',
          items: [
            { name: 'Apă rece', amount: 2100.00, allocationType: 'per_person' },
            { name: 'Electricitate', amount: 920.00, allocationType: 'per_apartment' },
            { name: 'Administrator', amount: 2400.00, allocationType: 'per_apartment' },
            { name: 'Fond reparații', amount: 1080.00, allocationType: 'per_surface' },
          ],
        },
      ];
      setExpenseLists(mockLists);
    } catch (error) {
      console.error('Failed to fetch expense lists:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMonthName = (month) => {
    const months = [
      'Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
      'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'
    ];
    return months[month - 1];
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ro-RO', {
      style: 'currency',
      currency: 'RON',
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'published':
        return <Badge variant="success"><CheckCircle2 className="h-3 w-3 mr-1" /> Publicată</Badge>;
      case 'draft':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" /> Ciornă</Badge>;
      case 'pending':
        return <Badge variant="warning"><AlertCircle className="h-3 w-3 mr-1" /> În așteptare</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getAllocationTypeLabel = (type) => {
    switch (type) {
      case 'per_person':
        return t('expenses.perPerson');
      case 'per_surface':
        return t('expenses.perSurface');
      case 'per_apartment':
        return t('expenses.perApartment');
      default:
        return type;
    }
  };

  const filteredLists = expenseLists.filter((list) => {
    const search = searchTerm.toLowerCase();
    const monthName = getMonthName(list.month).toLowerCase();
    return monthName.includes(search) || String(list.year).includes(search);
  });

  const handleView = (list) => {
    setSelectedList(list);
    setIsViewDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded w-1/4" />
        <div className="h-96 bg-muted rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="expenses-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold">{t('expenses.title')}</h1>
          <p className="text-muted-foreground mt-1">
            Gestionează listele lunare de cheltuieli
          </p>
        </div>
        {isAdmin && (
          <Button data-testid="create-expense-list-button">
            <Plus className="h-4 w-4 mr-2" />
            {t('expenses.createList')}
          </Button>
        )}
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Caută după lună, an..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="expenses-search-input"
            />
          </div>
        </CardContent>
      </Card>

      {/* Lists */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">{t('common.all')}</TabsTrigger>
          <TabsTrigger value="published">Publicate</TabsTrigger>
          <TabsTrigger value="draft">Ciorne</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLists.map((list) => (
              <Card
                key={list.id}
                className="cursor-pointer hover:shadow-lg transition-all duration-200"
                onClick={() => handleView(list)}
                data-testid={`expense-list-card-${list.id}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Receipt className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">
                          {getMonthName(list.month)} {list.year}
                        </CardTitle>
                      </div>
                    </div>
                    {getStatusBadge(list.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">{t('expenses.totalAmount')}</span>
                      <span className="font-heading text-xl font-bold">
                        {formatCurrency(list.totalAmount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{t('expenses.items')}</span>
                      <span>{list.itemsCount} articole</span>
                    </div>
                    {list.publishedAt && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        Publicată pe {new Date(list.publishedAt).toLocaleDateString('ro-RO')}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="published">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLists.filter(l => l.status === 'published').map((list) => (
              <Card
                key={list.id}
                className="cursor-pointer hover:shadow-lg transition-all duration-200"
                onClick={() => handleView(list)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      {getMonthName(list.month)} {list.year}
                    </CardTitle>
                    {getStatusBadge(list.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(list.totalAmount)}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="draft">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLists.filter(l => l.status === 'draft').map((list) => (
              <Card
                key={list.id}
                className="cursor-pointer hover:shadow-lg transition-all duration-200"
                onClick={() => handleView(list)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      {getMonthName(list.month)} {list.year}
                    </CardTitle>
                    {getStatusBadge(list.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(list.totalAmount)}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Lista cheltuieli - {selectedList && `${getMonthName(selectedList.month)} ${selectedList.year}`}
            </DialogTitle>
          </DialogHeader>
          {selectedList && (
            <div className="space-y-6 py-4">
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">Total cheltuieli</p>
                  <p className="text-3xl font-heading font-bold">
                    {formatCurrency(selectedList.totalAmount)}
                  </p>
                </div>
                {getStatusBadge(selectedList.status)}
              </div>

              {selectedList.items && selectedList.items.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Articol</TableHead>
                      <TableHead>Tip alocare</TableHead>
                      <TableHead className="text-right">Sumă</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedList.items.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {getAllocationTypeLabel(item.allocationType)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {formatCurrency(item.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            {isAdmin && selectedList?.status === 'draft' && (
              <Button>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Publică lista
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ExpensesPage;
