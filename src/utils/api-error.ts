import axios from "axios";

interface ApiErrorResponse {
    message?: string | string[];
}

export function getApiErrorMessage(
    error: unknown,
    fallback: string,
): string {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
        const message = error.response?.data?.message;

        if (Array.isArray(message)) {
            return message.join(", ");
        }

        if (typeof message === "string") {
            return message;
        }

        if (!error.response) {
            return "Unable to connect to the server. Please check that the backend is running.";
        }
    }

    return fallback;
}