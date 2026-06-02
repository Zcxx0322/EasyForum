"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import toast from "react-hot-toast";

// ── Validation ───────────────────────────────────────────────────────────────

interface FormErrors {
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

function validateForm(
  username: string,
  email: string,
  password: string,
  confirmPassword: string
): FormErrors {
  const errors: FormErrors = {};

  // Username
  if (!username.trim()) {
    errors.username = "请输入用户名";
  } else if (username.trim().length < 2) {
    errors.username = "用户名至少 2 个字符";
  } else if (username.trim().length > 30) {
    errors.username = "用户名最多 30 个字符";
  } else if (!/^[a-zA-Z0-9_\-一-鿿]+$/.test(username.trim())) {
    errors.username = "用户名只能包含中英文、数字、下划线和横线";
  }

  // Email
  if (!email.trim()) {
    errors.email = "请输入邮箱地址";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = "请输入有效的邮箱地址";
  }

  // Password
  if (!password) {
    errors.password = "请输入密码";
  } else if (password.length < 6) {
    errors.password = "密码至少 6 个字符";
  } else if (password.length > 100) {
    errors.password = "密码最多 100 个字符";
  }

  // Confirm password
  if (!confirmPassword) {
    errors.confirmPassword = "请确认密码";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "两次输入的密码不一致";
  }

  return errors;
}

// ── Component ────────────────────────────────────────────────────────────────

export default function RegisterPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const clearFieldError = (field: keyof FormErrors) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validateForm(
      username,
      email,
      password,
      confirmPassword
    );

    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);

    try {
      // Step 1: Register
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "注册失败，请稍后重试");

        // Map server errors to form fields
        if (data.error?.includes("用户名")) {
          setErrors({ username: data.error });
        } else if (data.error?.includes("邮箱")) {
          setErrors({ email: data.error });
        }
        return;
      }

      // Step 2: Auto sign in
      toast.success("注册成功，正在登录...");

      const signInResult = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (signInResult?.error) {
        toast.error("注册成功但自动登录失败，请手动登录");
        router.push("/login");
      } else {
        toast.success("注册并登录成功！");
        router.push("/");
        router.refresh();
      }
    } catch {
      toast.error("网络错误，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black px-4 py-12">
      <Card padding="lg" className="w-full max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            注册账号
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            创建你的账号，加入EasyForum社区
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <Input
            label="用户名"
            type="text"
            placeholder="请输入用户名（2-30 个字符）"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              clearFieldError("username");
            }}
            error={errors.username}
            autoComplete="username"
            autoFocus
          />

          <Input
            label="邮箱"
            type="email"
            placeholder="请输入邮箱地址"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError("email");
            }}
            error={errors.email}
            autoComplete="email"
          />

          <Input
            label="密码"
            type="password"
            placeholder="请输入密码（至少 6 个字符）"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearFieldError("password");
              // Clear confirm error if passwords now match
              if (confirmPassword && e.target.value === confirmPassword) {
                clearFieldError("confirmPassword");
              }
            }}
            error={errors.password}
            autoComplete="new-password"
          />

          <Input
            label="确认密码"
            type="password"
            placeholder="请再次输入密码"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              clearFieldError("confirmPassword");
            }}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />

          <Button
            type="submit"
            loading={loading}
            disabled={loading}
            className="w-full"
            size="lg"
          >
            {loading ? "注册中..." : "注册"}
          </Button>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-200 dark:border-zinc-700" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white dark:bg-zinc-900 px-2 text-zinc-400 dark:text-zinc-500">
              或者
            </span>
          </div>
        </div>

        {/* Login link */}
        <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
          已有账号？{" "}
          <Link
            href="/login"
            className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
          >
            立即登录
          </Link>
        </p>

        {/* Back to home */}
        <p className="text-center mt-4">
          <Link
            href="/"
            className="text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          >
            &larr; 返回首页
          </Link>
        </p>
      </Card>
    </div>
  );
}
