// src/ai/flows/calculate-billable-amount.ts
'use server';
/**
 * @fileOverview Calculates the billable amount based on hourly rate and time spent.
 *
 * - calculateBillableAmount - A function that calculates the billable amount.
 * - CalculateBillableAmountInput - The input type for the calculateBillableAmount function.
 * - CalculateBillableAmountOutput - The return type for the calculateBillableAmount function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CalculateBillableAmountInputSchema = z.object({
  hourlyRate: z.number().describe('The hourly rate of the lawyer.'),
  timeElapsedSeconds: z
    .number()
    .describe('The time elapsed in seconds for the task.'),
});
export type CalculateBillableAmountInput =
  z.infer<typeof CalculateBillableAmountInputSchema>;

const CalculateBillableAmountOutputSchema = z.object({
  billableAmount: z
    .number()
    .describe('The calculated billable amount for the task.'),
});
export type CalculateBillableAmountOutput =
  z.infer<typeof CalculateBillableAmountOutputSchema>;

export async function calculateBillableAmount(
  input: CalculateBillableAmountInput
): Promise<CalculateBillableAmountOutput> {
  return calculateBillableAmountFlow(input);
}

const calculateBillableAmountPrompt = ai.definePrompt({
  name: 'calculateBillableAmountPrompt',
  input: {schema: CalculateBillableAmountInputSchema},
  output: {schema: CalculateBillableAmountOutputSchema},
  prompt: `You are a billing expert for lawyers.

You are given the hourly rate of the lawyer, and the time elapsed in seconds.

You must calculate the billable amount by dividing the time elapsed by 3600 to get hours, and then multiplying by the hourly rate.

Hourly rate: {{{hourlyRate}}}
Time elapsed (seconds): {{{timeElapsedSeconds}}}

Calculate the billable amount:`,
});

const calculateBillableAmountFlow = ai.defineFlow(
  {
    name: 'calculateBillableAmountFlow',
    inputSchema: CalculateBillableAmountInputSchema,
    outputSchema: CalculateBillableAmountOutputSchema,
  },
  async input => {
    // const {output} = await calculateBillableAmountPrompt(input);
    // return output!;
    const {hourlyRate, timeElapsedSeconds} = input;
    const billableAmount = (hourlyRate * timeElapsedSeconds) / 3600;
    return {billableAmount: billableAmount};
  }
);
