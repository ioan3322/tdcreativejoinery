export const portfolioCategories = [
  { id: "bucatarii", label: "Bucătării", example: "Bucătărie" },
  { id: "dormitoare", label: "Dormitoare", example: null },
  { id: "livinguri", label: "Livinguri", example: "Living" },
  { id: "spatii-comerciale", label: "Spații comerciale", example: null },
  { id: "bai", label: "Băi", example: null },
  { id: "holuri", label: "Holuri", example: null },
  { id: "dressinguri", label: "Dressinguri", example: "Dressing" },
] as const;

export const maxProjectPhotos = 8;
export const maxProjectPhotoBytes = 480 * 1024;
export const maxProjectVideoBytes = 16 * 1024 * 1024;

export type PortfolioProject = {
  id: string;
  title: string;
  category: string;
  description: string;
  updated_at: string;
  photos: { path: string; url: string }[];
  videoPath: string | null;
  videoUrl: string | null;
  exampleImage: string | null;
};
