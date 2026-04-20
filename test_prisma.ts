import { PrismaClient } from "./app/generated/prisma";

const prisma = new PrismaClient();

async function main() {
    try {
        const doctors = await prisma.employee.findMany({
            where: { isDoctor: true },
            include: { user: true }
        });
        console.log("Doctors found:", doctors.length);
        console.log(doctors);
    } catch (e) {
        console.error("Error:");
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
