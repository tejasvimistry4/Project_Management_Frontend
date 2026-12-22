import AuthLayout from "@/features/auth/components/auth-layout";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
    return (
        <AuthLayout
            title="Welcome back"
            description="Sign in to continue to your ProjectFlow workspace."
            footerText="Don't have an account?"
            footerLinkText="Create an account"
            footerLinkHref="/register"
        >
            <LoginForm />
        </AuthLayout>
    );
}