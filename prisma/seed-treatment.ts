
import { PrismaClient } from '../app/generated/prisma';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
    const filePath = path.join(process.cwd(), 'prisma/treatment/treatment.json');
    console.log(`Reading treatments from ${filePath}...`);

    if (!fs.existsSync(filePath)) {
        console.error(`File not found at: ${filePath}`);
        process.exit(1);
    }

    const rawData = fs.readFileSync(filePath, 'utf-8');
    const treatments = JSON.parse(rawData);

    console.log(`Found ${treatments.length} treatments to seed.`);

    for (const t of treatments) {
        try {
            await prisma.treatment.upsert({
                where: { code: t.code },
                update: {
                    title: t.title,
                    description: t.description,
                    mode: t.mode,
                    price: t.price,
                    perDaySessionCost: t.perDaySessionCost,
                    durationDays: t.durationDays,
                },
                create: {
                    title: t.title,
                    code: t.code,
                    description: t.description,
                    mode: t.mode,
                    price: t.price,
                    perDaySessionCost: t.perDaySessionCost,
                    durationDays: t.durationDays,
                },
            });
            console.log(`Processed: ${t.code}`);
        } catch (error) {
            console.error(`Error processing ${t.code}:`, error);
        }
    }

    console.log('Seeding completed.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
