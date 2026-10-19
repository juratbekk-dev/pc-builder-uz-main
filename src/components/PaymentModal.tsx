import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Product, formatPrice } from "@/data/products";
import { toast } from "sonner";
import {
  Loader2,
  Package,
  MapPin,
  Phone,
  CheckCircle2,
  CreditCard,
  Banknote,
  Calendar,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  Info,
  Lock,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import {
  PAYMENT_TEST_MODE,
  PAYMENT_METHODS,
  INSTALLMENT_PLANS,
  PaymentMethod,
  InstallmentPlan,
  PaymentStatus,
  calculateInstallment,
  initiatePayment,
  generateOrderNumber,
  getPaymentStatusBg,
} from "@/lib/paymentService";

interface PaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product;
  builderItems?: { name: string; price: number }[];
}

type Step = "contact" | "method" | "installment_config" | "processing" | "result";

const DELIVERY_COST = 50_000;

export default function PaymentModal({
  open,
  onOpenChange,
  product,
  builderItems,
}: PaymentModalProps) {
  const { t, language } = useLanguage();
  const { user } = useAuth();

  const productPrice = builderItems
    ? builderItems.reduce((s, i) => s + i.price, 0)
    : product.price;
  const totalPrice = productPrice + DELIVERY_COST;

  // Steps
  const [step, setStep] = useState<Step>("contact");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  // Payment method
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [selectedInstallment, setSelectedInstallment] = useState<InstallmentPlan | null>(null);
  const [installmentMonths, setInstallmentMonths] = useState(12);

  // Processing & result
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("idle");
  const [orderId, setOrderId] = useState<string>("");
  const [orderNumber, setOrderNumber] = useState<string>("");
  const [transactionId, setTransactionId] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  const installmentCalc = useMemo(() => {
    if (!selectedInstallment) return null;
    return calculateInstallment(totalPrice, selectedInstallment, installmentMonths);
  }, [selectedInstallment, installmentMonths, totalPrice]);

  // Pre-fill profile data
  useEffect(() => {
    if (open && user) {
      supabase
        .from("profiles")
        .select("phone, address")
        .eq("user_id", user.id)
        .single()
        .then(({ data }) => {
          if (data?.phone) setPhone(data.phone);
          if (data?.address) setAddress(data.address);
        });
    }
    if (!open) {
      // Reset
      setStep("contact");
      setSelectedMethod(null);
      setSelectedInstallment(null);
      setInstallmentMonths(12);
      setPaymentStatus("idle");
      setOrderId("");
      setOrderNumber("");
      setTransactionId("");
      setErrorMsg("");
    }
  }, [open, user]);

  const l = (obj: { uz: string; en: string; ru: string }) => obj[language] ?? obj.en;

  // ── Step 1: Contact info → create order skeleton ─────────────────────────

  const handleContactNext = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    // Save profile
    try {
      await supabase
        .from("profiles")
        .update({ phone, address })
        .eq("user_id", user.id);
    } catch (_) {}

    const num = generateOrderNumber();
    setOrderNumber(num);

    // Create order record with pending payment
    try {
      const productName = builderItems
        ? builderItems.map((i) => i.name).join(" + ")
        : product.name;

      const { data, error } = await supabase.from("orders").insert({
        user_id: user.id,
        product_id: product.id,
        product_name: productName,
        product_price: productPrice,
        delivery_cost: DELIVERY_COST,
        total_price: totalPrice,
        phone,
        address,
        status: "pending",
        payment_status: "pending",
        order_number: num,
      }).select("id").single();

      if (error) throw error;
      setOrderId(data.id);
    } catch (_) {
      // Offline / no Supabase — generate a local ID
      setOrderId(`local-${Date.now()}`);
    }

    setStep("method");
  };

  // ── Step 2: Select payment method → process ───────────────────────────────

  const handleMethodSelect = (method: PaymentMethod) => {
    setSelectedMethod(method);
    if (
      method.id === "installment_ipoteka" ||
      method.id === "installment_kapitalbank" ||
      method.id === "installment_alif" ||
      method.id === "installment_murab"
    ) {
      const plan = INSTALLMENT_PLANS.find((p) => p.bankId === method.id);
      setSelectedInstallment(plan ?? null);
      setStep("installment_config");
    }
  };

  const handleInstallmentPlanSelect = (plan: InstallmentPlan) => {
    setSelectedMethod({
      id: plan.bankId,
      provider: "installment",
      label: plan.bankName,
      description: { uz: "", en: "", ru: "" },
      logo: plan.logo,
      color: "from-violet-600 to-purple-800",
      available: plan.available,
    });
    setSelectedInstallment(plan);
    setStep("installment_config");
  };

  // ── Step 3: Process payment ────────────────────────────────────────────────

  const handleConfirmPayment = async () => {
    if (!selectedMethod) return;
    setStep("processing");
    setPaymentStatus("processing");

    try {
      const result = await initiatePayment(selectedMethod, totalPrice, orderId, orderNumber);
      setPaymentStatus(result.status);
      setTransactionId(result.transactionId ?? "");
      setErrorMsg(result.errorMessage ?? "");

      // Record the transaction
      if (user && !orderId.startsWith("local-")) {
        const isInstallment = !!selectedInstallment;
        const txPayload: Record<string, unknown> = {
          order_id: orderId,
          user_id: user.id,
          provider: selectedMethod.provider,
          method: selectedMethod.id,
          amount: totalPrice,
          currency: "UZS",
          status: result.status,
          provider_transaction_id: result.transactionId,
        };

        if (isInstallment && installmentCalc) {
          Object.assign(txPayload, {
            installment_months: installmentMonths,
            installment_monthly_payment: installmentCalc.monthlyPayment,
            installment_down_payment: installmentCalc.downPayment,
            installment_interest_rate: selectedInstallment?.interestRate,
            installment_total_amount: installmentCalc.totalRepayment,
            installment_bank: selectedInstallment ? l(selectedInstallment.bankName) : null,
          });
        }

        try {
          await supabase.from("payment_transactions").insert(txPayload);
        } catch (_) {}

        // Update order status
        if (result.status === "success") {
          try {
            await supabase
              .from("orders")
              .update({
                payment_status: "paid",
                payment_method: selectedMethod.id,
                payment_provider: selectedMethod.provider,
                status: "confirmed",
              })
              .eq("id", orderId);
          } catch (_) {}
        }
      }

      setStep("result");
    } catch (err: unknown) {
      setPaymentStatus("failed");
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
      setStep("result");
    }
  };

  // ── Render helpers ────────────────────────────────────────────────────────

  const payText = {
    selectMethod: { uz: "To'lov usulini tanlang", en: "Select Payment Method", ru: "Выберите способ оплаты" },
    plasticCards: { uz: "Plastik kartalar", en: "Plastic Cards", ru: "Пластиковые карты" },
    installment: { uz: "Bo'lib to'lash / Kredit", en: "Installment / Credit", ru: "Рассрочка / Кредит" },
    cashDelivery: { uz: "Yetkazganda to'lash", en: "Cash on Delivery", ru: "Оплата при доставке" },
    testModeNote: { uz: "🧪 Test rejimi — haqiqiy to'lovlar amalga oshirilmaydi", en: "🧪 Test Mode — no real payments are processed", ru: "🧪 Тестовый режим — реальные платежи не обрабатываются" },
    confirmPay: { uz: "To'lovni tasdiqlash", en: "Confirm Payment", ru: "Подтвердить оплату" },
    processing: { uz: "To'lov amalga oshirilmoqda...", en: "Processing payment...", ru: "Обработка платежа..." },
    orderNum: { uz: "Buyurtma raqami", en: "Order Number", ru: "Номер заказа" },
    paySuccess: { uz: "To'lov muvaffaqiyatli!", en: "Payment Successful!", ru: "Оплата прошла!" },
    payFailed: { uz: "To'lov amalga oshmadi", en: "Payment Failed", ru: "Платёж не прошёл" },
    tryAgain: { uz: "Qayta urinish", en: "Try Again", ru: "Попробовать снова" },
    backToMethod: { uz: "Usulni o'zgartirish", en: "Change Method", ru: "Сменить способ" },
    months: { uz: "oy", en: "months", ru: "мес." },
    monthlyPay: { uz: "Oylik to'lov", en: "Monthly Payment", ru: "Ежемесячный платёж" },
    downPayment: { uz: "Boshlang'ich to'lov", en: "Down Payment", ru: "Первоначальный взнос" },
    totalRepay: { uz: "Jami to'lash", en: "Total Repayment", ru: "Итого к погашению" },
    interestRate: { uz: "Foiz stavkasi", en: "Interest Rate", ru: "Процентная ставка" },
    requiredDocs: { uz: "Kerakli hujjatlar", en: "Required Documents", ru: "Необходимые документы" },
    submitApp: { uz: "Ariza yuborish", en: "Submit Application", ru: "Подать заявку" },
    appStatus: { uz: "Ariza holati", en: "Application Status", ru: "Статус заявки" },
    appPending: { uz: "Ko'rib chiqilmoqda", en: "Under Review", ru: "На рассмотрении" },
    secureNotice: { uz: "Karta ma'lumotlari rasmiy provayder sahifasida kiritiladi. Biz hech qanday karta raqamini saqlamaymiz.", en: "Card details are entered on the official provider's page. We never store card numbers.", ru: "Данные карты вводятся на странице официального провайдера. Мы не храним номера карт." },
    free: { uz: "Bepul", en: "Free", ru: "Бесплатно" },
    chooseMonths: { uz: "Muddat tanlang", en: "Choose Duration", ru: "Выберите срок" },
  };

  const pt = (key: keyof typeof payText) => payText[key][language] ?? payText[key].en;

  // ────────────────────────────────────────────────────────────────────────────

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg border-border bg-card max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-foreground flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            {step === "contact" && t("builder.order")}
            {step === "method" && pt("selectMethod")}
            {step === "installment_config" && pt("installment")}
            {step === "processing" && pt("processing")}
            {step === "result" && (paymentStatus === "success" ? pt("paySuccess") : pt("payFailed"))}
          </DialogTitle>
        </DialogHeader>

        {/* TEST MODE BANNER */}
        {PAYMENT_TEST_MODE && step !== "result" && (
          <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-xs text-amber-400">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {pt("testModeNote")}
          </div>
        )}

        {/* ORDER SUMMARY (always visible except processing/result) */}
        {(step === "contact" || step === "method" || step === "installment_config") && (
          <div className="rounded-xl border border-border bg-secondary/30 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-primary shrink-0" />
              <p className="text-sm font-medium text-foreground truncate">
                {builderItems
                  ? builderItems.map((i) => i.name).join(", ")
                  : product.name}
              </p>
            </div>
            <div className="space-y-1 text-sm pt-2 border-t border-border/50">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("order.prod_price")}</span>
                <span>{formatPrice(productPrice, t)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("order.delivery")}</span>
                <span>{formatPrice(DELIVERY_COST, t)}</span>
              </div>
              <div className="flex justify-between font-bold pt-1.5 border-t border-border/50">
                <span>{t("order.total")}</span>
                <span className="text-gradient-cyan">{formatPrice(totalPrice, t)}</span>
              </div>
              {orderNumber && (
                <div className="flex justify-between text-xs text-muted-foreground pt-1">
                  <span>{pt("orderNum")}</span>
                  <span className="font-mono font-bold text-primary">{orderNumber}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── STEP 1: CONTACT ────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {step === "contact" && (
            <motion.form
              key="contact"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={handleContactNext}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-foreground">
                  <Phone className="h-3.5 w-3.5" /> {t("auth.phone_num")}
                </Label>
                <Input
                  type="tel"
                  placeholder="+998 90 123 45 67"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="bg-secondary/60 border-border"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-foreground">
                  <MapPin className="h-3.5 w-3.5" /> {t("order.delivery_addr")}
                </Label>
                <Input
                  placeholder={t("acc.address_pl")}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  className="bg-secondary/60 border-border"
                />
              </div>
              <Button type="submit" className="w-full">
                {language === "uz" ? "Keyingi →" : language === "ru" ? "Далее →" : "Next →"}
              </Button>
            </motion.form>
          )}

          {/* ── STEP 2: PAYMENT METHOD ─────────────────────────────────── */}
          {step === "method" && (
            <motion.div
              key="method"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              {/* Plastic cards section */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5" /> {pt("plasticCards")}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {PAYMENT_METHODS.filter((m) => m.id !== "cash_on_delivery").map((method) => (
                    <PaymentMethodCard
                      key={method.id}
                      method={method}
                      language={language}
                      onSelect={handleMethodSelect}
                      selected={selectedMethod?.id === method.id}
                    />
                  ))}
                </div>
                {/* Security notice */}
                <div className="flex items-start gap-2 mt-2 text-xs text-muted-foreground bg-secondary/30 rounded-lg p-2.5 border border-border/50">
                  <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5 text-primary" />
                  {pt("secureNotice")}
                </div>
              </div>

              {/* Installment section */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" /> {pt("installment")}
                </p>
                <div className="space-y-2">
                  {INSTALLMENT_PLANS.map((plan) => (
                    <InstallmentPlanCard
                      key={plan.bankId}
                      plan={plan}
                      totalAmount={totalPrice}
                      language={language}
                      onSelect={() => handleInstallmentPlanSelect(plan)}
                    />
                  ))}
                </div>
              </div>

              {/* Cash on delivery */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Banknote className="h-3.5 w-3.5" /> {pt("cashDelivery")}
                </p>
                {PAYMENT_METHODS.filter((m) => m.id === "cash_on_delivery").map((method) => (
                  <button
                    key={method.id}
                    onClick={() => {
                      setSelectedMethod(method);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all duration-200 ${
                      selectedMethod?.id === method.id
                        ? "border-primary/50 bg-primary/5"
                        : "border-border bg-secondary/30 hover:border-primary/30"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-left">
                      <span className="text-xl">{method.logo}</span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{method.label[language]}</p>
                        <p className="text-xs text-muted-foreground">{method.description[language]}</p>
                      </div>
                    </div>
                    {selectedMethod?.id === method.id && (
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              {/* Confirm button */}
              {selectedMethod && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <Button className="w-full" onClick={handleConfirmPayment}>
                    <ShieldCheck className="h-4 w-4 mr-2" />
                    {pt("confirmPay")} — {formatPrice(totalPrice, t)}
                  </Button>
                </motion.div>
              )}

              {/* Back */}
              <button
                onClick={() => setStep("contact")}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-3 w-3" /> {t("detail.back")}
              </button>
            </motion.div>
          )}

          {/* ── STEP 3: INSTALLMENT CONFIG ─────────────────────────────── */}
          {step === "installment_config" && selectedInstallment && (
            <motion.div
              key="installment_config"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/30 p-3">
                <span className="text-2xl">{selectedInstallment.logo}</span>
                <div>
                  <p className="font-bold text-sm text-foreground">{l(selectedInstallment.bankName)}</p>
                  <p className="text-xs text-muted-foreground">
                    {selectedInstallment.interestRate === 0
                      ? (language === "uz" ? "0% foizsiz" : language === "ru" ? "Без процентов (0%)" : "Interest-free (0%)")
                      : `${selectedInstallment.interestRate}% ${language === "uz" ? "yillik" : language === "ru" ? "годовых" : "annual"}`}
                  </p>
                </div>
              </div>

              {/* Month selector */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">{pt("chooseMonths")}</p>
                <div className="flex flex-wrap gap-2">
                  {selectedInstallment.monthsOptions.map((m) => (
                    <button
                      key={m}
                      onClick={() => setInstallmentMonths(m)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-all ${
                        installmentMonths === m
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      {m} {pt("months")}
                    </button>
                  ))}
                </div>
              </div>

              {/* Calculated breakdown */}
              {installmentCalc && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{pt("downPayment")}</span>
                    <span className="font-bold text-foreground">{formatPrice(installmentCalc.downPayment, t)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{pt("monthlyPay")}</span>
                    <span className="font-bold text-primary text-base">{formatPrice(installmentCalc.monthlyPayment, t)}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t border-border/50">
                    <span className="text-muted-foreground">{pt("totalRepay")}</span>
                    <span className="font-bold text-foreground">{formatPrice(installmentCalc.totalRepayment, t)}</span>
                  </div>
                  {selectedInstallment.interestRate > 0 && (
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">{pt("interestRate")}</span>
                      <span className="text-yellow-400">{selectedInstallment.interestRate}% / yil</span>
                    </div>
                  )}
                </div>
              )}

              {/* Required documents */}
              <div className="flex items-start gap-2 rounded-lg bg-secondary/30 border border-border/50 p-3 text-xs text-muted-foreground">
                <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-primary" />
                <span><strong className="text-foreground">{pt("requiredDocs")}:</strong> {l(selectedInstallment.requiredDocuments)}</span>
              </div>

              <Button className="w-full" onClick={handleConfirmPayment}>
                <Sparkles className="h-4 w-4 mr-2" />
                {pt("submitApp")}
              </Button>

              <button
                onClick={() => { setStep("method"); setSelectedMethod(null); setSelectedInstallment(null); }}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-3 w-3" /> {pt("backToMethod")}
              </button>
            </motion.div>
          )}

          {/* ── STEP: PROCESSING ──────────────────────────────────────── */}
          {step === "processing" && (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 flex flex-col items-center gap-4 text-center"
            >
              <div className="relative">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Loader2 className="h-8 w-8 text-primary animate-spin" />
                </div>
                <div className="absolute inset-0 rounded-full bg-primary/5 animate-ping" />
              </div>
              <p className="font-semibold text-foreground">{pt("processing")}</p>
              <p className="text-xs text-muted-foreground">{orderNumber && `${pt("orderNum")}: ${orderNumber}`}</p>
            </motion.div>
          )}

          {/* ── STEP: RESULT ───────────────────────────────────────────── */}
          {step === "result" && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-6 flex flex-col items-center gap-4 text-center"
            >
              {paymentStatus === "success" ? (
                <>
                  <div className="h-20 w-20 rounded-full bg-emerald-500/10 flex items-center justify-center">
                    <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-foreground">{pt("paySuccess")}</h3>
                    {selectedInstallment ? (
                      <p className="text-sm text-muted-foreground">
                        {language === "uz" ? "Arizangiz ko'rib chiqilmoqda. Bank siz bilan bog'lanadi." :
                         language === "ru" ? "Ваша заявка рассматривается. Банк свяжется с вами." :
                         "Your application is under review. The bank will contact you."}
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground">{t("order.contact")}</p>
                    )}
                  </div>
                  {/* Receipt info */}
                  <div className="w-full rounded-xl border border-border bg-secondary/30 p-4 space-y-2 text-left">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{pt("orderNum")}</span>
                      <span className="font-mono font-bold text-primary">{orderNumber}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {language === "uz" ? "To'lov usuli" : language === "ru" ? "Способ оплаты" : "Payment method"}
                      </span>
                      <span className="font-semibold text-foreground">{selectedMethod && l(selectedMethod.label)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{t("order.total")}</span>
                      <span className="font-bold text-gradient-cyan">{formatPrice(totalPrice, t)}</span>
                    </div>
                    {transactionId && (
                      <div className="flex justify-between text-xs text-muted-foreground pt-1.5 border-t border-border/50">
                        <span>Transaction ID</span>
                        <span className="font-mono">{transactionId}</span>
                      </div>
                    )}
                    {selectedInstallment && installmentCalc && (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{pt("monthlyPay")}</span>
                          <span className="font-bold text-primary">{formatPrice(installmentCalc.monthlyPayment, t)} × {installmentMonths}</span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-2 text-xs text-yellow-400 bg-yellow-500/10 rounded-lg px-2 py-1.5">
                          <AlertCircle className="h-3 w-3 shrink-0" />
                          {language === "uz" ? "Haqiqiy kredit shartlari bank tasdiqlashiga bog'liq" :
                           language === "ru" ? "Реальные условия кредита зависят от одобрения банком" :
                           "Actual credit terms depend on bank approval"}
                        </div>
                      </>
                    )}
                  </div>
                  <Button onClick={() => onOpenChange(false)} className="w-full">
                    {t("order.close")}
                  </Button>
                </>
              ) : (
                <>
                  <div className="h-20 w-20 rounded-full bg-red-500/10 flex items-center justify-center">
                    <AlertCircle className="h-10 w-10 text-red-400" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-foreground">{pt("payFailed")}</h3>
                    {errorMsg && <p className="text-sm text-muted-foreground">{errorMsg}</p>}
                  </div>
                  <div className="flex gap-2 w-full">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => { setStep("method"); setPaymentStatus("idle"); }}
                    >
                      {pt("backToMethod")}
                    </Button>
                    <Button className="flex-1" onClick={handleConfirmPayment}>
                      {pt("tryAgain")}
                    </Button>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

function PaymentMethodCard({
  method,
  language,
  onSelect,
  selected,
}: {
  method: PaymentMethod;
  language: string;
  onSelect: (m: PaymentMethod) => void;
  selected: boolean;
}) {
  const l = (o: { uz: string; en: string; ru: string }) => o[language as keyof typeof o] ?? o.en;
  return (
    <motion.button
      onClick={() => onSelect(method)}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`relative flex flex-col items-start gap-1.5 p-3 rounded-xl border transition-all duration-200 text-left overflow-hidden ${
        selected
          ? "border-primary/50 bg-primary/5"
          : "border-border bg-secondary/30 hover:border-primary/30 hover:bg-primary/5"
      }`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${method.color} opacity-5`} />
      <span className="text-2xl relative z-10">{method.logo}</span>
      <p className="text-sm font-bold text-foreground relative z-10">{l(method.label)}</p>
      <p className="text-[10px] text-muted-foreground leading-tight relative z-10">{l(method.description)}</p>
      {method.testMode && (
        <span className="text-[9px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded font-bold">TEST</span>
      )}
      {selected && (
        <div className="absolute top-2 right-2">
          <CheckCircle2 className="h-4 w-4 text-primary" />
        </div>
      )}
    </motion.button>
  );
}

function InstallmentPlanCard({
  plan,
  totalAmount,
  language,
  onSelect,
}: {
  plan: InstallmentPlan;
  totalAmount: number;
  language: string;
  onSelect: () => void;
}) {
  const l = (o: { uz: string; en: string; ru: string }) => o[language as keyof typeof o] ?? o.en;
  const minMonths = plan.monthsOptions[0];
  const calc = calculateInstallment(totalAmount, plan, plan.monthsOptions[Math.floor(plan.monthsOptions.length / 2)]);

  return (
    <motion.button
      onClick={onSelect}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      className="w-full flex items-center justify-between p-3 rounded-xl border border-border bg-secondary/30 hover:border-primary/30 hover:bg-primary/5 transition-all duration-200 text-left"
    >
      <div className="flex items-center gap-3">
        <span className="text-2xl">{plan.logo}</span>
        <div>
          <p className="text-sm font-bold text-foreground">{l(plan.bankName)}</p>
          <p className="text-xs text-muted-foreground">
            {plan.interestRate === 0 ? "0% foizsiz" : `${plan.interestRate}% yillik`}
            {" · "}{minMonths}–{plan.monthsOptions[plan.monthsOptions.length - 1]} oy
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="text-right">
          <p className="text-xs text-muted-foreground">
            {language === "uz" ? "dan" : language === "ru" ? "от" : "from"}
          </p>
          <p className="text-sm font-bold text-primary">
            {new Intl.NumberFormat("uz-UZ").format(calc.monthlyPayment)} {language === "ru" ? "сум/мес" : "so'm/oy"}
          </p>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </div>
    </motion.button>
  );
}
