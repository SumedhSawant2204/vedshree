
import { getSessionUser } from "@/app/lib/auth";
import MenuBar from "@/components/MenuBar";
import TreatmentClient from "./client";
import { redirect } from "next/navigation";

export default async function TreatmentPage() {
    const user = await getSessionUser();

    if (!user || user.role !== "EMPLOYEE") {
        redirect("/login");
    }

    return (
        <>
            <MenuBar userName={user.name} />
            <TreatmentClient userName={user.name || undefined} />
        </>
    );
}
