
import { PrismaClient } from './app/generated/prisma';

const prisma = new PrismaClient();

async function main() {
    try {
        const diets = await prisma.diet.findMany();
        console.log(`Found ${diets.length} diets.`);
        if (diets.length > 0) {
            console.log('Sample Diet:', JSON.stringify(diets[0], null, 2));
            console.log('Categories Type:', typeof diets[0].categories);
            console.log('Instructions Type:', typeof diets[0].instructions);
            console.log('Is Categories Array?', Array.isArray(diets[0].categories));
        }
    } catch (e) {
        console.error('Error querying DB:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
