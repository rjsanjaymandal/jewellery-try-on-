export interface UserProfile {
  uid: string;
  email: string;
  createdAt: string;
}

export interface Generation {
  id: string;
  uid: string;
  personImage: string;
  jewelryImage: string;
  resultImage: string;
  category: string;
  prompt?: string;
  createdAt: string;
}

export type JewelryCategory = 'Necklace' | 'Earrings' | 'Bracelet' | 'Ring' | 'Watch' | 'Other';
