import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import {
  Megaphone,
  Plus,
  Calendar,
  AlertTriangle,
  Info,
  PartyPopper,
  Search,
} from 'lucide-react';

const AnnouncementsPage = () => {
  const { t } = useTranslation();
  const { isAdmin } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      // Mock data
      const mockAnnouncements = [
        {
          id: 1,
          title: 'Întrerupere apă caldă - Lucrări de mentenanță',
          type: 'urgent',
          content: 'În data de 25 Ianuarie 2025, între orele 10:00-16:00, se vor efectua lucrări de mentenanță la rețeaua de apă caldă. Vă rugăm să vă aprovizionați cu apă în avans. Ne cerem scuze pentru inconveniență.',
          createdAt: '2025-01-20T10:00:00Z',
          createdBy: 'Admin Asociație',
          expiresAt: '2025-01-26T00:00:00Z',
        },
        {
          id: 2,
          title: 'Ședință ordinară a asociației de proprietari',
          type: 'event',
          content: 'Vă invităm la ședința lunară a asociației de proprietari care va avea loc pe data de 28 Ianuarie 2025, ora 18:00, în sala de ședințe de la parter. Ordinea de zi: bilanț financiar 2024, planuri de investiții 2025, diverse.',
          createdAt: '2025-01-18T14:00:00Z',
          createdBy: 'Președinte Asociație',
          expiresAt: '2025-01-29T00:00:00Z',
        },
        {
          id: 3,
          title: 'Lista de cheltuieli Decembrie 2024 a fost publicată',
          type: 'general',
          content: 'Lista de întreținere pentru luna Decembrie 2024 a fost publicată. Termenul de plată este 15 Ianuarie 2025. Pentru detalii, accesați secțiunea Cheltuieli din contul dumneavoastră.',
          createdAt: '2025-01-05T09:00:00Z',
          createdBy: 'Admin Asociație',
          expiresAt: null,
        },
        {
          id: 4,
          title: 'Renovare lift - Programare lucrări',
          type: 'general',
          content: 'În perioada 1-15 Februarie 2025, liftul din scara A va fi oprit pentru modernizare completă. Vă rugăm să folosiți scările sau liftul din scara B. Mulțumim pentru înțelegere!',
          createdAt: '2025-01-15T11:00:00Z',
          createdBy: 'Admin Asociație',
          expiresAt: '2025-02-16T00:00:00Z',
        },
        {
          id: 5,
          title: 'Curățenie generală în blocuri',
          type: 'event',
          content: 'Organizăm o acțiune de curățenie generală a spațiilor comune pe data de 15 Februarie. Voluntarii sunt bineveniți! Vă așteptăm începând cu ora 09:00 în fața blocului.',
          createdAt: '2025-01-12T16:00:00Z',
          createdBy: 'Comitet Bloc',
          expiresAt: '2025-02-16T00:00:00Z',
        },
      ];
      setAnnouncements(mockAnnouncements);
    } catch (error) {
      console.error('Failed to fetch announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'urgent':
        return <AlertTriangle className="h-5 w-5 text-destructive" />;
      case 'event':
        return <PartyPopper className="h-5 w-5 text-info" />;
      default:
        return <Info className="h-5 w-5 text-secondary" />;
    }
  };

  const getTypeBadge = (type) => {
    switch (type) {
      case 'urgent':
        return <Badge variant="destructive">{t('announcements.urgent')}</Badge>;
      case 'event':
        return <Badge variant="info">{t('announcements.event')}</Badge>;
      default:
        return <Badge variant="secondary">{t('announcements.general')}</Badge>;
    }
  };

  const filteredAnnouncements = announcements.filter((announcement) => {
    const search = searchTerm.toLowerCase();
    return (
      announcement.title.toLowerCase().includes(search) ||
      announcement.content.toLowerCase().includes(search)
    );
  });

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded w-1/4" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-muted rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="announcements-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold">{t('announcements.title')}</h1>
          <p className="text-muted-foreground mt-1">
            Anunțuri și notificări importante pentru asociație
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => setIsAddDialogOpen(true)} data-testid="create-announcement-button">
            <Plus className="h-4 w-4 mr-2" />
            {t('announcements.create')}
          </Button>
        )}
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Caută în anunțuri..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="announcements-search-input"
            />
          </div>
        </CardContent>
      </Card>

      {/* Announcements List */}
      <div className="space-y-4">
        {filteredAnnouncements.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Megaphone className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">{t('announcements.noAnnouncements')}</p>
            </CardContent>
          </Card>
        ) : (
          filteredAnnouncements.map((announcement) => (
            <Card
              key={announcement.id}
              className={`transition-all duration-200 hover:shadow-lg ${
                announcement.type === 'urgent' ? 'border-l-4 border-l-destructive' : ''
              }`}
              data-testid={`announcement-card-${announcement.id}`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${
                      announcement.type === 'urgent' ? 'bg-destructive/10' :
                      announcement.type === 'event' ? 'bg-info/10' : 'bg-muted'
                    }`}>
                      {getTypeIcon(announcement.type)}
                    </div>
                    <div className="space-y-1">
                      <CardTitle className="text-lg">{announcement.title}</CardTitle>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{announcement.createdBy}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(announcement.createdAt).toLocaleDateString('ro-RO', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                  {getTypeBadge(announcement.type)}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-line">
                  {announcement.content}
                </p>
                {announcement.expiresAt && (
                  <p className="mt-4 text-xs text-muted-foreground">
                    Expiră: {new Date(announcement.expiresAt).toLocaleDateString('ro-RO')}
                  </p>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Add Announcement Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{t('announcements.create')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Titlu</Label>
              <Input id="title" placeholder="Titlul anunțului" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Tip anunț</Label>
              <select
                id="type"
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="general">{t('announcements.general')}</option>
                <option value="urgent">{t('announcements.urgent')}</option>
                <option value="event">{t('announcements.event')}</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Conținut</Label>
              <textarea
                id="content"
                rows={5}
                className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                placeholder="Descrieți anunțul..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiresAt">Expiră la (opțional)</Label>
              <Input id="expiresAt" type="date" />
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

export default AnnouncementsPage;
