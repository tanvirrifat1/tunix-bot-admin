import { Inquiry } from './types';

// Sample messages from the "Get In Touch" form, shown until real messages arrive
export const INITIAL_INQUIRIES: Inquiry[] = [
  {
    id: 'inq-1003',
    name: 'Nusrat Jahan',
    email: 'nusrat.jahan@example.com',
    phone: '01712345678',
    message:
      'Hi, I want to buy 5 robots for my office team. Do you offer any bulk discount? Also, how long will delivery take to Chattogram?',
    status: 'New',
    createdAt: '2026-11-30T09:15:00.000Z',
  },
  {
    id: 'inq-1002',
    name: 'Tanvir Ahmed',
    phone: '01898765432',
    message:
      'Is the AI Companion robot available in white colour? I want to gift it to my brother next week.',
    status: 'Contacted',
    createdAt: '2026-11-29T15:40:00.000Z',
  },
  {
    id: 'inq-1001',
    name: 'Sadia Islam',
    email: 'sadia.islam@example.com',
    phone: '01556677889',
    message:
      'My robot battery drains very quickly after 2 weeks of use. Is this covered under warranty? Please let me know the process.',
    status: 'Resolved',
    createdAt: '2026-11-27T11:05:00.000Z',
  },
];
