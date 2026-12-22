type ValidationResult = string | undefined;

export function validateRequired(
    value: string,
    fieldName: string,
): ValidationResult {
    if (!value.trim()) {
        return `${fieldName} is required.`;
    }

    return undefined;
}

function validateEmail(value: string): ValidationResult {
    if (!value.trim()) {
        return "Email is required.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(value.trim())) {
        return "Please enter a valid email address.";
    }

    return undefined;
}

export function validateLength(
    value: string,
    fieldName: string,
    { min, max }: { min?: number; max?: number },
): ValidationResult {
    const trimmed = value.trim();
    if (min !== undefined && trimmed.length < min) {
        return `${fieldName} must be at least ${min} characters.`;
    }
    if (max !== undefined && trimmed.length > max) {
        return `${fieldName} must be at most ${max} characters.`;
    }
    return undefined;
}

export function validateUuid(
    value: string,
    fieldName = "ID",
): ValidationResult {
    const trimmed = value.trim();
    if (!trimmed) {
        return `${fieldName} is required.`;
    }
    const uuidPattern =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidPattern.test(trimmed)) {
        return `Please enter a valid ${fieldName.toLowerCase()}.`;
    }
    return undefined;
}

function validateMatch(
    value: string,
    compareValue: string,
    fieldName: string,
): ValidationResult {
    if (value !== compareValue) {
        return `${fieldName} do not match.`;
    }

    return undefined;
}

export function validateDateRange(
    startDate: string,
    endDate: string,
    message = "End date cannot be before start date.",
): ValidationResult {
    if (startDate && endDate && endDate < startDate) {
        return message;
    }

    return undefined;
}

interface LoginFormValues {
    email: string;
    password: string;
}

interface RegisterFormValues extends LoginFormValues {
    name: string;
    confirmPassword: string;
}

export function validateLoginForm(
    values: LoginFormValues,
): Record<string, string> {
    const errors: Record<string, string> = {};

    const emailError = validateEmail(values.email);
    if (emailError) errors.email = emailError;

    const passwordError =
        validateRequired(values.password, "Password") ??
        validateLength(values.password, "Password", { min: 6, max: 128 });
    if (passwordError) errors.password = passwordError;

    return errors;
}

export function validateRegisterForm(
    values: RegisterFormValues,
): Record<string, string> {
    const errors = validateLoginForm(values);

    const nameError =
        validateRequired(values.name, "Name") ??
        validateLength(values.name, "Name", { min: 2, max: 100 });
    if (nameError) errors.name = nameError;

    const confirmError =
        validateRequired(values.confirmPassword, "Confirm password") ??
        validateMatch(values.confirmPassword, values.password, "Passwords");
    if (confirmError) errors.confirmPassword = confirmError;

    return errors;
}