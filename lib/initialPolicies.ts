import { PolicyDocument } from './types';

// Default policy content. Admins can edit everything from the Policies page.
// Formatting: lines starting with "## " become headings, lines starting with "- " become bullet points.

export const INITIAL_POLICIES: PolicyDocument[] = [
  {
    id: 'privacy',
    title: 'Privacy Policy',
    slug: 'privacy-policy',
    summary: 'How Zovion Tech collects, uses and protects customer information.',
    isPublished: true,
    lastUpdated: '2026-11-30T00:00:00.000Z',
    content: `Zovion Tech ("we", "us", "our") respects your privacy. This policy explains what information we collect when you visit our website or place an order, and how we use it.

## Information We Collect
- Full name, phone number and delivery address you provide when placing an order
- Email address (optional), if you choose to share it
- Order details such as products purchased, quantities and payment method
- Basic technical data such as browser type and pages visited, used to improve the website

## How We Use Your Information
- To confirm, process and deliver your orders
- To contact you by phone, SMS or WhatsApp about your order status
- To provide customer support, warranty service and handle returns
- To improve our products, website and services

## Sharing Your Information
We never sell your personal information. We only share the details needed with trusted partners who help us run the store, such as courier services (for delivery) and payment providers (for bKash, Nagad or card payments).

## Robot Device Privacy
Zovion Tech robots run on local firmware. They do not record, store or upload your conversations, audio or video to our servers.

## Data Security
We use reasonable technical and organisational measures to protect your information. However, no method of transmission over the internet is 100% secure.

## Your Rights
You can ask us to view, correct or delete the personal information we hold about you at any time by contacting our support team.

## Contact Us
For any privacy questions, contact us on WhatsApp at +8801904482088.`,
  },
  {
    id: 'return',
    title: 'Return & Refund Policy',
    slug: 'return-policy',
    summary: 'Eligibility, timelines and process for returns, replacements and refunds.',
    isPublished: true,
    lastUpdated: '2026-11-30T00:00:00.000Z',
    content: `We want you to love your Zovion Tech robot. If something is not right, we are here to help.

## Return Window
You can request a return or replacement within 7 days of receiving your order.

## Eligible for Return
- The product arrived damaged, defective or not working
- You received the wrong product or wrong variant
- Items are missing from the box

## Not Eligible for Return
- Products damaged due to misuse, water, drops or unauthorised repair
- Products returned without the original box, accessories and invoice
- Change of mind after the product has been used or the seal is broken

## How to Request a Return
- Contact us on WhatsApp at +8801904482088 with your order number
- Share clear photos or a short video of the issue
- Our team will verify the request within 48 hours
- Once approved, send the product back with all original accessories and packaging

## Replacements
If a replacement unit is in stock, we will send it free of charge for approved defective or wrong items.

## Refunds
- Approved refunds are processed within 7–10 working days after we receive and inspect the product
- Refunds are sent through the original payment method (bKash, Nagad, bank or card)
- For Cash on Delivery orders, refunds are sent via bKash or Nagad
- Delivery charges are non-refundable unless the return is due to our mistake

## Warranty
Products covered by warranty can be serviced after the return window. Warranty does not cover physical or water damage.`,
  },
  {
    id: 'terms',
    title: 'Terms & Conditions',
    slug: 'terms-and-conditions',
    summary: 'The rules and conditions for using the Zovion Tech website and placing orders.',
    isPublished: true,
    lastUpdated: '2026-11-30T00:00:00.000Z',
    content: `By using the Zovion Tech website and placing an order, you agree to the following terms and conditions.

## Orders
- All orders are subject to availability and confirmation
- We will call or message you to confirm your order before shipping
- We may cancel an order if the product is out of stock, the information provided is incorrect or the order appears fraudulent

## Pricing & Payment
- All prices are listed in Bangladeshi Taka (৳ BDT)
- Prices and offers may change without prior notice
- We accept Cash on Delivery, bKash, Nagad and other payment methods shown at checkout

## Delivery
- Inside Dhaka: usually 1–3 working days
- Outside Dhaka: usually 3–5 working days
- Delivery charges are shown at checkout before you place your order
- Please check the product in front of the delivery person when possible

## Product Information
We try to show product images, specifications and descriptions as accurately as possible. Minor differences in colour or appearance may occur.

## Returns & Refunds
Returns and refunds are handled according to our Return & Refund Policy.

## Use of the Website
You agree not to misuse the website, attempt unauthorised access or use it for any unlawful purpose.

## Limitation of Liability
Zovion Tech is not responsible for indirect damages arising from the use or misuse of our products beyond the purchase price of the product.

## Changes to These Terms
We may update these terms from time to time. The latest version will always be available on this page.

## Governing Law
These terms are governed by the laws of Bangladesh.

## Contact
For questions about these terms, contact us on WhatsApp at +8801904482088.`,
  },
];
