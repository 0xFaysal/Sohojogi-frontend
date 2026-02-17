"use client";

import {Suspense, useMemo} from "react";
import {useSearchParams} from "next/navigation";
import UserRegistrationForm from "@/components/auth/UserRegistrationForm";
import ShopRegistrationForm from "@/components/auth/ShopRegistrationForm";

function RegisterRouter() {
    const searchParams = useSearchParams();

    const role = useMemo(() => {
        const roleParam = searchParams.get("role");
        if (roleParam && ["user", "shop"].includes(roleParam)) {
            return roleParam;
        }
        return "user";
    }, [searchParams]);

    if (role === "shop") {
        return <ShopRegistrationForm />;
    }

    return <UserRegistrationForm />;
}

export default function RegisterPage() {
    return (
        <Suspense
            fallback={
                <div className='min-h-screen flex items-center justify-center bg-bg'>
                    <div className='animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full' />
                </div>
            }
        >
            <RegisterRouter />
        </Suspense>
    );
}
