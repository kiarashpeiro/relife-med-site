export type MainCategoryType = 'همه' | 'آتل‌ها' | 'زخم‌تراپی' | 'ربات فیزیوتراپی';
export type SplintSubCategory = 'همه' | 'دست' | 'پا' | 'انگشت' | 'گردن';
export type CategoryType = string;
export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'pre_order';

export interface ProductSpec {
  dimensions: string;
  weight: string;
  materials: string[];
  batteryLife?: string;
  sensors?: string[];
  rangeOfMotion?: string;
  sizes: string[];
  certifications: string[];
  clinicalIndications: string[];
}

export interface Product {
  id: string;
  title: string;
  titleEn: string;
  code: string;
  mainCategory: 'آتل‌ها' | 'زخم‌تراپی' | 'ربات فیزیوتراپی';
  mainCategoryEn: 'Splints' | 'Wound Therapy' | 'Physiotherapy Robotics';
  category: string;
  categoryEn: string;
  shortDesc: string;
  fullDesc: string;
  image: string;
  svgVisualType: 'hand_splint' | 'leg_orthosis' | 'finger_splint' | 'neck_brace' | 'motion_sensor' | 'insole' | 'npwt_vacuum' | 'wound_matrix' | 'hydrogel_spray' | 'robotic_exoskeleton' | 'gait_robot' | 'cpm_robot';
  // Central Database: Live Pricing & Inventory
  price: number; // in Tomans
  isPriceOnInquiry?: boolean;
  stock: number; // quantity available in inventory
  stockStatus: StockStatus;
  discountPercent?: number;
  videoUrl?: string; // Direct MP4 or Aparat/YouTube embed URL
  catalogPdfUrl?: string; // PDF catalog file uploaded to this server (/api/catalog-pdf/...) or legacy external URL
  specs: ProductSpec;
  pdfPages: {
    title: string;
    sections: { heading: string; text: string }[];
  }[];
  videoSteps: {
    time: string;
    title: string;
    description: string;
  }[];
  // v3: rich content, ordering & SEO
  slug?: string;
  gallery?: string[];
  tags?: string[];
  featured?: boolean;
  sortOrder?: number;
  specTable?: { label: string; value: string }[];
  seoTitle?: string;
  seoDescription?: string;
}

export interface TimelineEvent {
  yearFa: string;
  yearEn: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  isHighlight?: boolean;
}

export interface InquiryItem {
  id: string;
  trackingCode: string;
  fullName: string;
  organization?: string;
  phone: string;
  email?: string;
  subject?: string;
  message: string;
  productCode?: string;
  productTitle?: string;
  quantity?: string | number;
  date: string;
  status: 'new' | 'in_progress' | 'quoted' | 'completed';
  type: 'inquiry' | 'contact';
}

export interface BrandPalette {
  primary: string;       // default #3F51B5
  primaryHover: string;  // default #303F9F
  cyan: string;          // default #0BCCEC
  accent: string;        // default #00E676
  dark: string;          // default #212121
  background: string;    // default #F8FAFC
}

export interface AnnouncementConfig {
  enabled: boolean;
  text: string;
  badgeText?: string;
  linkText?: string;
  linkTab?: PageTab;
  type: 'info' | 'highlight' | 'emergency';
}

export interface BrandConfig {
  logoUrl: string | null;
  companyName: string;
  companyNameEn: string;
  legalName: string;
  slogan: string;
  sloganEn: string;
  phone: string;
  email: string;
  salesEmail: string;
  address: string;
  workingHours: string;
  // Global palette
  colors: BrandPalette;
  // Global Hero & Story contents
  heroBadge?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImage: string;
  storyHeading: string;
  storyText: string;
  storyImage: string;
  // Global Announcements
  announcement: AnnouncementConfig;
  // v3: editable homepage sections, trust content, FAQ, about story, category SEO
  homeSections?: HomeSection[];
  certificates?: CertificateItem[];
  partners?: PartnerItem[];
  testimonials?: TestimonialItem[];
  faqs?: FaqItem[];
  about?: AboutContent;
  categorySeo?: Record<string, { title?: string; description?: string }>;
}

export interface HomeSection {
  id: string;
  type: 'hero' | 'featured' | 'categories' | 'story' | 'certificates' | 'testimonials' | 'faq' | 'cta';
  enabled: boolean;
  title?: string;
  subtitle?: string;
  body?: string;
  image?: string;
}
export interface CertificateItem { id: string; title: string; issuer?: string; year?: string; image?: string; description?: string; }
export interface PartnerItem { id: string; name: string; logo?: string; }
export interface TestimonialItem { id: string; name: string; role?: string; text: string; }
export interface FaqItem { question: string; answer: string; }
export interface AboutContent {
  heading?: string;
  intro?: string;
  mission?: string;
  vision?: string;
  image?: string;
  values?: { title: string; text: string }[];
  stats?: { value: string; label: string }[];
}

export interface SecurityAuditLog {
  id: string;
  timestamp: string;
  type: string;
  details: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'BLOCKED' | 'LOGGED' | 'RESOLVED';
  ip?: string | null;
  source?: 'server';
}

export interface SecurityAuditSummary {
  overallScore: number; // 0 - 100
  grade: 'A+' | 'A' | 'B' | 'C' | 'F';
  hashAlgorithm: string;
  failedAttemptsCount: number;
  isRateLimited: boolean;
  rateLimitRemainingSeconds: number;
  testsPassed: number;
  totalTests: number;
}

export interface InventoryStats {
  totalItems: number;
  totalSKUs: number;
  totalStockUnits: number;
  inStockCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalStockValue: number;
  totalInventoryValue: number;
}

export type PageTab = 'home' | 'products' | 'about' | 'contact' | 'admin';
export type Language = 'fa' | 'en';
