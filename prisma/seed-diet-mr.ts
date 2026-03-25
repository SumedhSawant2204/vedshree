
import { PrismaClient } from '../app/generated/prisma';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
    const filePath = path.join(__dirname, 'data', 'diet_mr.json');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(fileContent);

    // The JSON root key is "आहार_संतुलन"
    const diets = data["आहार_संतुलन"];

    console.log(`Found ${diets.length} Marathi diets to seed.`);

    for (const diet of diets) {
        console.log(`Seeding: ${diet["शीर्षक"]}`);

        // We map Marathi fields to both Entity fields and Mr-suffixed fields
        // because we don't have English equivalents in this file.
        // This ensures the diet shows up in default views (which use 'title') 
        // AND in Marathi views (which will use 'titleMr').

        await prisma.diet.create({
            data: {
                title: diet["शीर्षक"],
                titleMr: diet["शीर्षक"],

                type: diet["प्रकार"],
                typeMr: diet["प्रकार"],

                // For categories and instructions, we store the full JSON
                categories: diet["विभाग"],
                categoriesMr: diet["विभाग"],

                instructions: diet["इतर"],
                instructionsMr: diet["इतर"],

                condition: diet["शीर्षक"].split('-')[0], // "वातशामक" from "वातशामक-पथ्य"

                mode: 'PREDEFINED'
            }
        });
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
