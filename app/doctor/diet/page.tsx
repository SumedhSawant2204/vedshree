
import { getSessionUser } from "@/app/lib/auth";
import MenuBar from "@/components/MenuBar";
import DietClient from "./client";
import { redirect } from "next/navigation";

export default async function DietPage() {
    const user = await getSessionUser();

    if (!user || user.role !== "EMPLOYEE") {
        redirect("/login");
    }

    return (
        <>
            <MenuBar userName={user.name} />
            <DietClient userName={user.name || undefined} />
        </>
    );
}
