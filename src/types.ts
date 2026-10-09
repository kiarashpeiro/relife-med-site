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
  catalogPdfUrl?: string; // Direct downloadable PDF catalog URL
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
  heroHeadline: string;
  heroSubheadline: string;
  heroImage: string;
  storyHeading: string;
  storyText: string;
  storyImage: string;
  // Global Announcements
  announcement: AnnouncementConfig;
}

export interface SecurityAuditLog {
  id: string;
  timestamp: string;
  type: 'auth_success' | 'auth_failed' | 'rate_limit_triggered' | 'xss_blocked' | 'password_changed' | 'database_backup' | 'pentest_simulated';
  details: string;
  severity: 'low' | 'medium' | 'high';
  status: 'BLOCKED' | 'LOGGED' | 'RESOLVED';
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
