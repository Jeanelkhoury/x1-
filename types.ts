
export interface BrochureFormData {
  businessName: string;
  industry: string;
  websiteUrl: string;
  socialLinks: string;
  primaryObjective: string;
  targetAudience: string;
  uvp: string;
  keyBenefits: string;
  competitiveAdvantages: string;
  productCatalog: string;
  testimonials: string;
  cta: string;
  language: string;
  brandTone: string;
  formatType: string;
  brandColors: string;
  typography: string;
  logoDescription: string;
  imagePreference: string;
  contactInfo: string;
  images: string[]; // Array of base64 strings or URLs
}

export interface BlueprintResult {
  markdown: string;
}

export enum Step {
  FORM = 'FORM',
  GENERATING = 'GENERATING',
  RESULT = 'RESULT',
  DESIGN_VISION = 'DESIGN_VISION'
}
