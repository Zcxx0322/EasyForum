"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import toast from "react-hot-toast";

// ── Login Form (inner component that uses useSearchParams) ────────────────────

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const errorParam = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );

  // Show error from URL parameter (e.g., from next-auth redirect)
  if (errorParam) {
    const errorMessages: Record<string, string> = {
      CredentialsSignin: "邮箱或密码错误，请重试",
      default: "登录失败，请稍后重试",
    };
    toast.error(errorMessages[errorParam] || errorMessages.default);
  }

  const validate = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      newErrors.email = "请输入邮箱地址";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = "请输入有效的邮箱地址";
    }

    if (!password) {
      newErrors.password = "请输入密码";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (result?.error) {
        toast.error("邮箱或密码错误，请重试");
      } else if (result?.ok) {
        toast.success("登录成功！");
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      toast.error("网络错误，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card padding="lg" className="w-full max-w-md mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          登录EasyForum
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          欢迎回来，请登录你的账号
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <Input
          label="邮箱"
          type="email"
          placeholder="请输入邮箱地址"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          error={errors.email}
          autoComplete="email"
          autoFocus
        />

        <div>
          <Input
            label="密码"
            type="password"
            placeholder="请输入密码"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            error={errors.password}
            autoComplete="current-password"
          />
          <p className="mt-1.5 text-right">
            <Link
              href="/forgot-password"
              className="text-xs text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              忘记密码？
            </Link>
          </p>
        </div>

        <Button
          type="submit"
          loading={loading}
          disabled={loading}
          className="w-full"
          size="lg"
        >
          {loading ? "登录中..." : "登录"}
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

      {/* Register link */}
      <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
        还没有账号？{" "}
        <Link
          href="/register"
          className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
        >
          立即注册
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
  );
}

// ── Login Form Loading Fallback ──────────────────────────────────────────────

function LoginFormFallback() {
  return (
    <Card padding="lg" className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          登录EasyForum
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          加载中...
        </p>
      </div>
      <div className="space-y-5">
        <div className="h-[72px] rounded-lg bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
        <div className="h-[72px] rounded-lg bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
        <div className="h-11 rounded-lg bg-blue-200 dark:bg-blue-900/40 animate-pulse" />
      </div>
    </Card>
  );
}

// ── Page export ──────────────────────────────────────────────────────────────

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black px-4 py-12">
      <Suspense fallback={<LoginFormFallback />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
