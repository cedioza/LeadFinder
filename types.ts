
export interface Property {
  id: string;
  title: string;
  location: string;
  price: number;
  aiEstimate: number;
  sqft: number;
  beds: number;
  baths: number;
  timeAgo: string;
  imageUrl: string;
  badge?: string;
  source?: string;
  analysis?: {
    urgency: string;
    reason: string;
    renovation: string;
    marketInsight: string;
  };
  history?: HistoryItem[];
}

export interface HistoryItem {
  date: string;
  label: string;
  description: string;
  value?: string;
  type: 'active' | 'price-drop' | 'off-market';
}

export enum LeadStatus {
  NEW = 'New Lead',
  CALL_MADE = 'Call Made',
  VISIT_SCHEDULED = 'Visit Scheduled',
  CONTRACT_SIGNED = 'Contract Signed'
}

export interface Lead {
  id: string;
  property: Property;
  status: LeadStatus;
  stagnantDays?: number;
  nextFollowUp?: string;
}
