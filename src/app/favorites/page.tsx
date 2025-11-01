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
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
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
    if (lowerName.includes('soccer') || lowerName.includes('football')) return <Futbol className="h-4 w-4" />;
    if (lowerName.includes('basketball')) return <Basketball className="h-4 w-4" />;
    if (lowerName.includes('american football')) return <Football className="h-4 w-4" />;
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
          <p className="text-sm text-muted-foreground">No favorites added yet.</p>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title="Favorites"
        description="Manage your favorite sports and leagues for quick access."
      />

      <div className="mt-8 grid gap-12 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Add New Favorite</CardTitle>
            <CardDescription>Add a sport or league to your favorites list.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Premier League" {...field} />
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
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="sport">Sport</SelectItem>
                          <SelectItem value="league">League</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add to Favorites
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <FavoriteList title="Favorite Sports" items={favoriteSports} />
          <FavoriteList title="Favorite Leagues" items={favoriteLeagues} />
        </div>
      </div>
    </div>
  );
}
