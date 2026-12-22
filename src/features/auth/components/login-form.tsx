"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Input from "@/components/forms/input";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import { getApiErrorMessage } from "@/utils/api-error";
import { validateLoginForm } from "@/utils/validation";
import { authService } from "@/services/auth/auth.service";
import { useAuthStore } from "@/store/auth.store";

export function LoginForm() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [serverError, setServerError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setServerError("");

        const nextErrors = validateLoginForm({ email, password });
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setIsLoading(true);

        try {
            const tokens = await authService.login({ email, password });

            useAuthStore.getState().setTokens(tokens);

            const user = await authService.getCurrentUser();

            useAuthStore.getState().setSession(tokens, user);

            router.push("/dashboard");
        } catch (error) {
            useAuthStore.getState().clearSession();
            setServerError(
                getApiErrorMessage(
                    error,
                    "Unable to sign in. Please try again.",
                ),
            );
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <Input
                label="Email address"
                type="email"
                name="email"
                placeholder="you@company.com"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                error={errors.email}
            />

            <Input
                label="Password"
                type="password"
                name="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                error={errors.password}
            />

            <Alert message={serverError} />

            <Button
                type="submit"
                className="w-full"
                loading={isLoading}
                loadingText="Signing in..."
            >
                Sign in
            </Button>
        </form>
    );
}