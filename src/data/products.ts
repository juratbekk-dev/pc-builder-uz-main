export type Category = "cpu" | "gpu" | "ram" | "ssd" | "motherboard" | "psu" | "case";

export interface Store {
  name: string;
  price: number;
  delivery: boolean;
  deliveryTime?: string;
  deliveryPrice?: number;
  regions?: string[];
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  image: string;
  price: number;
  stores: Store[];
  delivery: boolean;
  specs: Record<string, string>;
  rating: number;
  gamingFps?: Record<string, number>;
}

export interface GameRequirement {
  game: string;
  image: string;
  minimum: string[];
  recommended: string[];
  ultra: string[];
  minimumCost: number;
  recommendedCost: number;
  ultraCost: number;
}

export const categories: { key: Category; labelKey: string; icon: string }[] = [
  { key: "cpu", labelKey: "cat.cpu", icon: "⚡" },
  { key: "gpu", labelKey: "cat.gpu", icon: "🎮" },
  { key: "ram", labelKey: "cat.ram", icon: "🧠" },
  { key: "ssd", labelKey: "cat.ssd", icon: "💾" },
  { key: "motherboard", labelKey: "cat.motherboard", icon: "🔧" },
  { key: "psu", labelKey: "cat.psu", icon: "🔌" },
  { key: "case", labelKey: "cat.case", icon: "🖥️" },
];

