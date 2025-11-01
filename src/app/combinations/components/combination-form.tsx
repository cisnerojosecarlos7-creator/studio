'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { generateBetCombinations, GenerateBetCombinationsOutput } from '@/ai/flows/generate-bet-combinations';
import { Bot, DollarSign, Loader2, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

const combinationFormSchema = z.object({
  sportsEvents: z.string().min(10, { message: 'Please describe at least one sports event.' }),
  betAmount: z.coerce.number().positive({ message: 'Bet amount must be positive.' }),
  riskLevel: z.enum(['low', 'medium', 'high']),
});

type CombinationFormValues = z.infer<typeof combinationFormSchema>;

export function CombinationForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GenerateBetCombinationsOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<CombinationFormValues>({
    resolver: zodResolver(combinationFormSchema),
    defaultValues: {
      sportsEvents: '',
      betAmount: 100,
      riskLevel: 'medium',
    },
  });

  async function onSubmit(data: CombinationFormValues) {
    setIsLoading(true);
    setResult(null);
    try {
      const combination = await generateBetCombinations(data);
      setResult(combination);
    } catch (error) {
      console.error('Combination generation failed:', error);
      toast({
        variant: 'destructive',
        title: 'Generation Error',
        description: 'Failed to generate combinations. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-12 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Bet Parameters</CardTitle>
          <CardDescription>Provide events and define your betting strategy.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="sportsEvents"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sports Events</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Man City vs Arsenal, odds 1.8 for Man City win.&#10;Lakers vs Celtics, Over 220.5 points at 1.9 odds."
                        rows={6}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      List the events you're interested in, including teams, odds, and outcomes.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="betAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Bet Amount</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="100" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="riskLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Risk Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a risk level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate Combinations'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <div className="space-y-6">
        <Card className="sticky top-24">
          <CardHeader>
             <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle>AI Generated Bets</CardTitle>
                <CardDescription>Optimized bet combinations will appear here.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-semibold">Finding the best combos...</p>
                <p className="text-sm text-muted-foreground">Our AI is crunching the numbers for you.</p>
              </div>
            )}
            {result && !isLoading && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Optimized Combinations</h3>
                  <div className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-md border whitespace-pre-wrap font-mono">
                    {result.combinations}
                  </div>
                </div>

                <Separator />
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500/10 shrink-0 mt-1">
                        <DollarSign className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                        <h4 className="font-semibold">Expected Return</h4>
                        <p className="text-xl font-bold text-green-600">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(result.expectedReturn)}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-yellow-500/10 shrink-0 mt-1">
                        <Shield className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                        <h4 className="font-semibold">Risk Assessment</h4>
                        <p className="text-sm text-muted-foreground">{result.riskAssessment}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {!result && !isLoading && (
              <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                 <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                    <Combine className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="font-semibold">Awaiting Bet Parameters</p>
                <p className="text-sm text-muted-foreground">Fill out the form to get your AI-generated bets.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
