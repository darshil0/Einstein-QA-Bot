import { SyntheticOrder } from '../types';

export const SYNTHETIC_ORDERS: SyntheticOrder[] = [
  {
    orderNumber: 'SO-1001',
    customerEmail: 'alice@example.com',
    customerName: 'Alice Morgan',
    status: 'Shipped',
    item: 'Apex Wireless Noise-Cancelling Headphones',
    carrier: 'FedEx Express',
    trackingNumber: 'FX-98214022',
    estimatedDelivery: 'Tomorrow by 4:30 PM',
  },
  {
    orderNumber: 'SO-1002',
    customerEmail: 'bob@example.com',
    customerName: 'Bob Vance',
    status: 'Processing',
    item: 'Trailhead Eco Insulated Water Bottle',
    carrier: 'Pending Fulfillment',
    estimatedDelivery: 'Ships in 1-2 business days from West Coast Hub',
  },
  {
    orderNumber: 'SO-1003',
    customerEmail: 'charlie@example.com',
    customerName: 'Charlie Nguyen',
    status: 'Delivered',
    item: 'Salesforce Developer Technical Backpack',
    carrier: 'UPS Ground',
    trackingNumber: '1Z9999999999999999',
    deliveredDate: 'Yesterday at front porch (Signed by Resident)',
  },
  {
    orderNumber: 'SO-1004',
    customerEmail: 'diana@example.com',
    customerName: 'Diana Prince',
    status: 'Cancelled',
    item: 'Trailblazer Fleece Jacket (Size M)',
    carrier: 'N/A - Refund Processed to Original Payment Method',
  },
];

export const BUSINESS_INFO = {
  companyName: 'Northern Trail Outfitters & Co.',
  hours: {
    weekdays: 'Monday – Friday: 8:00 AM – 8:00 PM EST',
    saturday: 'Saturday: 9:00 AM – 5:00 PM EST',
    sunday: 'Sunday: Closed (Virtual Bot Support Buddy Available 24/7)',
  },
  locations: [
    {
      name: 'Downtown Flagship',
      address: '100 Market Street, Suite 400, San Francisco, CA 94105',
      phone: '(415) 555-0199',
    },
    {
      name: 'East Coast Hub',
      address: '450 Lexington Avenue, Floor 12, New York, NY 10017',
      phone: '(212) 555-0144',
    },
  ],
};
