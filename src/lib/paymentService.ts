/**
 * Payment Service — PC Builder UZ
 *
 * ⚠️ TEST MODE NOTICE:
 * This file is configured in TEST MODE. Real payment provider credentials
 * (Click, Payme, etc.) must be added in .env before going live.
 * NEVER store card numbers, CVV, or SMS codes on your server.
 * All sensitive card processing is handled by the official provider's
 * hosted page or approved SDK iframe.
 */

export const PAYMENT_TEST_MODE = true;

// ─── Payment Method Types ───────────────────────────────────────────────────

export type PaymentMethodId =
  | 'uzcard'
  | 'humo'
  | 'visa'
  | 'mastercard'
  | 'cash_on_delivery'
  | 'installment_ipoteka'
  | 'installment_kapitalbank'
  | 'installment_alif'
  | 'installment_murab';

export type PaymentStatus = 'idle' | 'pending' | 'processing' | 'success' | 'failed' | 'cancelled';

export type PaymentProvider = 'click' | 'payme' | 'test' | 'cash' | 'installment';

export interface PaymentMethod {
  id: PaymentMethodId;
  provider: PaymentProvider;
  label: { uz: string; en: string; ru: string };
  description: { uz: string; en: string; ru: string };
  logo: string; // emoji or URL
  color: string;
  available: boolean;
  testMode?: boolean;
}

export interface InstallmentPlan {
  bankId: PaymentMethodId;
  bankName: { uz: string; en: string; ru: string };
  logo: string;
  monthsOptions: number[]; // e.g. [3, 6, 12, 24]
  interestRate: number;    // Annual %, e.g. 24 means 24%
  minAmount: number;       // UZS
  maxAmount: number;       // UZS
  downPaymentPercent: number; // e.g. 20 = 20%
  available: boolean;
  requiredDocuments: { uz: string; en: string; ru: string };
}

export interface PaymentResult {
  status: PaymentStatus;
  transactionId?: string;
  providerUrl?: string;
  errorMessage?: string;
  orderNumber?: string;
}

// ─── Available Payment Methods ───────────────────────────────────────────────

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'uzcard',
    provider: 'click',
    label: { uz: "Uzcard", en: "Uzcard", ru: "Uzcard" },
    description: { uz: "O'zbek plastik kartasi (Click orqali)", en: "Uzbek plastic card (via Click)", ru: "Узбекская карта (через Click)" },
    logo: '💳',
    color: 'from-blue-600 to-blue-800',
    available: PAYMENT_TEST_MODE,
    testMode: true,
  },
  {
    id: 'humo',
    provider: 'payme',
    label: { uz: "Humo", en: "Humo", ru: "Humo" },
    description: { uz: "Humo kartasi (Payme orqali)", en: "Humo card (via Payme)", ru: "Карта Humo (через Payme)" },
    logo: '🟡',
    color: 'from-yellow-500 to-orange-600',
    available: PAYMENT_TEST_MODE,
    testMode: true,
  },
  {
    id: 'visa',
    provider: 'payme',
    label: { uz: "Visa", en: "Visa", ru: "Visa" },
    description: { uz: "Xalqaro Visa karta", en: "International Visa card", ru: "Международная карта Visa" },
    logo: '💙',
    color: 'from-blue-700 to-indigo-900',
    available: PAYMENT_TEST_MODE,
    testMode: true,
  },
  {
    id: 'mastercard',
    provider: 'click',
    label: { uz: "Mastercard", en: "Mastercard", ru: "Mastercard" },
    description: { uz: "Xalqaro Mastercard", en: "International Mastercard", ru: "Международная Mastercard" },
    logo: '🔴',
    color: 'from-red-600 to-orange-700',
    available: PAYMENT_TEST_MODE,
    testMode: true,
  },
  {
    id: 'cash_on_delivery',
    provider: 'cash',
    label: { uz: "Naqd pul (yetkazganda)", en: "Cash on Delivery", ru: "Наличными при доставке" },
    description: { uz: "Kuryer yetkazganda to'lang", en: "Pay when the courier arrives", ru: "Оплата при получении курьеру" },
    logo: '💵',
    color: 'from-green-600 to-emerald-800',
    available: true,
    testMode: false,
  },
];

// ─── Installment Plans ───────────────────────────────────────────────────────

