import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to run seed");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

type SeedProduct = {
  slug: string;
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  brandSlug: string;
  categorySlug: string;
  stock: number;
  profile: {
    recycledMaterials: string;
    originCountry: string;
    carbonFootprintKg: string;
    waterUsageLiters: string;
    energyUsageKwh: string;
    packagingType: string;
    transportDistanceKm: string;
    sourceType: "DECLARED" | "CERTIFIED" | "ESTIMATED";
    notes: string;
  };
  impact: { productionCo2e: string; transportCo2e: string; packagingCo2e: string };
};

const brands = [
  {
    name: "Tierra Viva",
    slug: "tierra-viva",
    description:
      "Marca argentina de higiene y cuidado personal con ingredientes naturales y envases reciclables.",
    websiteUrl: "https://tierraviva.example.com",
    logoUrl:
      "https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=400&q=80&auto=format&fit=crop",
  },
  {
    name: "Andes Wear",
    slug: "andes-wear",
    description:
      "Indumentaria urbana confeccionada con fibras recicladas y talleres de comercio justo.",
    websiteUrl: "https://andeswear.example.com",
    logoUrl:
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80&auto=format&fit=crop",
  },
  {
    name: "EcoHogar",
    slug: "ecohogar",
    description: "Productos reutilizables para el hogar que reducen residuos y consumo energético.",
    websiteUrl: "https://ecohogar.example.com",
    logoUrl:
      "https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=400&q=80&auto=format&fit=crop",
  },
] as const;

const categories = [
  {
    name: "Cuidado personal",
    slug: "cuidado-personal",
    description: "Higiene y cuidado diario con bajo impacto.",
  },
  {
    name: "Hogar reutilizable",
    slug: "hogar-reutilizable",
    description: "Alternativas duraderas para reducir descartables.",
  },
  {
    name: "Indumentaria",
    slug: "indumentaria",
    description: "Ropa fabricada con materiales responsables.",
  },
  {
    name: "Alimentos",
    slug: "alimentos",
    description: "Alimentos de origen responsable y empaque consciente.",
  },
  {
    name: "Limpieza",
    slug: "limpieza",
    description: "Limpieza efectiva con fórmulas biodegradables.",
  },
] as const;

const certifications = [
  {
    name: "B Corporation",
    code: "B_CORP",
    issuer: "B Lab",
    description: "Estándares verificados de desempeño social y ambiental.",
  },
  {
    name: "Fair Trade",
    code: "FAIR_TRADE",
    issuer: "Fairtrade International",
    description: "Comercio justo y condiciones laborales dignas.",
  },
  {
    name: "Global Organic Textile Standard",
    code: "GOTS",
    issuer: "Global Standard gGmbH",
    description: "Textiles orgánicos con criterios ambientales y sociales.",
  },
  {
    name: "Cradle to Cradle",
    code: "C2C",
    issuer: "Cradle to Cradle Products Innovation Institute",
    description: "Diseño circular y materiales seguros.",
  },
  {
    name: "Leaping Bunny",
    code: "LEAPING_BUNNY",
    issuer: "Cruelty Free International",
    description: "Productos libres de testeo en animales.",
  },
  {
    name: "Carbon Neutral Certified",
    code: "CARBON_NEUTRAL",
    issuer: "SCS Global Services",
    description: "Huella de carbono medida y compensada.",
  },
] as const;

const users = [
  { name: "Admin EcoShop", email: "admin@ecoshop.com", role: "ADMIN" as const },
  {
    name: "Gestor Tierra Viva",
    email: "marca.tierra@ecoshop.com",
    role: "BRAND_MANAGER" as const,
    brandSlug: "tierra-viva",
  },
  {
    name: "Gestor Andes Wear",
    email: "marca.andes@ecoshop.com",
    role: "BRAND_MANAGER" as const,
    brandSlug: "andes-wear",
  },
  { name: "Cliente Demo", email: "cliente@ecoshop.com", role: "CUSTOMER" as const },
];

