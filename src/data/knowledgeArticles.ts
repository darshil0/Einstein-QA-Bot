import { KnowledgeArticle } from '../types';

export const INITIAL_KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'KA-00101',
    title: '30-Day Return & Exchange Policy',
    category: 'Returns & Refunds',
    summary:
      'Items in original condition with tags attached can be returned within 30 days of delivery for a full refund or exchange.',
    body:
      'We accept returns on all unused merchandise within 30 days of delivery. Returns are free for all members! To initiate a return, visit your order history or ask Support Buddy to look up your order. Once received at our fulfillment center, refunds take 3-5 business days to credit back to your original payment method.',
    keywords: ['return', 'refund', 'exchange', '30 days', 'money back', 'send back'],
    isPublished: true,
    viewCount: 1420,
    lastUpdated: '2026-09-15',
  },
  {
    id: 'KA-00102',
    title: 'Standard & Express Shipping Rates and Timelines',
    category: 'Shipping & Delivery',
    summary:
      'Standard shipping takes 3-5 business days ($5.99, free on orders over $50). Express 2-day delivery is available for $14.99.',
    body:
      'Orders placed before 2:00 PM EST ship same-day from Monday through Friday. Standard delivery is handled by USPS and FedEx Ground (3-5 business days). Express 2-day shipping is handled via FedEx 2Day. Tracking numbers are emailed immediately upon dispatch and can be verified via Support Buddy.',
    keywords: ['shipping', 'delivery', 'carrier', 'fedex', 'usps', 'cost', 'how long', 'timeline', 'rates'],
    isPublished: true,
    viewCount: 980,
    lastUpdated: '2026-09-20',
  },
  {
    id: 'KA-00103',
    title: '2-Year Hardware & Apparel Limited Warranty',
    category: 'Product & Warranty',
    summary:
      'All technical gear and apparel are protected against manufacturer defects and seam failures for 2 full years from purchase.',
    body:
      'Our 2-year warranty covers zippers, seams, waterproofing membranes, and electronic components in smart outdoor equipment. Normal wear-and-tear or accidental damage (like pet tears or burns) is not covered, but can be repaired at nominal cost by our repair clinic.',
    keywords: ['warranty', 'guarantee', 'broken', 'repair', 'defect', 'zipper', 'tear', 'damage'],
    isPublished: true,
    viewCount: 650,
    lastUpdated: '2026-08-30',
  },
  {
    id: 'KA-00104',
    title: 'Modifying or Cancelling an Order After Placement',
    category: 'Billing & Accounts',
    summary:
      'Orders can be cancelled or address modified within 30 minutes of checkout before sending to the warehouse.',
    body:
      'Due to rapid automated fulfillment, orders enter the picking stage quickly. You have a 30-minute grace period post-checkout to edit shipping addresses or cancel the order. If the order has already moved to "Processing" or "Shipped", you can refuse delivery or take advantage of our free 30-day return policy upon arrival.',
    keywords: ['cancel', 'change address', 'modify', 'edit order', 'wrong address', 'stop order'],
    isPublished: true,
    viewCount: 890,
    lastUpdated: '2026-10-01',
  },
  {
    id: 'KA-00105',
    title: 'Accepted Payment Methods and Trailhead Gift Cards',
    category: 'Billing & Accounts',
    summary:
      'We accept Visa, Mastercard, AMEX, Discover, PayPal, Apple Pay, Google Pay, and Trailhead digital gift cards.',
    body:
      'All transactions are processed through 256-bit encrypted gateways. Gift cards can be stacked with one promo code per transaction. We do not store full credit card numbers on file in accordance with PCI-DSS Tier 1 requirements.',
    keywords: ['payment', 'credit card', 'paypal', 'apple pay', 'gift card', 'checkout', 'pay'],
    isPublished: true,
    viewCount: 420,
    lastUpdated: '2026-09-10',
  },
];
