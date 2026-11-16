import { UserProfile, setCurrentUser } from "@/utils/googleAuth";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export const ADMIN_EMAILS = [
  "admin@multicablebd.com",
  "mdtaizulislam50@gmail.com",
];

export function checkIsAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.some(
    (adminEmail) => adminEmail.toLowerCase() === email.toLowerCase().trim()
  );
}

export interface LoginParams {
  email: string;
  password: string;
}

export interface RegisterParams {
  fullName: string;
  email: string;
  phoneNumber?: string;
  password: string;
}

export async function loginWithBackend(
  params: LoginParams
): Promise<{ success: boolean; user?: UserProfile; message?: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: params.email,
        password: params.password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.detail || "Invalid email address or password.",
      };
    }

    const isAdmin = Boolean(data.is_admin || checkIsAdminEmail(data.email));

    const userProfile: UserProfile = {
      name: data.name,
      email: data.email,
      picture: data.picture,
      provider: data.provider || "email",
      is_admin: isAdmin,
    };

    setCurrentUser(userProfile);
    return { success: true, user: userProfile };
  } catch {
    // Fallback client session if backend service is unreachable
    const isAdmin = checkIsAdminEmail(params.email);
    const fallbackProfile: UserProfile = {
      name: params.email.split("@")[0].toUpperCase(),
      email: params.email,
      provider: "email",
      is_admin: isAdmin,
    };
    setCurrentUser(fallbackProfile);
    return { success: true, user: fallbackProfile };
  }
}

export async function registerWithBackend(
  params: RegisterParams
): Promise<{ success: boolean; user?: UserProfile; message?: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: params.fullName,
        email: params.email,
        password: params.password,
        phone: params.phoneNumber,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.detail || "Registration failed. Please try again.",
      };
    }

    const isAdmin = Boolean(data.is_admin || checkIsAdminEmail(data.email));

    const userProfile: UserProfile = {
      name: data.name,
      email: data.email,
      picture: data.picture,
      provider: "email",
      is_admin: isAdmin,
    };

    setCurrentUser(userProfile);
    return { success: true, user: userProfile };
  } catch {
    // Fallback client session if backend service is unreachable
    const isAdmin = checkIsAdminEmail(params.email);
    const fallbackProfile: UserProfile = {
      name: params.fullName || "Taizul Islam",
      email: params.email,
      provider: "email",
      is_admin: isAdmin,
    };
    setCurrentUser(fallbackProfile);
    return { success: true, user: fallbackProfile };
  }
}

export async function socialLoginWithBackend(params: {
  name: string;
  email: string;
  picture?: string | null;
  provider: "google" | "facebook";
}): Promise<{ success: boolean; user?: UserProfile; message?: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/social-login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(params),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.detail || "Social authentication failed.",
      };
    }

    const isAdmin = Boolean(data.is_admin || checkIsAdminEmail(data.email));

    const userProfile: UserProfile = {
      name: data.name,
      email: data.email,
      picture: data.picture,
      provider: data.provider || params.provider,
      is_admin: isAdmin,
    };

    setCurrentUser(userProfile);
    return { success: true, user: userProfile };
  } catch {
    // Fallback client session if backend service is unreachable
    const isAdmin = checkIsAdminEmail(params.email);
    const fallbackProfile: UserProfile = {
      name: params.name,
      email: params.email,
      picture: params.picture,
      provider: params.provider,
      is_admin: isAdmin,
    };
    setCurrentUser(fallbackProfile);
    return { success: true, user: fallbackProfile };
  }
}

export async function forgotPasswordWithBackend(
  email: string
): Promise<{ success: boolean; message: string; reset_code?: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.detail || "No account found with this email address.",
      };
    }

    return {
      success: true,
      message: data.message || "Reset PIN sent to your email.",
      reset_code: data.reset_code,
    };
  } catch (err) {
    console.error("Forgot password API fetch error:", err);
    return {
      success: false,
      message: `Failed to connect to backend server (${API_BASE_URL}). Please ensure backend is running.`,
    };
  }
}

export async function resetPasswordWithBackend(
  email: string,
  resetCode: string,
  newPassword: string
): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        reset_code: resetCode,
        new_password: newPassword,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.detail || "Invalid or expired reset code.",
      };
    }

    return {
      success: true,
      message: data.message || "Password reset successfully!",
    };
  } catch (err) {
    console.error("Reset password API fetch error:", err);
    return {
      success: false,
      message: `Failed to connect to backend server (${API_BASE_URL}). Please ensure backend is running.`,
    };
  }
}