const products: SeedProduct[] = [
  // Tierra Viva - Cuidado personal (6)
  {
    slug: "shampoo-solido-coco",
    name: "Shampoo sólido de coco",
    description: "Shampoo sólido sin sulfatos, nutre el cabello y evita envases plásticos.",
    price: "5200.00",
    imageUrl:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&q=80&auto=format&fit=crop",
    brandSlug: "tierra-viva",
    categorySlug: "cuidado-personal",
    stock: 120,
    profile: {
      recycledMaterials: "0.00",
      originCountry: "AR",
      carbonFootprintKg: "0.420",
      waterUsageLiters: "3.50",
      energyUsageKwh: "0.80",
      packagingType: "Caja de cartón reciclado",
      transportDistanceKm: "180.00",
      sourceType: "CERTIFIED",
      notes: "Fórmula vegana, sin parabenos.",
    },
    impact: { productionCo2e: "0.280", transportCo2e: "0.090", packagingCo2e: "0.050" },
  },
  {
    slug: "acondicionador-solido-karite",
    name: "Acondicionador sólido de karité",
    description: "Acondicionador hidratante con manteca de karité y aceite de jojoba.",
    price: "5600.00",
    imageUrl:
      "https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?w=800&q=80&auto=format&fit=crop",
    brandSlug: "tierra-viva",
    categorySlug: "cuidado-personal",
    stock: 95,
    profile: {
      recycledMaterials: "0.00",
      originCountry: "AR",
      carbonFootprintKg: "0.460",
      waterUsageLiters: "3.80",
      energyUsageKwh: "0.85",
      packagingType: "Caja de cartón reciclado",
      transportDistanceKm: "180.00",
      sourceType: "CERTIFIED",
      notes: "Libre de crueldad animal.",
    },
    impact: { productionCo2e: "0.310", transportCo2e: "0.090", packagingCo2e: "0.060" },
  },
  {
    slug: "jabon-natural-calendula",
    name: "Jabón natural de caléndula",
    description: "Jabón artesanal para piel sensible con caléndula y avena.",
    price: "2800.00",
    imageUrl:
      "https://images.unsplash.com/photo-1600857062241-98e5dba7f214?w=800&q=80&auto=format&fit=crop",
    brandSlug: "tierra-viva",
    categorySlug: "cuidado-personal",
    stock: 200,
    profile: {
      recycledMaterials: "10.00",
      originCountry: "AR",
      carbonFootprintKg: "0.210",
      waterUsageLiters: "2.10",
      energyUsageKwh: "0.40",
      packagingType: "Papel kraft compostable",
      transportDistanceKm: "120.00",
      sourceType: "DECLARED",
      notes: "Hecho a mano en lotes pequeños.",
    },
    impact: { productionCo2e: "0.140", transportCo2e: "0.050", packagingCo2e: "0.020" },
  },
  {
    slug: "cepillo-dental-bambu",
    name: "Cepillo dental de bambú",
    description: "Cepillo con mango de bambú cultivado responsablemente y cerdas suaves.",
    price: "1900.00",
    imageUrl:
      "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=800&q=80&auto=format&fit=crop",
    brandSlug: "tierra-viva",
    categorySlug: "cuidado-personal",
    stock: 300,
    profile: {
      recycledMaterials: "0.00",
      originCountry: "AR",
      carbonFootprintKg: "0.120",
      waterUsageLiters: "1.20",
      energyUsageKwh: "0.25",
      packagingType: "Caja de cartón sin plástico",
      transportDistanceKm: "220.00",
      sourceType: "ESTIMATED",
      notes: "Mango compostable.",
    },
    impact: { productionCo2e: "0.060", transportCo2e: "0.040", packagingCo2e: "0.020" },
  },
  {
    slug: "desodorante-natural-citrico",
    name: "Desodorante natural cítrico",
    description: "Desodorante en crema sin aluminio con aceites esenciales cítricos.",
    price: "4500.00",
    imageUrl:
      "https://images.unsplash.com/photo-1619451334792-150fd785ee74?w=800&q=80&auto=format&fit=crop",
    brandSlug: "tierra-viva",
    categorySlug: "cuidado-personal",
    stock: 80,
    profile: {
      recycledMaterials: "30.00",
      originCountry: "AR",
      carbonFootprintKg: "0.350",
      waterUsageLiters: "2.60",
      energyUsageKwh: "0.55",
      packagingType: "Frasco de vidrio reutilizable",
      transportDistanceKm: "180.00",
      sourceType: "DECLARED",
      notes: "Envase retornable.",
    },
    impact: { productionCo2e: "0.220", transportCo2e: "0.080", packagingCo2e: "0.050" },
  },
  {
    slug: "protector-solar-mineral",
    name: "Protector solar mineral SPF 30",
    description: "Protector solar de base mineral, libre de oxibenzona y seguro para arrecifes.",
    price: "9800.00",
    imageUrl:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80&auto=format&fit=crop",
    brandSlug: "tierra-viva",
    categorySlug: "cuidado-personal",
    stock: 60,
    profile: {
      recycledMaterials: "25.00",
      originCountry: "AR",
      carbonFootprintKg: "0.780",
      waterUsageLiters: "5.20",
      energyUsageKwh: "1.30",
      packagingType: "Tubo de aluminio reciclable",
      transportDistanceKm: "200.00",
      sourceType: "CERTIFIED",
      notes: "Apto para piel sensible.",
    },
    impact: { productionCo2e: "0.520", transportCo2e: "0.140", packagingCo2e: "0.120" },
  },

  // Tierra Viva - Limpieza (2) + Alimentos (2) = 4 more (total 10)
  {
    slug: "detergente-concentrado-limon",
    name: "Detergente concentrado de limón",
    description: "Detergente biodegradable concentrado, rinde 50 lavados.",
    price: "6200.00",
    imageUrl:
      "https://images.unsplash.com/photo-1585421514738-01798e348b17?w=800&q=80&auto=format&fit=crop",
    brandSlug: "tierra-viva",
    categorySlug: "limpieza",
    stock: 110,
    profile: {
      recycledMaterials: "50.00",
      originCountry: "AR",
      carbonFootprintKg: "0.640",
      waterUsageLiters: "4.80",
      energyUsageKwh: "1.10",
      packagingType: "Botella PET 100% reciclado",
      transportDistanceKm: "160.00",
      sourceType: "DECLARED",
      notes: "Fórmula concentrada para reducir transporte.",
    },
    impact: { productionCo2e: "0.390", transportCo2e: "0.130", packagingCo2e: "0.120" },
  },
  {
    slug: "limpiador-multiuso-vinagre",
    name: "Limpiador multiuso de vinagre",
    description: "Limpiador multiuso con vinagre y aceites esenciales, sin tóxicos.",
    price: "3900.00",
    imageUrl:
      "https://images.unsplash.com/photo-1528740561666-dc2479dc08ab?w=800&q=80&auto=format&fit=crop",
    brandSlug: "tierra-viva",
    categorySlug: "limpieza",
    stock: 140,
    profile: {
      recycledMaterials: "60.00",
      originCountry: "AR",
      carbonFootprintKg: "0.480",
      waterUsageLiters: "3.10",
      energyUsageKwh: "0.70",
      packagingType: "Botella de vidrio retornable",
      transportDistanceKm: "160.00",
      sourceType: "DECLARED",
      notes: "Apto para superficies de cocina.",
    },
    impact: { productionCo2e: "0.260", transportCo2e: "0.120", packagingCo2e: "0.100" },
  },
  {
    slug: "granola-organica-andina",
    name: "Granola orgánica andina",
    description: "Granola artesanal con avena, quinoa y frutos secos de productores locales.",
    price: "4800.00",
    imageUrl:
      "https://images.unsplash.com/photo-1517686469429-8bdb88b9f907?w=800&q=80&auto=format&fit=crop",
    brandSlug: "tierra-viva",
    categorySlug: "alimentos",
    stock: 75,
    profile: {
      recycledMaterials: "0.00",
      originCountry: "AR",
      carbonFootprintKg: "0.920",
      waterUsageLiters: "18.00",
      energyUsageKwh: "1.60",
      packagingType: "Bolsa de papel compostable",
      transportDistanceKm: "420.00",
      sourceType: "CERTIFIED",
      notes: "Ingredientes orgánicos certificados.",
    },
    impact: { productionCo2e: "0.620", transportCo2e: "0.220", packagingCo2e: "0.080" },
  },
  {
    slug: "mermelada-frutos-rojos",
    name: "Mermelada de frutos rojos",
    description: "Mermelada artesanal sin conservantes con fruta de estación.",
    price: "3600.00",
    imageUrl:
      "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800&q=80&auto=format&fit=crop",
    brandSlug: "tierra-viva",
    categorySlug: "alimentos",
    stock: 90,
    profile: {
      recycledMaterials: "40.00",
      originCountry: "AR",
      carbonFootprintKg: "0.700",
      waterUsageLiters: "12.50",
      energyUsageKwh: "1.10",
      packagingType: "Frasco de vidrio reciclable",
      transportDistanceKm: "260.00",
      sourceType: "DECLARED",
      notes: "Producción en pequeña escala.",
    },
    impact: { productionCo2e: "0.430", transportCo2e: "0.160", packagingCo2e: "0.110" },
  },

  // Andes Wear - Indumentaria (10)
  {
    slug: "remera-algodon-organico",
    name: "Remera algodón orgánico",
    description: "Remera básica de algodón orgánico certificado GOTS, corte unisex.",
    price: "18500.00",
    imageUrl:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80&auto=format&fit=crop",
    brandSlug: "andes-wear",
    categorySlug: "indumentaria",
    stock: 150,
    profile: {
      recycledMaterials: "0.00",
      originCountry: "AR",
      carbonFootprintKg: "2.800",
      waterUsageLiters: "120.00",
      energyUsageKwh: "4.50",
      packagingType: "Bolsa de papel reciclado",
      transportDistanceKm: "350.00",
      sourceType: "CERTIFIED",
      notes: "Algodón orgánico certificado.",
    },
    impact: { productionCo2e: "2.100", transportCo2e: "0.450", packagingCo2e: "0.250" },
  },
  {
    slug: "buzo-fibra-reciclada",
    name: "Buzo de fibra reciclada",
    description: "Buzo con frisa hecho con poliéster reciclado post-consumo.",
    price: "42000.00",
    imageUrl:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80&auto=format&fit=crop",
    brandSlug: "andes-wear",
    categorySlug: "indumentaria",
    stock: 70,
    profile: {
      recycledMaterials: "75.00",
      originCountry: "AR",
      carbonFootprintKg: "4.900",
      waterUsageLiters: "60.00",
      energyUsageKwh: "8.20",
      packagingType: "Bolsa compostable",
      transportDistanceKm: "420.00",
      sourceType: "DECLARED",
      notes: "75% poliéster reciclado.",
    },
    impact: { productionCo2e: "3.800", transportCo2e: "0.800", packagingCo2e: "0.300" },
  },
  {
    slug: "pantalon-lino-natural",
    name: "Pantalón de lino natural",
    description: "Pantalón liviano de lino, ideal para clima cálido.",
    price: "39000.00",
    imageUrl:
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&q=80&auto=format&fit=crop",
    brandSlug: "andes-wear",
    categorySlug: "indumentaria",
    stock: 55,
    profile: {
      recycledMaterials: "0.00",
      originCountry: "UY",
      carbonFootprintKg: "3.600",
      waterUsageLiters: "90.00",
      energyUsageKwh: "5.80",
      packagingType: "Bolsa de papel reciclado",
      transportDistanceKm: "650.00",
      sourceType: "ESTIMATED",
      notes: "Fibra natural de bajo riego.",
    },
    impact: { productionCo2e: "2.700", transportCo2e: "0.700", packagingCo2e: "0.200" },
  },
  {
    slug: "campera-denim-reciclado",
    name: "Campera denim reciclado",
    description: "Campera de jean confeccionada con denim recuperado.",
    price: "58000.00",
    imageUrl:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&q=80&auto=format&fit=crop",
    brandSlug: "andes-wear",
    categorySlug: "indumentaria",
    stock: 35,
    profile: {
      recycledMaterials: "60.00",
      originCountry: "AR",
      carbonFootprintKg: "6.200",
      waterUsageLiters: "85.00",
      energyUsageKwh: "10.50",
      packagingType: "Bolsa de papel reciclado",
      transportDistanceKm: "380.00",
      sourceType: "DECLARED",
      notes: "Denim post-industrial recuperado.",
    },
    impact: { productionCo2e: "4.900", transportCo2e: "0.900", packagingCo2e: "0.400" },
  },
  {
    slug: "zapatillas-lona-reciclada",
    name: "Zapatillas de lona reciclada",
    description: "Zapatillas urbanas con lona de algodón reciclado y suela de caucho natural.",
    price: "45000.00",
    imageUrl:
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80&auto=format&fit=crop",
    brandSlug: "andes-wear",
    categorySlug: "indumentaria",
    stock: 65,
    profile: {
      recycledMaterials: "55.00",
      originCountry: "BR",
      carbonFootprintKg: "5.400",
      waterUsageLiters: "70.00",
      energyUsageKwh: "9.10",
      packagingType: "Caja de cartón reciclado",
      transportDistanceKm: "1200.00",
      sourceType: "ESTIMATED",
      notes: "Suela de caucho natural.",
    },
    impact: { productionCo2e: "3.900", transportCo2e: "1.200", packagingCo2e: "0.300" },
  },
  {
    slug: "medias-algodon-organico-pack-x3",
    name: "Medias de algodón orgánico (pack x3)",
    description: "Pack de 3 pares de medias de algodón orgánico y costuras reforzadas.",
    price: "8900.00",
    imageUrl:
      "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=800&q=80&auto=format&fit=crop",
    brandSlug: "andes-wear",
    categorySlug: "indumentaria",
    stock: 180,
    profile: {
      recycledMaterials: "0.00",
      originCountry: "AR",
      carbonFootprintKg: "1.100",
      waterUsageLiters: "35.00",
      energyUsageKwh: "1.90",
      packagingType: "Banda de papel reciclado",
      transportDistanceKm: "300.00",
      sourceType: "CERTIFIED",
      notes: "Pack libre de plástico.",
    },
    impact: { productionCo2e: "0.820", transportCo2e: "0.200", packagingCo2e: "0.080" },
  },
  {
    slug: "gorra-cañamo",
    name: "Gorra de cáñamo",
    description: "Gorra liviana de cáñamo con ajuste posterior metálico.",
    price: "16500.00",
    imageUrl:
      "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&q=80&auto=format&fit=crop",
    brandSlug: "andes-wear",
    categorySlug: "indumentaria",
    stock: 90,
    profile: {
      recycledMaterials: "20.00",
      originCountry: "AR",
      carbonFootprintKg: "1.500",
      waterUsageLiters: "25.00",
      energyUsageKwh: "2.40",
      packagingType: "Caja de cartón reciclado",
      transportDistanceKm: "320.00",
      sourceType: "DECLARED",
      notes: "Cáñamo de bajo impacto hídrico.",
    },
    impact: { productionCo2e: "1.050", transportCo2e: "0.300", packagingCo2e: "0.150" },
  },
  {
    slug: "mochila-pet-reciclado",
    name: "Mochila urbana de PET reciclado",
    description: "Mochila resistente fabricada con botellas PET recicladas.",
    price: "49000.00",
    imageUrl:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop",
    brandSlug: "andes-wear",
    categorySlug: "indumentaria",
    stock: 40,
    profile: {
      recycledMaterials: "85.00",
      originCountry: "AR",
      carbonFootprintKg: "3.900",
      waterUsageLiters: "28.00",
      energyUsageKwh: "7.00",
      packagingType: "Bolsa de tela reutilizable",
      transportDistanceKm: "400.00",
      sourceType: "CERTIFIED",
      notes: "Equivale a 18 botellas recicladas.",
    },
    impact: { productionCo2e: "2.900", transportCo2e: "0.750", packagingCo2e: "0.250" },
  },
  {
    slug: "cinturon-cuero-vegetal",
    name: "Cinturón de cuero vegetal",
    description: "Cinturón de alternativa vegetal al cuero con hebilla metálica duradera.",
    price: "22000.00",
    imageUrl:
      "https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=800&q=80&auto=format&fit=crop",
    brandSlug: "andes-wear",
    categorySlug: "indumentaria",
    stock: 50,
    profile: {
      recycledMaterials: "15.00",
      originCountry: "AR",
      carbonFootprintKg: "2.100",
      waterUsageLiters: "20.00",
      energyUsageKwh: "3.10",
      packagingType: "Caja de cartón reciclado",
      transportDistanceKm: "280.00",
      sourceType: "DECLARED",
      notes: "Alternativa libre de curtido al cromo.",
    },
    impact: { productionCo2e: "1.550", transportCo2e: "0.350", packagingCo2e: "0.200" },
  },
  {
    slug: "bufanda-lana-merino",
    name: "Bufanda de lana merino",
    description: "Bufanda tejida con lana merino de producción responsable.",
    price: "27500.00",
    imageUrl:
      "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=800&q=80&auto=format&fit=crop",
    brandSlug: "andes-wear",
    categorySlug: "indumentaria",
    stock: 45,
    profile: {
      recycledMaterials: "0.00",
      originCountry: "AR",
      carbonFootprintKg: "3.200",
      waterUsageLiters: "55.00",
      energyUsageKwh: "4.20",
      packagingType: "Bolsa de papel reciclado",
      transportDistanceKm: "800.00",
      sourceType: "ESTIMATED",
      notes: "Trazabilidad de origen ovino.",
    },
    impact: { productionCo2e: "2.300", transportCo2e: "0.700", packagingCo2e: "0.200" },
  },

  // EcoHogar - Hogar reutilizable / Limpieza / Alimentos (10)
  {
    slug: "botella-acero-inoxidable-750ml",
    name: "Botella de acero inoxidable 750ml",
    description: "Botella térmica reutilizable de acero inoxidable 18/8.",
    price: "24500.00",
    imageUrl:
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80&auto=format&fit=crop",
    brandSlug: "ecohogar",
    categorySlug: "hogar-reutilizable",
    stock: 130,
    profile: {
      recycledMaterials: "30.00",
      originCountry: "CN",
      carbonFootprintKg: "1.900",
      waterUsageLiters: "15.00",
      energyUsageKwh: "6.50",
      packagingType: "Caja de cartón reciclado",
      transportDistanceKm: "18000.00",
      sourceType: "ESTIMATED",
      notes: "Reemplaza cientos de botellas plásticas.",
    },
    impact: { productionCo2e: "1.200", transportCo2e: "0.550", packagingCo2e: "0.150" },
  },
  {
    slug: "taza-ceramica-esmaltada",
    name: "Taza de cerámica esmaltada",
    description: "Taza artesanal esmaltada, apta para bebidas calientes.",
    price: "9800.00",
    imageUrl:
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80&auto=format&fit=crop",
    brandSlug: "ecohogar",
    categorySlug: "hogar-reutilizable",
    stock: 85,
    profile: {
      recycledMaterials: "10.00",
      originCountry: "AR",
      carbonFootprintKg: "1.300",
      waterUsageLiters: "8.00",
      energyUsageKwh: "3.80",
      packagingType: "Cartón corrugado reciclado",
      transportDistanceKm: "240.00",
      sourceType: "DECLARED",
      notes: "Producción local.",
    },
    impact: { productionCo2e: "0.980", transportCo2e: "0.180", packagingCo2e: "0.140" },
  },
  {
    slug: "bolsas-reutilizables-algodon-x3",
    name: "Bolsas reutilizables de algodón (x3)",
    description: "Set de 3 bolsas de algodón para compras a granel.",
    price: "7500.00",
    imageUrl:
      "https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&q=80&auto=format&fit=crop",
    brandSlug: "ecohogar",
    categorySlug: "hogar-reutilizable",
    stock: 160,
    profile: {
      recycledMaterials: "20.00",
      originCountry: "AR",
      carbonFootprintKg: "0.850",
      waterUsageLiters: "30.00",
      energyUsageKwh: "1.50",
      packagingType: "Etiqueta de papel",
      transportDistanceKm: "200.00",
      sourceType: "CERTIFIED",
      notes: "Reemplaza bolsas plásticas de un solo uso.",
    },
    impact: { productionCo2e: "0.600", transportCo2e: "0.150", packagingCo2e: "0.100" },
  },
  {
    slug: "wraps-cera-abeja-x3",
    name: "Wraps de cera de abeja (x3)",
    description: "Envoltorios reutilizables de algodón con cera de abeja para alimentos.",
    price: "6900.00",
    imageUrl:
      "https://images.unsplash.com/photo-1631125915902-d8abe9225ff2?w=800&q=80&auto=format&fit=crop",
    brandSlug: "ecohogar",
    categorySlug: "hogar-reutilizable",
    stock: 100,
    profile: {
      recycledMaterials: "0.00",
      originCountry: "AR",
      carbonFootprintKg: "0.320",
      waterUsageLiters: "6.00",
      energyUsageKwh: "0.70",
      packagingType: "Caja de cartón compostable",
      transportDistanceKm: "180.00",
      sourceType: "DECLARED",
      notes: "Alternativa al film plástico.",
    },
    impact: { productionCo2e: "0.210", transportCo2e: "0.070", packagingCo2e: "0.040" },
  },
  {
    slug: "compostera-balcon-20l",
    name: "Compostera de balcón 20L",
    description: "Compostera compacta para residuos orgánicos en departamentos.",
    price: "32000.00",
    imageUrl:
      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&q=80&auto=format&fit=crop",
    brandSlug: "ecohogar",
    categorySlug: "hogar-reutilizable",
    stock: 40,
    profile: {
      recycledMaterials: "90.00",
      originCountry: "AR",
      carbonFootprintKg: "3.800",
      waterUsageLiters: "10.00",
      energyUsageKwh: "5.50",
      packagingType: "Cartón reciclado sin plástico",
      transportDistanceKm: "260.00",
      sourceType: "DECLARED",
      notes: "Fabricada con plástico reciclado.",
    },
    impact: { productionCo2e: "2.900", transportCo2e: "0.600", packagingCo2e: "0.300" },
  },
  {
    slug: "cubiertos-bambu-viaje",
    name: "Set de cubiertos de bambú para viaje",
    description: "Cubiertos reutilizables de bambú con estuche de algodón.",
    price: "8200.00",
    imageUrl:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&q=80&auto=format&fit=crop",
    brandSlug: "ecohogar",
    categorySlug: "hogar-reutilizable",
    stock: 140,
    profile: {
      recycledMaterials: "0.00",
      originCountry: "AR",
      carbonFootprintKg: "0.450",
      waterUsageLiters: "3.00",
      energyUsageKwh: "0.90",
      packagingType: "Estuche de algodón reutilizable",
      transportDistanceKm: "220.00",
      sourceType: "ESTIMATED",
      notes: "Incluye tenedor, cuchillo, cuchara y sorbete.",
    },
    impact: { productionCo2e: "0.280", transportCo2e: "0.110", packagingCo2e: "0.060" },
  },
  {
    slug: "filtro-agua-carbon-activado",
    name: "Filtro de agua de carbón activado",
    description: "Filtro reutilizable que mejora sabor y reduce cloro del agua de canilla.",
    price: "15800.00",
    imageUrl:
      "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=800&q=80&auto=format&fit=crop",
    brandSlug: "ecohogar",
    categorySlug: "hogar-reutilizable",
    stock: 70,
    profile: {
      recycledMaterials: "15.00",
      originCountry: "AR",
      carbonFootprintKg: "1.100",
      waterUsageLiters: "6.50",
      energyUsageKwh: "2.10",
      packagingType: "Caja de cartón reciclado",
      transportDistanceKm: "300.00",
      sourceType: "DECLARED",
      notes: "Reduce consumo de botellas plásticas.",
    },
    impact: { productionCo2e: "0.760", transportCo2e: "0.220", packagingCo2e: "0.120" },
  },
  {
    slug: "esponja-vegetal-luffa-x2",
    name: "Esponja vegetal de luffa (x2)",
    description: "Esponjas vegetales compostables para cocina y baño.",
    price: "3200.00",
    imageUrl:
      "https://images.unsplash.com/photo-1607006483224-73ce0729e22a?w=800&q=80&auto=format&fit=crop",
    brandSlug: "ecohogar",
    categorySlug: "limpieza",
    stock: 180,
    profile: {
      recycledMaterials: "0.00",
      originCountry: "PY",
      carbonFootprintKg: "0.180",
      waterUsageLiters: "4.00",
      energyUsageKwh: "0.20",
      packagingType: "Faja de papel kraft",
      transportDistanceKm: "900.00",
      sourceType: "ESTIMATED",
      notes: "100% compostable al final de su vida útil.",
    },
    impact: { productionCo2e: "0.080", transportCo2e: "0.080", packagingCo2e: "0.020" },
  },
  {
    slug: "panuelos-tela-reutilizables-x6",
    name: "Pañuelos de tela reutilizables (x6)",
    description: "Pack de pañuelos de algodón lavables para reemplazar descartables.",
    price: "5900.00",
    imageUrl:
      "https://images.unsplash.com/photo-1528459061998-56fd57ad86e3?w=800&q=80&auto=format&fit=crop",
    brandSlug: "ecohogar",
    categorySlug: "hogar-reutilizable",
    stock: 110,
    profile: {
      recycledMaterials: "25.00",
      originCountry: "AR",
      carbonFootprintKg: "0.600",
      waterUsageLiters: "22.00",
      energyUsageKwh: "1.10",
      packagingType: "Caja de cartón reciclado",
      transportDistanceKm: "200.00",
      sourceType: "DECLARED",
      notes: "Algodón lavable de larga duración.",
    },
    impact: { productionCo2e: "0.420", transportCo2e: "0.120", packagingCo2e: "0.060" },
  },
  {
    slug: "cafe-organico-molido-500g",
    name: "Café orgánico molido 500g",
    description: "Café de altura, cultivo orgánico y comercio justo, molido medio.",
    price: "8900.00",
    imageUrl:
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&q=80&auto=format&fit=crop",
    brandSlug: "ecohogar",
    categorySlug: "alimentos",
    stock: 95,
    profile: {
      recycledMaterials: "0.00",
      originCountry: "CO",
      carbonFootprintKg: "1.850",
      waterUsageLiters: "45.00",
      energyUsageKwh: "2.20",
      packagingType: "Bolsa kraft con válvula compostable",
      transportDistanceKm: "4800.00",
      sourceType: "CERTIFIED",
      notes: "Comercio justo y cultivo orgánico.",
    },
    impact: { productionCo2e: "1.100", transportCo2e: "0.600", packagingCo2e: "0.150" },
  },
];

