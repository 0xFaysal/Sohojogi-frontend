"use client";

import {Suspense, useMemo} from "react";
import {useSearchParams} from "next/navigation";
import UserLoginForm from "@/components/auth/UserLoginForm";
import ShopLoginForm from "@/components/auth/ShopLoginForm";
import BankLoginForm from "@/components/auth/BankLoginForm";
import AdminLoginForm from "@/components/auth/AdminLoginForm";

function LoginRouter() {
    const searchParams = useSearchParams();

    const role = useMemo(() => {
        const roleParam = searchParams.get("role");
        if (
            roleParam &&
            ["user", "shop", "bank", "admin"].includes(roleParam)
        ) {
            return roleParam;
        }
        return "user";
    }, [searchParams]);

    if (role === "shop") return <ShopLoginForm />;
    if (role === "bank") return <BankLoginForm />;
    if (role === "admin") return <AdminLoginForm />;
    return <UserLoginForm />;
}

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <div className='min-h-screen flex items-center justify-center bg-bg'>
                    <div className='animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full' />
                </div>
            }
        >
            <LoginRouter />
        </Suspense>
    );
}