export const products: Product[] = [
  {
    id: "rtx-4090",
    name: "NVIDIA GeForce RTX 4090",
    category: "gpu",
    image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=400&q=80",
    price: 25_900_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 25_900_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 50_000, regions: ["Toshkent", "Samarqand", "Buxoro"] },
      { name: "CompShop.uz", price: 26_500_000, delivery: true, deliveryTime: "3-5 kun", deliveryPrice: 30_000, regions: ["Toshkent", "Farg'ona"] },
      { name: "PC Master", price: 27_000_000, delivery: false },
    ],
    specs: { "CUDA yadrolari": "16384", "Bazaviy chastota": "2.23 GHz", "Boost chastota": "2.52 GHz", "Xotira": "24 GB GDDR6X", "Xotira kengligi": "384-bit", "TDP": "450W" },
    rating: 4.9,
    gamingFps: { "Cyberpunk 2077 4K": 85, "GTA V 4K": 140, "CS2 4K": 300, "Fortnite 4K": 200 },
  },
  {
    id: "rtx-4070-ti",
    name: "NVIDIA GeForce RTX 4070 Ti",
    category: "gpu",
    image: "geforce-rtx-4070-super-og-1200x630.jpg",
    price: 12_500_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 12_500_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 50_000, regions: ["Toshkent"] },
      { name: "GamerZone UZ", price: 12_800_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 0, regions: ["Toshkent"] },
    ],
    specs: { "CUDA yadrolari": "7680", "Bazaviy chastota": "2.31 GHz", "Boost chastota": "2.61 GHz", "Xotira": "12 GB GDDR6X", "Xotira kengligi": "192-bit", "TDP": "285W" },
    rating: 4.7,
    gamingFps: { "Cyberpunk 2077 4K": 55, "GTA V 4K": 110, "CS2 4K": 250, "Fortnite 4K": 160 },
  },
  {
    id: "rtx-4060",
    name: "NVIDIA GeForce RTX 4060",
    category: "gpu",
    image: "65eca56e1a_rtx-4060.webp",
    price: 5_800_000,
    delivery: true,
    stores: [
      { name: "CompShop.uz", price: 5_800_000, delivery: true, deliveryTime: "2-4 kun", deliveryPrice: 30_000, regions: ["Toshkent", "Samarqand"] },
      { name: "PC Master", price: 6_000_000, delivery: false },
    ],
    specs: { "CUDA yadrolari": "3072", "Bazaviy chastota": "1.83 GHz", "Boost chastota": "2.46 GHz", "Xotira": "8 GB GDDR6", "Xotira kengligi": "128-bit", "TDP": "115W" },
    rating: 4.5,
    gamingFps: { "Cyberpunk 2077 1080p": 60, "GTA V 1080p": 100, "CS2 1080p": 300, "Fortnite 1080p": 180 },
  },
  {
    id: "rx-7900-xtx",
    name: "AMD Radeon RX 7900 XTX",
    category: "gpu",
    image: "7900gre.width-1000.format-webp.webp",
    price: 16_200_000,
    delivery: false,
    stores: [
      { name: "PC Master", price: 16_200_000, delivery: false },
      { name: "TechnoMart UZ", price: 16_800_000, delivery: true, deliveryTime: "3-5 kun", deliveryPrice: 60_000, regions: ["Toshkent"] },
    ],
    specs: { "Stream protsessorlari": "6144", "Bazaviy chastota": "1.9 GHz", "Boost chastota": "2.5 GHz", "Xotira": "24 GB GDDR6", "Xotira kengligi": "384-bit", "TDP": "355W" },
    rating: 4.6,
    gamingFps: { "Cyberpunk 2077 4K": 70, "GTA V 4K": 120, "CS2 4K": 280, "Fortnite 4K": 180 },
  },
  {
    id: "i9-14900k",
    name: "Intel Core i9-14900K",
    category: "cpu",
    image: "intel-core-i9-14900k.avif",
    price: 8_500_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 8_500_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent", "Samarqand", "Buxoro"] },
      { name: "CompShop.uz", price: 8_800_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 40_000, regions: ["Toshkent"] },
    ],
    specs: { "Yadrolar": "24 (8P + 16E)", "Bazaviy chastota": "3.2 GHz", "Boost chastota": "6.0 GHz", "Kesh": "36 MB", "TDP": "125W", "Soket": "LGA 1700" },
    rating: 4.8,
  },
  {
    id: "i7-14700k",
    name: "Intel Core i7-14700K",
    category: "cpu",
    image: "Intel-Core-i7-14700K-Desktop-CPU_large.png",
    price: 5_900_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 5_900_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent"] },
      { name: "GamerZone UZ", price: 6_100_000, delivery: false },
    ],
    specs: { "Yadrolar": "20 (8P + 12E)", "Bazaviy chastota": "3.4 GHz", "Boost chastota": "5.6 GHz", "Kesh": "33 MB", "TDP": "125W", "Soket": "LGA 1700" },
    rating: 4.7,
  },
  {
    id: "r9-7950x",
    name: "AMD Ryzen 9 7950X",
    category: "cpu",
    image: "2010230d-091c-491a-a3c1-1f4082e03350_1.webp",
    price: 7_800_000,
    delivery: true,
    stores: [
      { name: "CompShop.uz", price: 7_800_000, delivery: true, deliveryTime: "3-5 kun", deliveryPrice: 50_000, regions: ["Toshkent", "Farg'ona"] },
    ],
    specs: { "Yadrolar": "16", "Bazaviy chastota": "4.5 GHz", "Boost chastota": "5.7 GHz", "Kesh": "64 MB", "TDP": "170W", "Soket": "AM5" },
    rating: 4.8,
  },
  {
    id: "r5-7600x",
    name: "AMD Ryzen 5 7600X",
    category: "cpu",
    image: "amd-ryzen-5-7600x.png",
    price: 3_200_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 3_200_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent", "Samarqand"] },
      { name: "PC Master", price: 3_400_000, delivery: false },
    ],
    specs: { "Yadrolar": "6", "Bazaviy chastota": "4.7 GHz", "Boost chastota": "5.3 GHz", "Kesh": "32 MB", "TDP": "105W", "Soket": "AM5" },
    rating: 4.6,
  },
  {
    id: "corsair-32gb",
    name: "Corsair Vengeance DDR5 32GB",
    category: "ram",
    image: "kingston-fury-beast-rgb-ddr5-5200-2x16gb.jpg",
    price: 1_800_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 1_800_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 20_000, regions: ["Toshkent"] },
      { name: "CompShop.uz", price: 1_900_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 25_000, regions: ["Toshkent", "Samarqand"] },
    ],
    specs: { "Sig'im": "32 GB (2x16)", "Turi": "DDR5", "Chastota": "5600 MHz", "Kechikish": "CL36", "Voltage": "1.25V" },
    rating: 4.7,
  },
  {
    id: "kingston-16gb",
    name: "Kingston Fury Beast DDR5 16GB",
    category: "ram",
    image: "Kingston_Fury_Beast_32gb_KF552C40BB-32_1x32_5200MT_s_Ddr5_CL40_Memory_Black_Intel_XMP_2048x.png",
    price: 850_000,
    delivery: true,
    stores: [
      { name: "GamerZone UZ", price: 850_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"] },
    ],
    specs: { "Sig'im": "16 GB (2x8)", "Turi": "DDR5", "Chastota": "5200 MHz", "Kechikish": "CL40", "Voltage": "1.25V" },
    rating: 4.5,
  },
  {
    id: "samsung-990-pro",
    name: "Samsung 990 PRO 2TB",
    category: "ssd",
    image: "th-11134207-7rasd-m2kgomy721lfec.jpg",
    price: 3_200_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 3_200_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 20_000, regions: ["Toshkent"] },
    ],
    specs: { "Sig'im": "2 TB", "Interfeys": "NVMe M.2", "O'qish tezligi": "7450 MB/s", "Yozish tezligi": "6900 MB/s", "Form faktor": "M.2 2280" },
    rating: 4.9,
  },
  {
    id: "wd-black-1tb",  
    name: "WD Black SN850X 1TB",
    category: "ssd",
    image: "image.webp",
    price: 1_600_000,
    delivery: true,
    stores: [
      { name: "CompShop.uz", price: 1_600_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 30_000, regions: ["Toshkent", "Samarqand"] },
      { name: "PC Master", price: 1_700_000, delivery: false },
    ],
    specs: { "Sig'im": "1 TB", "Interfeys": "NVMe M.2", "O'qish tezligi": "7300 MB/s", "Yozish tezligi": "6300 MB/s", "Form faktor": "M.2 2280" },
    rating: 4.7,
  },
  // Motherboards
  {
    id: "z790-asus",
    name: "ASUS ROG Strix Z790-E",
    category: "motherboard",
    image: "81cQQqzPcSL._AC_UF894,1000_QL80_.jpg",
    price: 5_200_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 5_200_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 40_000, regions: ["Toshkent"] },
      { name: "CompShop.uz", price: 5_500_000, delivery: true, deliveryTime: "3-5 kun", deliveryPrice: 50_000, regions: ["Toshkent", "Samarqand"] },
    ],
    specs: { "Soket": "LGA 1700", "Chipset": "Z790", "RAM turi": "DDR5", "RAM slotlar": "4", "Maks RAM": "128 GB", "Form faktor": "ATX", "M.2 slotlar": "4" },
    rating: 4.8,
  },
  {
    id: "b650-msi",
    name: "MSI MAG B650 TOMAHAWK",
    category: "motherboard",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80",
    price: 3_400_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 3_400_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent"] },
      { name: "PC Master", price: 3_600_000, delivery: false },
    ],
    specs: { "Soket": "AM5", "Chipset": "B650", "RAM turi": "DDR5", "RAM slotlar": "4", "Maks RAM": "128 GB", "Form faktor": "ATX", "M.2 slotlar": "2" },
    rating: 4.6,
  },
  {
    id: "b660-gigabyte",
    name: "Gigabyte B660M DS3H DDR4",
    category: "motherboard",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80",
    price: 1_800_000,
    delivery: true,
    stores: [
      { name: "CompShop.uz", price: 1_800_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 25_000, regions: ["Toshkent", "Farg'ona"] },
    ],
    specs: { "Soket": "LGA 1700", "Chipset": "B660", "RAM turi": "DDR4", "RAM slotlar": "2", "Maks RAM": "64 GB", "Form faktor": "Micro-ATX", "M.2 slotlar": "1" },
    rating: 4.3,
  },
  // PSUs
  {
    id: "corsair-rm850x",
    name: "Corsair RM850x 850W",
    category: "psu",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&q=80",
    price: 1_900_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 1_900_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent"] },
      { name: "GamerZone UZ", price: 2_000_000, delivery: true, deliveryTime: "2 kun", deliveryPrice: 0, regions: ["Toshkent"] },
    ],
    specs: { "Quvvat": "850W", "Sertifikat": "80+ Gold", "Modular": "To'liq modular", "Ventilyator": "135mm", "Form faktor": "ATX" },
    rating: 4.8,
  },
  {
    id: "evga-1000w",
    name: "EVGA SuperNOVA 1000 G6",
    category: "psu",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&q=80",
    price: 2_800_000,
    delivery: true,
    stores: [
      { name: "CompShop.uz", price: 2_800_000, delivery: true, deliveryTime: "3-5 kun", deliveryPrice: 40_000, regions: ["Toshkent"] },
    ],
    specs: { "Quvvat": "1000W", "Sertifikat": "80+ Gold", "Modular": "To'liq modular", "Ventilyator": "135mm", "Form faktor": "ATX" },
    rating: 4.7,
  },
  {
    id: "deepcool-550w",
    name: "DeepCool PF550 550W",
    category: "psu",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&q=80",
    price: 650_000,
    delivery: true,
    stores: [
      { name: "PC Master", price: 650_000, delivery: false },
      { name: "TechnoMart UZ", price: 700_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 20_000, regions: ["Toshkent"] },
    ],
    specs: { "Quvvat": "550W", "Sertifikat": "80+ Bronze", "Modular": "Yo'q", "Ventilyator": "120mm", "Form faktor": "ATX" },
    rating: 4.2,
  },
  // Cases
  {
    id: "nzxt-h7",
    name: "NZXT H7 Flow",
    category: "case",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&q=80",
    price: 1_600_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 1_600_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 50_000, regions: ["Toshkent"] },
    ],
    specs: { "Form faktor": "Mid-Tower", "Ona plata": "ATX, Micro-ATX, Mini-ITX", "GPU maks uzunligi": "400mm", "Ventilyatorlar": "3x120mm", "Material": "Po'lat, Shisha" },
    rating: 4.7,
  },
  {
    id: "corsair-4000d",
    name: "Corsair 4000D Airflow",
    category: "case",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&q=80",
    price: 1_200_000,
    delivery: true,
    stores: [
      { name: "GamerZone UZ", price: 1_200_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"] },
      { name: "PC Master", price: 1_300_000, delivery: false },
    ],
    specs: { "Form faktor": "Mid-Tower", "Ona plata": "ATX, Micro-ATX, Mini-ITX", "GPU maks uzunligi": "360mm", "Ventilyatorlar": "2x120mm", "Material": "Po'lat, Shisha" },
    rating: 4.6,
  },
  {
    id: "deepcool-matrexx",
    name: "DeepCool MATREXX 40",
    category: "case",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&q=80",
    price: 550_000,
    delivery: true,
    stores: [
      { name: "PC Master", price: 550_000, delivery: false },
      { name: "CompShop.uz", price: 600_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 20_000, regions: ["Toshkent"] },
    ],
    specs: { "Form faktor": "Micro-Tower", "Ona plata": "Micro-ATX, Mini-ITX", "GPU maks uzunligi": "320mm", "Ventilyatorlar": "1x120mm", "Material": "Po'lat" },
    rating: 4.1,
  },
];

