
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
    source: 'FSBO',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC16z1NFWwdJ9T69tao8-T4tIlamzeBeHYgrHxF_ANDbiv6kl-HAjAB8oUQ0MzKafpCyxLPfNSLMqGQcOoZdgddy6NkU4o1ful1snII4p_IhXJe-2CG1J8tTrE1ufajyf1Cm_3foRm8PxXeP5od8feLH71xSRsfcVajTbN8qx9MhQOLQUFHKlsHYcTQ7lIaQVzoTOHQElGAVGzxnrm-fA7bSVkB-yEfzsG4qIgeztC-9x_xlQZCmKTAM3-ITLppWCVIVDRKlE1GA84',
    analysis: {
      urgency: 'Inheritance Sale',
      reason: 'Listing history suggests a motivated seller seeking a quick exit after probate.',
      renovation: 'Dated interior finishes. Ideal for investor flip or equity-seeking buyers.',
      marketInsight: 'Only 2 similar properties sold in this zip code in the last 60 days. High probability of multiple offers.'
    },
    history: [
      { date: 'Oct 12, 2023', label: 'Active Listing', description: 'Listed on Springfield MLS & FSBO sites', value: '$450,000', type: 'active' },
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
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAHagdKzE8C_B0SXRorlLai-vevaeOLqVMSRR8O2ke1cRBEy8B_A5oMVs8qDrUVdLVqEDZ5vQuIr0zsxFVIPsnOCZPQB09wr4OBWTYhQVSw7eMqwNts7rFe2lzCX37ehydS8QfnnYvlHDQhwm7uO3-3pJM8dIT99iqgknYqPl_EXe0oVMSuoeVCsnttI9HF4GX9o2YSn1sQTxqKm5P1Wf8THgOk1TzYXyBxrW6Bz7rZo77ZwiCsYhiMsx6OAYV5SXBr0PkjjrNULOg'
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
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBSrEz3zs5BGOuKmmMUQEgTGqU66w4qkJSP1j9Rw2iBAzfIE7Jgk8VMy4Vd5noGRbxPtF1kesGSxzcPw6zJ2KpvKhDPKEq3fj6OcRkYerBsjWz5h-WyaBazdAi3cNoNy7Q2IUzIpVEcLPmx3SRQSE8Z0U74QgcxG8Gmc4f2pc1Z8q3QilcKG1HtzFCKLqxLZdje6xUSbK8vKrRRSYcHdaEe1-J8-mmZ_G39P5O0OS2i9WbkK8K0c6TbhVNwUTa--RI02E2aUPLoklA'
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
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC37zw6uBd6ICANfs5hjSuUpmxS9hPQPBotgsssDNHQQJZ_ZYZsmBr0a9Quf1uZtOh4bW4OfMT2D8fd23cFCkSI4KBgVgv7lgRe9MzHGt0aCa_9xrazGHz8s2QkMhl1eOpmdgGlhPQXknLFp-aaJ4k5X2kzj_RPYQRKEA7QExw9y5a_yuBl0OdebIgloHQR6fZpSI4Uh__U3wl0UBaK7gDfJ_ckFHOBAoXeue1KXhZjEbMbz7EAsrdGYNrRmm4LA2QRM_IUy3gfizc'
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
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDnRvl6kxvWELsrbUmbnl-U-BqugGSIrKpxdMmXDPfbE7A1R4f0SksEfbsiEj6FnG8MArkilufIGqE1_5COEy7mOzkg9lPHyQ-cRBLHXJE4scTSlF7otpiIG1mFih3b_a3BkjL41NfYqILWZ-dNVxQKpQCy8l3kTF7eV2Vm56HEK5baoIeLL9Rx-99_QgApYoJbGFTzOohoQSi5_ug4HBcqVNrfA_gceUr-vehO7i4F8ZPlfouOE1iH4pkXPNz1sTPc5pMvzk6T4RY'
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
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA_0jhf6RIjK0T2Y0eGr2-2XNCIIhzxTqE39UzLdtrW9H0Aj579GzkRRFelooe73Z6vgsVPBwa_FeGXJhi9Z-DeSadFRyCbIFtCYYVMeBFRTbF5Z4iR-Y8gt8AL5ZswlaBcf_3WlGkxg8-A5QPKu5h1Ug1Y2Q1lMGmigr451ShbOnBn3GZ8WqeSNdZmo9U_QIfjdR9azC7XOxM4fJ56jDd9Htqi4JrBkCWDsvbXgM8L_pLg4fmLYzAHVanzTNpIhn5jINAD8lKdXqg'
  }
];

export const MOCK_LEADS: Lead[] = [
  { id: 'l1', property: MOCK_PROPERTIES[0], status: LeadStatus.NEW, stagnantDays: 2 },
  { id: 'l2', property: MOCK_PROPERTIES[3], status: LeadStatus.NEW },
  { id: 'l3', property: MOCK_PROPERTIES[1], status: LeadStatus.CALL_MADE, stagnantDays: 5, nextFollowUp: 'Tomorrow, 10 AM' },
  { id: 'l4', property: MOCK_PROPERTIES[2], status: LeadStatus.VISIT_SCHEDULED, nextFollowUp: 'Today 2:00 PM' },
  { id: 'l5', property: MOCK_PROPERTIES[5], status: LeadStatus.CONTRACT_SIGNED }
];
