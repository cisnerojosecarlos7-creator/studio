'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageHeader } from '@/components/layout/page-header';
import { useFavorites } from '@/hooks/use-favorites';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Basketball, Football, Futbol, PlusCircle, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const favoriteFormSchema = z.object({
  name: z.string().min(2, { message: 'El nombre debe tener al menos 2 caracteres.' }),
  type: z.enum(['sport', 'league']),
});

type FavoriteFormValues = z.infer<typeof favoriteFormSchema>;

export default function FavoritesPage() {
  const { favoriteSports, favoriteLeagues, addFavorite, removeFavorite, isInitialized } = useFavorites();

  const form = useForm<FavoriteFormValues>({
    resolver: zodResolver(favoriteFormSchema),
    defaultValues: {
      name: '',
      type: 'sport',
    },
  });

  function onSubmit(data: FavoriteFormValues) {
    addFavorite(data);
    form.reset();
  }

  const SportIcon = ({ name }: { name: string }) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('fútbol')) return <Futbol className="h-4 w-4" />;
    if (lowerName.includes('baloncesto')) return <Basketball className="h-4 w-4" />;
    if (lowerName.includes('fútbol americano')) return <Football className="h-4 w-4" />;
    return null;
  };

  const FavoriteList = ({ title, items }: { title: string, items: { id: string, name: string }[] }) => (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {!isInitialized ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
          </div>
        ) : items.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {items.map((item) => (
              <Badge key={item.id} variant="secondary" className="group text-sm px-3 py-1.5">
                <div className="flex items-center gap-2">
                  <SportIcon name={item.name} />
                  <span>{item.name}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5 rounded-full opacity-50 group-hover:opacity-100"
                    onClick={() => removeFavorite(item.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Aún no has añadido favoritos.</p>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title="Favoritos"
        description="Gestiona tus deportes y ligas favoritas para un acceso rápido."
      />

      <div className="mt-8 grid gap-12 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Añadir Nuevo Favorito</CardTitle>
            <CardDescription>Añade un deporte o liga a tu lista de favoritos.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre</FormLabel>
                      <FormControl>
                        <Input placeholder="p.ej., La Liga" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un tipo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="sport">Deporte</SelectItem>
                          <SelectItem value="league">Liga</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Añadir a Favoritos
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <FavoriteList title="Deportes Favoritos" items={favoriteSports} />
          <FavoriteList title="Ligas Favoritas" items={favoriteLeagues} />
        </div>
      </div>
    </div>
  );
}