export const specToKey: Record<string, string> = {
  "Yadrolar": "specs.cores",
  "Bazaviy chastota": "specs.base_clock",
  "Boost chastota": "specs.boost_clock",
  "Kesh": "specs.cache",
  "TDP": "specs.tdp",
  "Soket": "specs.socket",
  "CUDA yadrolari": "specs.cuda",
  "Xotira": "specs.memory",
  "Xotira kengligi": "specs.memory_bus",
  "Stream protsessorlari": "specs.stream_proc",
  "Sig'im": "specs.capacity",
  "Turi": "specs.type",
  "Chastota": "specs.freq",
  "Kechikish": "specs.latency",
  "Voltage": "specs.voltage",
  "Interfeys": "specs.interface",
  "O'qish tezligi": "specs.read_speed",
  "Yozish tezligi": "specs.write_speed",
  "Form faktor": "specs.form_factor",
  "Chipset": "specs.chipset",
  "RAM turi": "specs.ram_type",
  "RAM slotlar": "specs.ram_slots",
  "Maks RAM": "specs.max_ram",
  "M.2 slotlar": "specs.m2_slots",
  "Quvvat": "specs.power",
  "Sertifikat": "specs.cert",
  "Modular": "specs.modular",
  "Ventilyator": "specs.fan",
  "Ona plata": "specs.mb_support",
  "GPU maks uzunligi": "specs.gpu_len",
  "Ventilyatorlar": "specs.fans",
  "Material": "specs.material"
};

