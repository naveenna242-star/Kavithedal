
'use server';

/**
 * @fileOverview Generates an order confirmation email.
 * 
 * - generateOrderConfirmationEmail - A function that creates the email content.
 * - OrderConfirmationEmailInput - The input type for the email generation.
 * - OrderConfirmationEmailOutput - The return type for the email generation.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OrderConfirmationEmailInputSchema = z.object({
  orderId: z.string().describe("The unique ID of the order."),
  customerName: z.string().describe("The name of the customer."),
  totalAmount: z.number().describe("The total amount of the order."),
  shippingAddress: z.string().describe("The shipping address for the order."),
  items: z.array(z.object({
    title: z.string(),
    quantity: z.number(),
    price: z.number(),
  })).describe("The items included in the order."),
});
export type OrderConfirmationEmailInput = z.infer<
  typeof OrderConfirmationEmailInputSchema
>;

const OrderConfirmationEmailOutputSchema = z.object({
  subject: z.string().describe("The subject line of the email."),
  body: z.string().describe("The HTML body of the email."),
});
export type OrderConfirmationEmailOutput = z.infer<
  typeof OrderConfirmationEmailOutputSchema
>;

export async function generateOrderConfirmationEmail(
  input: OrderConfirmationEmailInput
): Promise<OrderConfirmationEmailOutput> {
  return orderConfirmationEmailFlow(input);
}

const prompt = ai.definePrompt({
  name: 'orderConfirmationEmailPrompt',
  input: {schema: OrderConfirmationEmailInputSchema},
  output: {schema: OrderConfirmationEmailOutputSchema},
  prompt: `You are an email generation specialist for an online bookstore named Kavithedal.
Generate a friendly and professional order confirmation email.

The email should be in HTML format.
The subject line should be "Your Kavithedal Order Confirmation ({{orderId}})"
The body should:
1. Thank the customer ({{customerName}}) for their order.
2. Confirm the order total: ₹{{totalAmount}}.
3. List the items purchased with their quantity and price.
4. Mention the shipping address: {{shippingAddress}}.
5. End with a friendly closing.

Order ID: {{orderId}}
Customer: {{customerName}}
Total: ₹{{totalAmount}}
Address: {{shippingAddress}}
Items:
{{#each items}}- {{quantity}}x {{title}} (₹{{price}} each)
{{/each}}
`,
});

const orderConfirmationEmailFlow = ai.defineFlow(
  {
    name: 'orderConfirmationEmailFlow',
    inputSchema: OrderConfirmationEmailInputSchema,
    outputSchema: OrderConfirmationEmailOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

    