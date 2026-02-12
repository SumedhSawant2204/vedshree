// prisma/seed.ts
import { PrismaClient, DosageUnit } from "../app/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  const medicines = [
    // ----- TABLETS / CAPSULES -----
    { name: "Aampachak vati(1000 tab)", codeName: "Pachakvati", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Abala (Hemoved)", codeName: "Abala", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Aloes Compund (100 tab)", codeName: "Kumarivati", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Amrutadi Guggul (1000 tab)", codeName: "Amrutakul", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Arogyavardhini (1000 tab)", codeName: "Arogavati", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Ashwagandha Ghanvati (1000 tab)", codeName: "Gandh vati", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Bangashil (100 tab)", codeName: "Girijavati", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Bolbadha Ras (1000 tab)", codeName: "HemostopTab", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Brahmi Vati (1000 tab)", codeName: "Sleepwell", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "ChandraprabhaVati (1000 tab)", codeName: "Prabhavati", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Cystoved", codeName: "Stonil", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Dermoved (30 tab)", codeName: "Sulargy", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1500, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Diclofenac(100 tab)", codeName: "Shulant vati", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Dyboved (1000 tab)", codeName: "Mehari Tab", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Guduchi Ghanvati", codeName: null, dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Gandhak Rasayan (1000 tab)", codeName: "Salpha Tab", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Garbhapal Ras (1000 tab)", codeName: "ANC Tab", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Gokhuradi Guggul (1000 tab)", codeName: "Gokul Tab", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Harde Tab (1000 tab)", codeName: "Haritaki Tab", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Herbolite Tab (1000 tab)", codeName: "Obecide", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Impursora", codeName: "Psoroved", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Jantamasi Ghanvati", codeName: "Sleepwell", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Kanchnar Guggul (1000 tab)", codeName: "Kankul", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Kaishar Guggul Tab", codeName: "Kaikul", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Kuberaksh Vati (1000 tab)", codeName: "ss Tab", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Kutaj Ghan", codeName: "Stambhan Vati", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Kumbhajatu", codeName: "Slim well", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Laghumalini vasant (1000 tab)", codeName: "LMV", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Luna", codeName: "Femina", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1500, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Madhumalini vasant", codeName: "MMV", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Mahavatvidhvans Ras (1000 tab)", codeName: "MVV", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 450, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Mahayograj Guggul (1000 tab)", codeName: "Mykul", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Makardhwaj", codeName: null, dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Vediforte", codeName: "SS Tab", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1500, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Manoved", codeName: "Sushanti", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1500, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Myron(100 tab)", codeName: "PID tab", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Nashtpuhpantak Ras", codeName: "suphala Vati", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Neuroved Cap (30cap)", codeName: "Palsi Tab", dosageForm: "Tablets", dosageUnit: "CAPSULE", dosageStrength: null, rate: 1500, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Osteoved Tab(1000 tab)", codeName: "sandhi (O)", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Pigmento", codeName: "Sucharma", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Piloved Tab (1000 tab)", codeName: "Suarsha", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Posex", codeName: "Hemostat", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1500, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Predni Tab (100 tab)", codeName: "PS tab", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Punarnavadi Guggul (1000 tab)", codeName: "Pukul tab", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Pushpadhanava Ras (1000 tab)", codeName: "Pushp Vati", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Rajapravartini Vati (1000 tab)", codeName: "Menstart", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Rhumaved Tab (1000 tab)", codeName: "sandhika (A)", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Sankhvati", codeName: "Shell Tab", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Septilin", codeName: "Microb Tab", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Sukesha", codeName: "Sukesha", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Sihnad Guggul (1000 tab)", codeName: "Kesarikul", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Sutshekhar Ras (1000 tab)", codeName: "Pittaghna", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Tribhuvankirti Ras (1000 tab)", codeName: "Kaphaghna", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 450, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Trifala Guggul (60 tab)", codeName: "Trikul", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Vatgajankush (1000 tab)", codeName: "Ankush vati", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 450, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Vedacid (4 tab)", codeName: "Pittari", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Vedamrut Cap (10 cap)", codeName: "Vedamrut", dosageForm: "Tablets", dosageUnit: "CAPSULE", dosageStrength: null, rate: 1500, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Vishtinduk Vati (1000 tab)", codeName: "VTV vati", dosageForm: "Tablets", dosageUnit: "TABLET", dosageStrength: null, rate: 450, purchaseRate: 0, type: "Tablets", quantity: 0, reorderLevel: 20, expiryDate: null },

    // ----- LIQUIDS -----
    { name: "Abhayarishta (450ml)", codeName: "Arsharisht", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Amrutarisht (450ml)", codeName: "Chakrarishta", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Ashokarishta (450ml)", codeName: "Vamarishta", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Bhalatkasav (450ml)", codeName: "Kaphasav", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Chandanasav (450ml)", codeName: "Pittasav", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Dashmularishta (450ml)", codeName: "Vatarishta", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Kankasav (450 ml)", codeName: "Shwasasav", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Femived", codeName: "Sundari Syp.", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Khadiradirishta (450ml)", codeName: "Charmarishta", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Kumarisav No.1(450ml)", codeName: "Kanyasav", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Kutajarishta", codeName: "Kudarishta", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Mahamanjishthadi Kadha", codeName: "Surakta Kadha", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Maharasanadi Kadha", codeName: "Vataghna Kadha", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Mahasudarshan Kadha", codeName: "Jvaraghna Kadha", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Ojus syrup (200)", codeName: "Rasayan", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Punarnavarishta", codeName: "Navarishta", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Rasnasaptak Kadha (200ml)", codeName: "Amavataghna", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Sarawatarishta (450ml)", codeName: "Brahmiasav", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Vedicoff Syrup (100 ml)", codeName: "Vediocoff", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Vidangrishta (450ml)", codeName: "Krumighnarishta", dosageForm: "Liquids", dosageUnit: "ML", dosageStrength: null, rate: 900, purchaseRate: 0, type: "Liquids", quantity: 0, reorderLevel: 20, expiryDate: null },

    // ----- LOCAL APPLICATION -----
    { name: "Aloe Vera Skin Gel (100gm)", codeName: "Aloe vera gel", dosageForm: "Local Application", dosageUnit: "OTHER", dosageStrength: null, rate: 0, purchaseRate: 0, type: "Local Application", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Arthoved Liniment (50ml)", codeName: "Arthoved", dosageForm: "Local Application", dosageUnit: "ML", dosageStrength: null, rate: 0, purchaseRate: 0, type: "Local Application", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Betadine (500 ml)", codeName: "Betadine (500 ml)", dosageForm: "Local Application", dosageUnit: "ML", dosageStrength: null, rate: 0, purchaseRate: 0, type: "Local Application", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Savalon", codeName: "Savalon", dosageForm: "Local Application", dosageUnit: "OTHER", dosageStrength: null, rate: 0, purchaseRate: 0, type: "Local Application", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Lotion", codeName: "Lotion", dosageForm: "Local Application", dosageUnit: "OTHER", dosageStrength: null, rate: 0, purchaseRate: 0, type: "Local Application", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Uthane", codeName: "Uthane", dosageForm: "Local Application", dosageUnit: "OTHER", dosageStrength: null, rate: 0, purchaseRate: 0, type: "Local Application", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Fairnes cream", codeName: "Fairnes cream", dosageForm: "Local Application", dosageUnit: "OTHER", dosageStrength: null, rate: 0, purchaseRate: 0, type: "Local Application", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Vedicure Herbal Shmpoo", codeName: "Vedicure Herbal Shmpoo", dosageForm: "Local Application", dosageUnit: "OTHER", dosageStrength: null, rate: 0, purchaseRate: 0, type: "Local Application", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Vedicure Herbal Hair oil", codeName: "Vedicure Herbal Hair oil", dosageForm: "Local Application", dosageUnit: "OTHER", dosageStrength: null, rate: 0, purchaseRate: 0, type: "Local Application", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Aloe vera Juice", codeName: "Aloe vera Juice", dosageForm: "Local Application", dosageUnit: "OTHER", dosageStrength: null, rate: 0, purchaseRate: 0, type: "Local Application", quantity: 0, reorderLevel: 20, expiryDate: null },

    // ----- BHARAD / CHURNA -----
    { name: "Dinil Powder (100gm)", codeName: "Mehari Powder", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Ashwagandha Chuna (1 kg)", codeName: "WS Powder", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1200, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Avipatikar Chuna (1 kg)", codeName: "Sarak", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Gandharv Haritaki (1 kg)", codeName: "Anulomak", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Hing Vastak Chuna (1 kg)", codeName: "Pachak", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "CB Powder", codeName: null, dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Safed Musali Chuna", codeName: "SM Powder", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 2400, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Sitophaladi Churna (1 kg)", codeName: "Paladi churna", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Amla Powder (1 kg)", codeName: "Amla Powder", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Erand Bharad (1000gm)", codeName: "Erand Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Ashwagandha Bharad", codeName: "Ashwagandha Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Balamool Bharad (1 kg)", codeName: "Balamool Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Brahmi Bharad (1 kg)", codeName: "Brahmi Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Erand Bharad (1000 gm)", codeName: "Erand Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Jantamasi Bharad (1 kg)", codeName: "Jantamasi Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Jethimadh Bharad", codeName: "Jethimadh Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Lekhan Bharad (1 kg)", codeName: "Lekhan Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Musta Bharad", codeName: "Musta Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Nirgundi Bharad", codeName: "Nirgundi Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Panchtikta Bharad (1 kg)", codeName: "Panchtikta Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Sahachar Bharad", codeName: "Sahachar Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Shatavari Bharad (1 kg)", codeName: "Shatavari Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Trifala Bharad (1 kg)", codeName: "Trifala Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Amla Bharad (1 kg)", codeName: "Amla Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Badishop Chuna (1 kg)", codeName: "Badishop Chuna", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Gulvel Chuna", codeName: "Gulvel Chuna", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Jethimadh Chuna", codeName: "Jethimadh Chuna", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Madanphal Chuna (1 kg)", codeName: "Madanphal Chuna", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Mochras Chuna", codeName: "Mochras Chuna", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Nagkesar Chuna", codeName: "Nagkesar Chuna", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Trifala Chuna (1 kg)", codeName: "Trifala Chuna", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Vacha Churna (1 kg)", codeName: "Vacha Churna", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Kavach Beej (1 kg)", codeName: "Kavach Beej", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Udhvartan", codeName: "Udhvartan", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Lodhra Churna", codeName: "Lodhra Churna", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Shatavari Bharad (1 kg)", codeName: "Shatavari Bharad", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Saindhav", codeName: "Saindhav", dosageForm: "Bharad", dosageUnit: "G", dosageStrength: null, rate: 1000, purchaseRate: 0, type: "Bharad", quantity: 0, reorderLevel: 20, expiryDate: null },

    // ----- GHRUT -----
    { name: "Ashwagandha Ghrit (500gm)", codeName: "W.S ghrut", dosageForm: "Ghrut", dosageUnit: "G", dosageStrength: null, rate: 1500, purchaseRate: 0, type: "Ghrut", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Brahmi ghrut (500gm)", codeName: "Medhya ghrut", dosageForm: "Ghrut", dosageUnit: "G", dosageStrength: null, rate: 1500, purchaseRate: 0, type: "Ghrut", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Dashmul ghrit", codeName: "Vataghna ghrut", dosageForm: "Ghrut", dosageUnit: "G", dosageStrength: null, rate: 1500, purchaseRate: 0, type: "Ghrut", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Mahatikta Ghrit (500 gm)", codeName: "Pittagna ghrut", dosageForm: "Ghrut", dosageUnit: "G", dosageStrength: null, rate: 1500, purchaseRate: 0, type: "Ghrut", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Phal Ghrit (500gm)", codeName: "Fertile Ghrit", dosageForm: "Ghrut", dosageUnit: "G", dosageStrength: null, rate: 1500, purchaseRate: 0, type: "Ghrut", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Trifala Ghrit (500gm)", codeName: "Triphala ghrut", dosageForm: "Ghrut", dosageUnit: "G", dosageStrength: null, rate: 1500, purchaseRate: 0, type: "Ghrut", quantity: 0, reorderLevel: 20, expiryDate: null },

    // ----- TAIL (OILS) -----
    { name: "Grip-H hair oil", codeName: "Sukesha hair oil", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 0, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Panchandriya Vardhan oil (15ml)", codeName: "Panchandriya Vardhan oil", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 100, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Shatavari oil (1kg)", codeName: "Shatavari oil", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Anu Tel (1000ml)", codeName: "Anu Tel", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Bala Ashwagandha Oil (1 kg)", codeName: "Bala Ashwagandha Oil", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Dhanvantari Tel (1 lit)", codeName: "Dhanvantari Tel", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Erandel oil (450ml)", codeName: "Erandel oil", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Karanj Oil (1 kg)", codeName: "Karanj Oil", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Kasisadi oil (1000gm)", codeName: "Kasisadi oil", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Kshar Oil (1 kg)", codeName: "Kshar Oil", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Mahavishgarbha Oil (1 lit)", codeName: "Mahavishgarbha Oil", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Sahchar Oil", codeName: "Sahchar Oli", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Til Tel", codeName: "Til Tel", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Vacha Tel", codeName: "Vacha Tel", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Shatavari Oil", codeName: "Shatavari Oil", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Mahamarichadi Oil", codeName: "Mahamarichadi Oil", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Honey", codeName: "Honey", dosageForm: "Tail", dosageUnit: "ML", dosageStrength: null, rate: 225, purchaseRate: 0, type: "Tail", quantity: 0, reorderLevel: 20, expiryDate: null },

    // ----- KALPA -----
    { name: "Branoved", codeName: "Branoved", dosageForm: "Kalpa", dosageUnit: "UNIT", dosageStrength: null, rate: 625, purchaseRate: 0, type: "Kalpa", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Lactoved (1000gm)", codeName: "Lactoved", dosageForm: "Kalpa", dosageUnit: "UNIT", dosageStrength: null, rate: 625, purchaseRate: 0, type: "Kalpa", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Vedamrut (500gm)", codeName: "Rasayan 500gm", dosageForm: "Kalpa", dosageUnit: "UNIT", dosageStrength: null, rate: 300, purchaseRate: 0, type: "Kalpa", quantity: 0, reorderLevel: 20, expiryDate: null },
    { name: "Vanari Kalp (1000 gm)", codeName: "SS granules", dosageForm: "Kalpa", dosageUnit: "UNIT", dosageStrength: null, rate: 625, purchaseRate: 0, type: "Kalpa", quantity: 0, reorderLevel: 20, expiryDate: null },

    // Note: If there are any other lines present in the PDF not covered above due to formatting,
    // please tell me which ones to add or correct. I followed the PDF content provided.
  ];

  // createMany - skip duplicates so re-running is safe
  await prisma.medicine.createMany({
    data: medicines.map((med) => ({
      ...med,
      dosageUnit: med.dosageUnit as DosageUnit | null,
    })),
    skipDuplicates: true,
  });

  console.log(`Seeded ${medicines.length} medicines.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