export const gameRequirements: GameRequirement[] = [
  {
    game: "Cyberpunk 2077",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&q=80",
    minimum: ["r5-7600x", "rtx-4060", "kingston-16gb", "wd-black-1tb"],
    recommended: ["i7-14700k", "rtx-4070-ti", "corsair-32gb", "samsung-990-pro"],
    ultra: ["i9-14900k", "rtx-4090", "corsair-32gb", "samsung-990-pro"],
    minimumCost: 11_450_000,
    recommendedCost: 23_600_000,
    ultraCost: 39_400_000,
  },
  {
    game: "GTA V",
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&q=80",
    minimum: ["r5-7600x", "rtx-4060", "kingston-16gb", "wd-black-1tb"],
    recommended: ["r5-7600x", "rtx-4070-ti", "kingston-16gb", "samsung-990-pro"],
    ultra: ["i7-14700k", "rtx-4090", "corsair-32gb", "samsung-990-pro"],
    minimumCost: 11_450_000,
    recommendedCost: 19_850_000,
    ultraCost: 33_600_000,
  },
  {
    game: "Counter-Strike 2",
    image: "https://images.unsplash.com/photo-1542751110-97427bbecf20?w=400&q=80",
    minimum: ["r5-7600x", "rtx-4060", "kingston-16gb", "wd-black-1tb"],
    recommended: ["r5-7600x", "rtx-4060", "corsair-32gb", "wd-black-1tb"],
    ultra: ["i7-14700k", "rtx-4070-ti", "corsair-32gb", "samsung-990-pro"],
    minimumCost: 11_450_000,
    recommendedCost: 12_400_000,
    ultraCost: 23_600_000,
  },
  {
    game: "Fortnite",
    image: "https://images.unsplash.com/photo-1589241062272-c0a000072dfa?w=400&q=80",
    minimum: ["r5-7600x", "rtx-4060", "kingston-16gb", "wd-black-1tb"],
    recommended: ["r5-7600x", "rtx-4070-ti", "kingston-16gb", "wd-black-1tb"],
    ultra: ["i7-14700k", "rtx-4090", "corsair-32gb", "samsung-990-pro"],
    minimumCost: 11_450_000,
    recommendedCost: 18_150_000,
    ultraCost: 33_600_000,
  },
];

export const formatPrice = (price: number, t?: any): string => {
  const currency = t ? t("currency") : "so'm";
  return new Intl.NumberFormat("uz-UZ").format(price) + " " + currency;
};

export const getProductById = (id: string): Product | undefined => {
  return products.find((p) => p.id === id);
};

export const getProductsByCategory = (category: Category): Product[] => {
  return products.filter((p) => p.category === category);
};
