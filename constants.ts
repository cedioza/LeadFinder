
import { Property, LeadStatus, Lead } from './types';

export const MOCK_PROPERTIES: Property[] = [
  {
    id: '1',
    title: '3BR Condo • Downtown',
    location: 'Downtown Springfield',
    price: 450000,
    aiEstimate: 475200,
    sqft: 1200,
    beds: 3,
    baths: 2,
    timeAgo: '2h ago',
    badge: 'New',
    source: 'Idealista',
    imageUrl: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    analysis: {
      urgency: 'Inheritance Sale',
      reason: 'Listing history suggests a motivated seller seeking a quick exit after probate.',
      renovation: 'Dated interior finishes. Ideal for investor flip or equity-seeking buyers.',
      marketInsight: 'Only 2 similar properties sold in this zip code in the last 60 days. High probability of multiple offers.'
    },
    history: [
      { date: 'Oct 12, 2023', label: 'Active Listing', description: 'Listed on Springfield MLS & Idealista', value: '$450,000', type: 'active' },
      { date: 'Sep 28, 2023', label: 'Price Drop', description: 'Originally listed at $485,000', value: '-$35,000', type: 'price-drop' },
      { date: 'Jun 2023 - Aug 2023', label: 'Off-Market Period', description: 'Listing expired or withdrawn', type: 'off-market' }
    ]
  },
  {
    id: '2',
    title: '2BR House • North Side',
    location: 'North Side, Springfield',
    price: 385000,
    aiEstimate: 380000,
    sqft: 950,
    beds: 2,
    baths: 1,
    timeAgo: '5h ago',
    badge: 'Price Drop',
    source: 'Fotocasa',
    imageUrl: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
  },
  {
    id: '3',
    title: 'Modern Loft • West End',
    location: 'West End, Springfield',
    price: 520000,
    aiEstimate: 555000,
    sqft: 1500,
    beds: 2,
    baths: 2,
    timeAgo: '1d ago',
    badge: 'Hot Deal',
    source: 'Milanuncios',
    imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
  },
  {
    id: '4',
    title: 'Studio • City Center',
    location: 'City Center, Springfield',
    price: 295000,
    aiEstimate: 292000,
    sqft: 500,
    beds: 1,
    baths: 1,
    timeAgo: '12h ago',
    badge: 'New',
    source: 'Marketplace',
    imageUrl: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
  },
  {
    id: '5',
    title: 'Family Home • East Hills',
    location: 'East Hills, Springfield',
    price: 610000,
    aiEstimate: 605000,
    sqft: 1800,
    beds: 4,
    baths: 3,
    timeAgo: '3d ago',
    badge: 'Price Drop',
    source: 'Idealista',
    imageUrl: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
  },
  {
    id: '6',
    title: 'Suburban Villa • South Gate',
    location: 'South Gate, Springfield',
    price: 425000,
    aiEstimate: 450000,
    sqft: 1100,
    beds: 3,
    baths: 2,
    timeAgo: '1w ago',
    badge: 'New Listing',
    source: 'Fotocasa',
    imageUrl: '/assets/properties/villa.png'
  },
  {
    id: '7',
    title: 'Renovated Apartment • Madrid',
    location: 'Salamanca, Madrid',
    price: 720000,
    aiEstimate: 780000,
    sqft: 1300,
    beds: 3,
    baths: 3,
    timeAgo: '4h ago',
    badge: 'Premium',
    source: 'Idealista',
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
  },
  {
    id: '8',
    title: 'Cozy Loft • Barcelona',
    location: 'Gràcia, Barcelona',
    price: 340000,
    aiEstimate: 360000,
    sqft: 850,
    beds: 1,
    baths: 1,
    timeAgo: '8h ago',
    badge: 'Hot Deal',
    source: 'Milanuncios',
    imageUrl: '/assets/properties/loft.png'
  },
  {
    id: '9',
    title: 'Rural House • Sierra Nord',
    location: 'Guadarrama, Madrid',
    price: 215000,
    aiEstimate: 245000,
    sqft: 1800,
    beds: 4,
    baths: 2,
    timeAgo: '12h ago',
    badge: 'New',
    source: 'Facebook Marketplace',
    imageUrl: '/assets/properties/rural.png'
  },
  {
    id: '10',
    title: 'Penthouse • Valencia',
    location: 'Ruzafa, Valencia',
    price: 480000,
    aiEstimate: 510000,
    sqft: 1200,
    beds: 2,
    baths: 2,
    timeAgo: '1d ago',
    badge: 'Hot Deal',
    source: 'Idealista',
    imageUrl: '/assets/properties/penthouse.png'
  }
];

export const MOCK_LEADS: Lead[] = [
  { id: 'l1', property: MOCK_PROPERTIES[0], status: LeadStatus.NEW, stagnantDays: 2 },
  { id: 'l2', property: MOCK_PROPERTIES[3], status: LeadStatus.NEW },
  { id: 'l3', property: MOCK_PROPERTIES[1], status: LeadStatus.CALL_MADE, stagnantDays: 5, nextFollowUp: 'Tomorrow, 10 AM' },
  { id: 'l4', property: MOCK_PROPERTIES[2], status: LeadStatus.VISIT_SCHEDULED, nextFollowUp: 'Today 2:00 PM' },
  { id: 'l5', property: MOCK_PROPERTIES[5], status: LeadStatus.CONTRACT_SIGNED }
];