async function upsertUserWithCredential(params: {
  name: string;
  email: string;
  role: "ADMIN" | "BRAND_MANAGER" | "CUSTOMER";
  password: string;
}) {
  const existing = await prisma.user.findUnique({ where: { email: params.email } });
  const user =
    existing ??
    (await prisma.user.create({
      data: {
        name: params.name,
        email: params.email,
        emailVerified: true,
        role: params.role,
        image: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(params.name)}`,
      },
    }));

  if (
    existing &&
    (existing.name !== params.name || existing.role !== params.role || !existing.emailVerified)
  ) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { name: params.name, role: params.role, emailVerified: true },
    });
  }

  const accountId = "credential";
  const existingAccount = await prisma.account.findFirst({
    where: { userId: user.id, providerId: "credential" },
  });
  const hashed = await hashPassword(params.password);
  if (!existingAccount) {
    await prisma.account.create({
      data: {
        userId: user.id,
        accountId,
        providerId: "credential",
        password: hashed,
      },
    });
  } else {
    await prisma.account.update({
      where: { id: existingAccount.id },
      data: { password: hashed, accountId },
    });
  }

  return prisma.user.findUniqueOrThrow({ where: { id: user.id } });
}

function calcTotal(p: SeedProduct) {
  const total =
    Number(p.impact.productionCo2e) +
    Number(p.impact.transportCo2e) +
    Number(p.impact.packagingCo2e);
  return total.toFixed(3);
}

async function main() {
  console.info("Seeding EcoShop...");

  // Clean in dependency order (idempotent rerun)
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.userImpact.deleteMany();
  await prisma.impactCalculation.deleteMany();
  await prisma.environmentalProfile.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.brandCertification.deleteMany();
  await prisma.brandMember.deleteMany();
  await prisma.product.deleteMany();
  await prisma.certification.deleteMany();
  await prisma.category.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.verification.deleteMany();
  await prisma.user.deleteMany();
  await prisma.environmentalFactor.deleteMany();

  for (const c of categories) {
    await prisma.category.create({ data: c });
  }

  for (const b of brands) {
    await prisma.brand.create({ data: b });
  }

  for (const cert of certifications) {
    await prisma.certification.create({ data: cert });
  }

  // Brand certifications (realistic mapping)
  const certByCode = Object.fromEntries(
    (await prisma.certification.findMany()).map((c) => [c.code, c.id]),
  );
  const brandBySlug = Object.fromEntries(
    (await prisma.brand.findMany()).map((b) => [b.slug, b.id]),
  );
  const brandCertMap: Record<string, string[]> = {
    "tierra-viva": ["B_CORP", "LEAPING_BUNNY", "CARBON_NEUTRAL"],
    "andes-wear": ["FAIR_TRADE", "GOTS"],
    ecohogar: ["B_CORP", "C2C", "CARBON_NEUTRAL"],
  };
  for (const [slug, codes] of Object.entries(brandCertMap)) {
    const brandId = brandBySlug[slug];
    if (!brandId) throw new Error(`Missing brand for slug ${slug}`);
    for (const code of codes) {
      const certificationId = certByCode[code];
      if (!certificationId) throw new Error(`Missing certification for code ${code}`);
      await prisma.brandCertification.create({
        data: { brandId, certificationId, issuedAt: new Date("2025-01-15"), status: "active" },
      });
    }
  }

  // Users (4) + credentials
  const createdUsers: Record<string, string> = {};
  for (const u of users) {
    const user = await upsertUserWithCredential({
      name: u.name,
      email: u.email,
      role: u.role,
      password: "EcoShop123!",
    });
    createdUsers[u.email] = user.id;
    await prisma.userImpact.create({ data: { userId: user.id } });
    if (u.role === "BRAND_MANAGER" && "brandSlug" in u && u.brandSlug) {
      const brandId = brandBySlug[u.brandSlug];
      if (!brandId) throw new Error(`Missing brand for slug ${u.brandSlug}`);
      await prisma.brandMember.create({ data: { userId: user.id, brandId, role: "owner" } });
    }
  }

  // Environmental factors (configurable base)
  const factors = [
    {
      name: "Electricidad red AR",
      type: "PRODUCTION" as const,
      unit: "kgCO2e/kWh",
      value: "0.350000",
      sourceType: "ESTIMATED" as const,
      region: "AR",
    },
    {
      name: "Transporte camion liviano",
      type: "TRANSPORT" as const,
      unit: "kgCO2e/km",
      value: "0.000900",
      sourceType: "ESTIMATED" as const,
      region: "LATAM",
    },
    {
      name: "Transporte maritimo",
      type: "TRANSPORT" as const,
      unit: "kgCO2e/km",
      value: "0.000015",
      sourceType: "ESTIMATED" as const,
      region: "GLOBAL",
    },
    {
      name: "Carton reciclado",
      type: "PACKAGING" as const,
      unit: "kgCO2e/kg",
      value: "0.900000",
      sourceType: "DECLARED" as const,
      region: "GLOBAL",
    },
    {
      name: "Vidrio reciclable",
      type: "PACKAGING" as const,
      unit: "kgCO2e/kg",
      value: "1.200000",
      sourceType: "DECLARED" as const,
      region: "GLOBAL",
    },
    {
      name: "Plastico PET reciclado",
      type: "PACKAGING" as const,
      unit: "kgCO2e/kg",
      value: "1.800000",
      sourceType: "ESTIMATED" as const,
      region: "GLOBAL",
    },
  ];
  for (const f of factors) await prisma.environmentalFactor.create({ data: f });

  // Products + inventory + environmental profile + impact calculation
  const categoryBySlug = Object.fromEntries(
    (await prisma.category.findMany()).map((c) => [c.slug, c.id]),
  );
  for (const p of products) {
    const brandId = brandBySlug[p.brandSlug];
    const categoryId = categoryBySlug[p.categorySlug];
    if (!brandId) throw new Error(`Missing brand for product ${p.slug}`);
    if (!categoryId) throw new Error(`Missing category for product ${p.slug}`);
    const product = await prisma.product.create({
      data: {
        slug: p.slug,
        name: p.name,
        description: p.description,
        price: p.price,
        currency: "ARS",
        imageUrl: p.imageUrl,
        isActive: true,
        brandId,
        categoryId,
      },
    });

    await prisma.inventory.create({
      data: { productId: product.id, quantity: p.stock, reserved: 0 },
    });

    await prisma.environmentalProfile.create({
      data: {
        productId: product.id,
        recycledMaterials: p.profile.recycledMaterials,
        originCountry: p.profile.originCountry,
        carbonFootprintKg: p.profile.carbonFootprintKg,
        waterUsageLiters: p.profile.waterUsageLiters,
        energyUsageKwh: p.profile.energyUsageKwh,
        packagingType: p.profile.packagingType,
        transportDistanceKm: p.profile.transportDistanceKm,
        sourceType: p.profile.sourceType,
        notes: p.profile.notes,
      },
    });

    await prisma.impactCalculation.create({
      data: {
        productId: product.id,
        productionCo2e: p.impact.productionCo2e,
        transportCo2e: p.impact.transportCo2e,
        packagingCo2e: p.impact.packagingCo2e,
        totalCo2e: calcTotal(p),
        formulaVersion: "v1",
      },
    });
  }

  // Sample cart for demo customer
  const demoUserId = createdUsers["cliente@ecoshop.com"];
  if (!demoUserId) throw new Error("Missing demo customer user");
  const cart = await prisma.cart.create({ data: { userId: demoUserId } });
  const sampleProducts = await prisma.product.findMany({
    where: {
      slug: {
        in: ["shampoo-solido-coco", "botella-acero-inoxidable-750ml", "remera-algodon-organico"],
      },
    },
    select: { id: true },
  });
  for (const sp of sampleProducts) {
    await prisma.cartItem.create({ data: { cartId: cart.id, productId: sp.id, quantity: 1 } });
  }

  const [brandCount, categoryCount, certCount, productCount, userCount] = await Promise.all([
    prisma.brand.count(),
    prisma.category.count(),
    prisma.certification.count(),
    prisma.product.count(),
    prisma.user.count(),
  ]);

  console.info("Seed completed:");
  console.info({ brandCount, categoryCount, certCount, productCount, userCount });
  console.info("Demo users password: EcoShop123!");
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
