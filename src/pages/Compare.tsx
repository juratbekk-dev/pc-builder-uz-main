import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeftRight, Star, Truck } from "lucide-react";
import { products, Product, formatPrice, specToKey } from "@/data/products";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Compare() {
  const { t } = useLanguage();
  const gpus = products.filter((p) => p.category === "gpu");
  const cpus = products.filter((p) => p.category === "cpu");
  const allComparable = [...gpus, ...cpus];

  const [left, setLeft] = useState<Product | null>(gpus[0] || null);
  const [right, setRight] = useState<Product | null>(gpus[1] || null);

  const allSpecs = new Set([
    ...Object.keys(left?.specs || {}),
    ...Object.keys(right?.specs || {}),
  ]);

  return (
    <div className="container py-8">
      <h1 className="font-display text-2xl font-bold text-foreground mb-2">{t("compare.title")}</h1>
      <p className="text-muted-foreground text-sm mb-8">{t("compare.subtitle")}</p>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {[{ value: left, set: setLeft }, { value: right, set: setRight }].map((side, i) => (
          <div key={i}>
            <select
              value={side.value?.id || ""}
              onChange={(e) => side.set(allComparable.find((p) => p.id === e.target.value) || null)}
              className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
            >
              <option value="">{t("compare.select")}</option>
              {allComparable.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {left && right && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {/* Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {[left, right].map((p) => (
              <div key={p.id} className="rounded-xl border border-border bg-card p-4">
                <img src={p.image} alt={p.name} className="w-full aspect-video rounded-lg object-cover mb-3" />
                <h3 className="font-semibold text-foreground mb-1">{p.name}</h3>
                <div className="flex items-center gap-3 text-sm">
                  <span className="font-display font-bold text-primary">{formatPrice(p.price, t)}</span>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Star className="h-3.5 w-3.5 fill-warning text-warning" /> {p.rating}
                  </span>
                  <span className={`flex items-center gap-1 text-xs ${p.delivery ? "text-success" : "text-muted-foreground"}`}>
                    <Truck className="h-3.5 w-3.5" /> {p.delivery ? t("compare.yes") : t("compare.no")}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Specs comparison */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="grid grid-cols-3 gap-px bg-border text-sm font-semibold">
              <div className="bg-card p-3 text-muted-foreground">{t("compare.feature")}</div>
              <div className="bg-card p-3 text-foreground">{left.name}</div>
              <div className="bg-card p-3 text-foreground">{right.name}</div>
            </div>
            {[...allSpecs].map((spec) => (
              <div key={spec} className="grid grid-cols-3 gap-px bg-border text-sm">
                <div className="bg-card p-3 text-muted-foreground">{specToKey[spec] ? t(specToKey[spec]) : spec}</div>
                <div className="bg-card p-3 text-foreground">{left.specs[spec] || "—"}</div>
                <div className="bg-card p-3 text-foreground">{right.specs[spec] || "—"}</div>
              </div>
            ))}
            <div className="grid grid-cols-3 gap-px bg-border text-sm font-semibold">
              <div className="bg-card p-3 text-muted-foreground">{t("compare.price")}</div>
              <div className={`bg-card p-3 ${left.price <= right.price ? "text-success" : "text-foreground"}`}>{formatPrice(left.price, t)}</div>
              <div className={`bg-card p-3 ${right.price <= left.price ? "text-success" : "text-foreground"}`}>{formatPrice(right.price, t)}</div>
            </div>
          </div>

          {/* FPS comparison */}
          {left.gamingFps && right.gamingFps && (
            <div className="mt-8 rounded-xl border border-border bg-card p-6">
              <h3 className="font-display text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <ArrowLeftRight className="h-5 w-5 text-primary" /> {t("compare.fps")}
              </h3>
              <div className="space-y-3">
                {Object.keys(left.gamingFps).map((game) => {
                  const lFps = left.gamingFps![game] || 0;
                  const rFps = right.gamingFps![game] || 0;
                  const max = Math.max(lFps, rFps, 1);
                  return (
                    <div key={game}>
                      <p className="text-sm text-muted-foreground mb-1">{game}</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-3 rounded-full bg-secondary overflow-hidden">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${(lFps / max) * 100}%` }} />
                          </div>
                          <span className="text-xs font-medium text-foreground w-14 text-right">{lFps} FPS</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-3 rounded-full bg-secondary overflow-hidden">
                            <div className="h-full rounded-full bg-accent" style={{ width: `${(rFps / max) * 100}%` }} />
                          </div>
                          <span className="text-xs font-medium text-foreground w-14 text-right">{rFps} FPS</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
