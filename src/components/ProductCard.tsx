import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Truck, Star } from "lucide-react";
import { Product, formatPrice } from "@/data/products";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { t } = useLanguage();
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: index * 0.06, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <Link
        to={`/product/${product.id}`}
        className="group block card-premium overflow-hidden"
      >
        <div className="aspect-[4/3] bg-secondary/50 overflow-hidden relative">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-60" />
          {product.delivery && (
            <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-lg bg-success/20 backdrop-blur-sm text-success text-[10px] font-semibold border border-success/20">
              <Truck className="h-3 w-3" />
              {t("card.delivery")}
            </div>
          )}
        </div>
        <div className="p-4 space-y-2.5">
          <h3 className="font-semibold text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors duration-300">{product.name}</h3>
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${i < Math.floor(product.rating) ? "fill-warning text-warning" : "fill-muted text-muted"}`}
                />
              ))}
            </div>
            <span className="text-[11px] text-muted-foreground">{product.rating}</span>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-border/50">
            <span className="font-display text-sm font-bold text-gradient-cyan">{formatPrice(product.price, t)}</span>
            <span className="text-[11px] text-muted-foreground">{product.stores[0]?.name}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
