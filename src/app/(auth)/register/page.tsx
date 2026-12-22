import AuthLayout from "@/features/auth/components/auth-layout";
import { RegisterForm } from "@/features/auth/components/register-form";

export default function RegisterPage() {
    return (
        <AuthLayout
            title="Create your account"
            description="Get started by creating your ProjectFlow account."
            footerText="Already have an account?"
            footerLinkText="Sign in"
            footerLinkHref="/login"
        >
            <RegisterForm />
        </AuthLayout>
    );
}