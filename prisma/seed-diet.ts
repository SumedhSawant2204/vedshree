
import { PrismaClient } from '../app/generated/prisma';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
    const filePath = path.join(__dirname, 'data', 'diet.json');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(fileContent);

    console.log(`Found ${data.diets.length} diets to seed.`);

    // Optional: clear existing diets to avoid duplicates if this is a fresh init
    // await prisma.diet.deleteMany({});

    for (const diet of data.diets) {
        console.log(`Seeding: ${diet.title} (${diet.type})`);

        // We try to find if it exists to avoid duplication
        // Since unique constraint is on ID or Code, and we have neither in JSON, 
        // we just create new ones or you could implement logic to check first.
        // For now, I'll just create.

        await prisma.diet.create({
            data: {
                title: diet.title,
                condition: diet.condition,
                type: diet.type,
                categories: diet.categories, // Prisma handles array -> Json automatically
                instructions: diet.instructions,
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