export const INSTALLMENT_PLANS: InstallmentPlan[] = [
  {
    bankId: 'installment_ipoteka',
    bankName: { uz: "Ipoteka-bank", en: "Ipoteka Bank", ru: "Ипотека-банк" },
    logo: '🏦',
    monthsOptions: [3, 6, 12, 24],
    interestRate: 24,
    minAmount: 500_000,
    maxAmount: 100_000_000,
    downPaymentPercent: 20,
    available: PAYMENT_TEST_MODE,
    requiredDocuments: {
      uz: "Passport, STIR, ish joyi ma'lumotnomasi",
      en: "Passport, TIN, employment certificate",
      ru: "Паспорт, ИНН, справка с места работы"
    },
  },
  {
    bankId: 'installment_kapitalbank',
    bankName: { uz: "Kapitalbank", en: "Kapitalbank", ru: "Капиталбанк" },
    logo: '🏛️',
    monthsOptions: [3, 6, 12],
    interestRate: 28,
    minAmount: 200_000,
    maxAmount: 50_000_000,
    downPaymentPercent: 15,
    available: PAYMENT_TEST_MODE,
    requiredDocuments: {
      uz: "Passport, telefon raqami",
      en: "Passport, phone number",
      ru: "Паспорт, номер телефона"
    },
  },
  {
    bankId: 'installment_alif',
    bankName: { uz: "Alif Mobi / Nasiya", en: "Alif Mobi / Nasiya", ru: "Alif Mobi / Рассрочка" },
    logo: '📱',
    monthsOptions: [1, 2, 3, 4, 6],
    interestRate: 0,    // Beiz foiz (0% if paid in time)
    minAmount: 50_000,
    maxAmount: 10_000_000,
    downPaymentPercent: 0,
    available: PAYMENT_TEST_MODE,
    requiredDocuments: {
      uz: "Telefon raqami, Alif Mobi ilovasi",
      en: "Phone number, Alif Mobi app",
      ru: "Номер телефона, приложение Alif Mobi"
    },
  },
  {
    bankId: 'installment_murab',
    bankName: { uz: "Murabaha (Islom moliyasi)", en: "Murabaha (Islamic Finance)", ru: "Мурабаха (Исламские финансы)" },
    logo: '🕌',
    monthsOptions: [6, 12, 24, 36],
    interestRate: 0,  // Profit margin, not interest
    minAmount: 1_000_000,
    maxAmount: 200_000_000,
    downPaymentPercent: 30,
    available: PAYMENT_TEST_MODE,
    requiredDocuments: {
      uz: "Passport, daromad ma'lumotnomasi",
      en: "Passport, income certificate",
      ru: "Паспорт, справка о доходах"
    },
  },
];

// ─── Payment Calculations ────────────────────────────────────────────────────

export function calculateInstallment(
  totalAmount: number,
  plan: InstallmentPlan,
  months: number
): {
  downPayment: number;
  loanAmount: number;
  monthlyPayment: number;
  totalRepayment: number;
  interestAmount: number;
} {
  const downPayment = Math.round((totalAmount * plan.downPaymentPercent) / 100);
  const loanAmount = totalAmount - downPayment;

  let monthlyPayment: number;
  let totalRepayment: number;
  let interestAmount: number;

  if (plan.interestRate === 0) {
    monthlyPayment = Math.round(loanAmount / months);
    totalRepayment = loanAmount;
    interestAmount = 0;
  } else {
    // Monthly interest rate
    const monthlyRate = plan.interestRate / 100 / 12;
    // Annuity formula
    monthlyPayment = Math.round(
      (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
      (Math.pow(1 + monthlyRate, months) - 1)
    );
    totalRepayment = monthlyPayment * months;
    interestAmount = totalRepayment - loanAmount;
  }

  return {
    downPayment,
    loanAmount,
    monthlyPayment,
    totalRepayment: totalRepayment + downPayment,
    interestAmount,
  };
}

// ─── Mock Payment Initiator (Test Mode) ─────────────────────────────────────

/**
 * In TEST MODE, this simulates a payment flow.
 * In PRODUCTION, replace this with the real Click/Payme SDK calls.
 *
 * SECURITY:
 * - Never pass card numbers here. Card entry must be on the provider's page.
 * - Never expose secret_key in frontend.
 * - Provider verification must happen server-side (Supabase Edge Function / backend).
 */
export async function initiatePayment(
  method: PaymentMethod,
  amount: number,
  orderId: string,
  orderNumber: string
): Promise<PaymentResult> {
  if (method.id === 'cash_on_delivery') {
    return {
      status: 'success',
      transactionId: `COD-${Date.now()}`,
      orderNumber,
    };
  }

  if (PAYMENT_TEST_MODE) {
    // Simulate a short processing delay
    await new Promise((r) => setTimeout(r, 1500));

    // In test mode: always succeed for demo purposes
    return {
      status: 'success',
      transactionId: `TEST-${Date.now()}-${method.id.toUpperCase()}`,
      orderNumber,
    };

    // In PRODUCTION, for Click integration:
    // const clickUrl = `https://my.click.uz/services/pay?service_id=YOUR_SERVICE_ID&merchant_id=YOUR_MERCHANT_ID&amount=${amount / 100}&transaction_param=${orderId}&return_url=${encodeURIComponent(window.location.origin + '/payment/callback')}`;
    // return { status: 'pending', providerUrl: clickUrl, orderNumber };

    // In PRODUCTION, for Payme integration:
    // const paymeUrl = `https://checkout.paycom.uz/${btoa(`m=YOUR_MERCHANT_ID;ac.order_id=${orderId};a=${amount};l=uz`)}`;
    // return { status: 'pending', providerUrl: paymeUrl, orderNumber };
  }

  return {
    status: 'failed',
    errorMessage: 'Payment provider not configured. Please set up credentials in .env',
    orderNumber,
  };
}

// ─── Order Number Generator ──────────────────────────────────────────────────

export function generateOrderNumber(): string {
  const now = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `UZ-${now}-${rand}`;
}

// ─── Status Helpers ──────────────────────────────────────────────────────────

export function getPaymentStatusColor(status: PaymentStatus): string {
  switch (status) {
    case 'success': return 'text-emerald-400';
    case 'failed': return 'text-red-400';
    case 'processing':
    case 'pending': return 'text-yellow-400';
    case 'cancelled': return 'text-gray-400';
    default: return 'text-muted-foreground';
  }
}

export function getPaymentStatusBg(status: PaymentStatus): string {
  switch (status) {
    case 'success': return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';
    case 'failed': return 'bg-red-500/10 border-red-500/20 text-red-400';
    case 'processing':
    case 'pending': return 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400';
    case 'cancelled': return 'bg-gray-500/10 border-gray-500/20 text-gray-400';
    default: return 'bg-muted/10 border-border text-muted-foreground';
  }
}
