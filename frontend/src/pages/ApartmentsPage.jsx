import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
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
  Building2,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Users,
  Droplets,
  Zap,
  Flame,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const ApartmentsPage = () => {
  const { t } = useTranslation();
  const { currentAssociation, isAdmin } = useAuth();
  const [apartments, setApartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApartment, setSelectedApartment] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchApartments();
  }, [currentAssociation]);

  const fetchApartments = async () => {
    try {
      // Mock data for demonstration
      const mockApartments = Array.from({ length: 48 }, (_, i) => ({
        id: i + 1,
        apartmentNumber: String(i + 1),
        staircase: i < 24 ? 'A' : 'B',
        floor: Math.floor((i % 24) / 4),
        surfaceArea: 45 + Math.floor(Math.random() * 60),
        sharePercentage: (2 + Math.random()).toFixed(2),
        numberOfOccupants: 1 + Math.floor(Math.random() * 4),
        owner: {
          firstName: ['Ion', 'Maria', 'Andrei', 'Elena', 'Mihai'][Math.floor(Math.random() * 5)],
          lastName: ['Popescu', 'Ionescu', 'Popa', 'Radu', 'Stan'][Math.floor(Math.random() * 5)],
        },
        balance: Math.floor(Math.random() * 1000) - 200,
        hasWaterMeter: Math.random() > 0.2,
        hasGasMeter: Math.random() > 0.3,
        hasElectricityMeter: Math.random() > 0.1,
        isActive: true,
      }));
      setApartments(mockApartments);
    } catch (error) {
      console.error('Failed to fetch apartments:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredApartments = apartments.filter((apt) => {
    const search = searchTerm.toLowerCase();
    return (
      apt.apartmentNumber.toLowerCase().includes(search) ||
      apt.staircase.toLowerCase().includes(search) ||
      `${apt.owner?.firstName} ${apt.owner?.lastName}`.toLowerCase().includes(search)
    );
  });

  const paginatedApartments = filteredApartments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredApartments.length / itemsPerPage);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ro-RO', {
      style: 'currency',
      currency: 'RON',
    }).format(amount);
  };

  const handleEdit = (apartment) => {
    setSelectedApartment(apartment);
    setIsDialogOpen(true);
  };

  const handleView = (apartment) => {
    setSelectedApartment(apartment);
    setIsViewDialogOpen(true);
  };

  const handleAddNew = () => {
    setSelectedApartment(null);
    setIsDialogOpen(true);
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
    <div className="space-y-6" data-testid="apartments-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold">{t('apartments.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {filteredApartments.length} apartamente în {currentAssociation?.name || 'asociație'}
          </p>
        </div>
        {isAdmin && (
          <Button onClick={handleAddNew} data-testid="add-apartment-button">
            <Plus className="h-4 w-4 mr-2" />
            {t('apartments.addNew')}
          </Button>
        )}
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={`${t('common.search')} apartamente, proprietari...`}
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="apartments-search-input"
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
                <TableHead>{t('apartments.number')}</TableHead>
                <TableHead>{t('apartments.staircase')}</TableHead>
                <TableHead>{t('apartments.floor')}</TableHead>
                <TableHead>{t('apartments.surface')}</TableHead>
                <TableHead>{t('apartments.occupants')}</TableHead>
                <TableHead>{t('apartments.owner')}</TableHead>
                <TableHead>{t('apartments.meters')}</TableHead>
                <TableHead className="text-right">{t('apartments.balance')}</TableHead>
                <TableHead className="w-[100px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedApartments.map((apartment) => (
                <TableRow key={apartment.id} data-testid={`apartment-row-${apartment.id}`}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Building2 className="h-4 w-4 text-primary" />
                      </div>
                      {apartment.apartmentNumber}
                    </div>
                  </TableCell>
                  <TableCell>{apartment.staircase}</TableCell>
                  <TableCell>{apartment.floor}</TableCell>
                  <TableCell>{apartment.surfaceArea} mp</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      {apartment.numberOfOccupants}
                    </div>
                  </TableCell>
                  <TableCell>
                    {apartment.owner?.firstName} {apartment.owner?.lastName}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {apartment.hasWaterMeter && (
                        <Droplets className="h-4 w-4 text-blue-500" title="Apă" />
                      )}
                      {apartment.hasGasMeter && (
                        <Flame className="h-4 w-4 text-orange-500" title="Gaz" />
                      )}
                      {apartment.hasElectricityMeter && (
                        <Zap className="h-4 w-4 text-yellow-500" title="Electricitate" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className={apartment.balance >= 0 ? 'text-success' : 'text-destructive'}>
                      {formatCurrency(apartment.balance)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleView(apartment)}
                        data-testid={`view-apartment-${apartment.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {isAdmin && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(apartment)}
                            data-testid={`edit-apartment-${apartment.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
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
                {Math.min(currentPage * itemsPerPage, filteredApartments.length)} din{' '}
                {filteredApartments.length}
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

      {/* View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Apartament {selectedApartment?.apartmentNumber}, Scara {selectedApartment?.staircase}
            </DialogTitle>
          </DialogHeader>
          {selectedApartment && (
            <div className="grid grid-cols-2 gap-6 py-4">
              <div className="space-y-4">
                <div>
                  <Label className="text-muted-foreground">Etaj</Label>
                  <p className="font-medium">{selectedApartment.floor}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Suprafață</Label>
                  <p className="font-medium">{selectedApartment.surfaceArea} mp</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Cotă parte</Label>
                  <p className="font-medium">{selectedApartment.sharePercentage}%</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Număr locatari</Label>
                  <p className="font-medium">{selectedApartment.numberOfOccupants}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <Label className="text-muted-foreground">Proprietar</Label>
                  <p className="font-medium">
                    {selectedApartment.owner?.firstName} {selectedApartment.owner?.lastName}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Sold curent</Label>
                  <p className={`font-medium ${selectedApartment.balance >= 0 ? 'text-success' : 'text-destructive'}`}>
                    {formatCurrency(selectedApartment.balance)}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Contoare</Label>
                  <div className="flex gap-2 mt-1">
                    <Badge variant={selectedApartment.hasWaterMeter ? 'default' : 'outline'}>
                      <Droplets className="h-3 w-3 mr-1" /> Apă
                    </Badge>
                    <Badge variant={selectedApartment.hasGasMeter ? 'default' : 'outline'}>
                      <Flame className="h-3 w-3 mr-1" /> Gaz
                    </Badge>
                    <Badge variant={selectedApartment.hasElectricityMeter ? 'default' : 'outline'}>
                      <Zap className="h-3 w-3 mr-1" /> Curent
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            {isAdmin && (
              <Button onClick={() => {
                setIsViewDialogOpen(false);
                handleEdit(selectedApartment);
              }}>
                <Edit className="h-4 w-4 mr-2" />
                {t('common.edit')}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit/Add Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedApartment ? t('apartments.edit') : t('apartments.addNew')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="apartmentNumber">{t('apartments.number')}</Label>
                <Input
                  id="apartmentNumber"
                  defaultValue={selectedApartment?.apartmentNumber}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="staircase">{t('apartments.staircase')}</Label>
                <Input
                  id="staircase"
                  defaultValue={selectedApartment?.staircase || 'A'}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="floor">{t('apartments.floor')}</Label>
                <Input
                  id="floor"
                  type="number"
                  defaultValue={selectedApartment?.floor || 0}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="surfaceArea">{t('apartments.surface')}</Label>
                <Input
                  id="surfaceArea"
                  type="number"
                  defaultValue={selectedApartment?.surfaceArea}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="occupants">{t('apartments.occupants')}</Label>
              <Input
                id="occupants"
                type="number"
                defaultValue={selectedApartment?.numberOfOccupants || 1}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={() => setIsDialogOpen(false)}>
              {t('common.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ApartmentsPage;
