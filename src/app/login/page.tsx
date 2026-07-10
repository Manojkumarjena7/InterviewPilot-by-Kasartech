"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Field } from "@/components/ui/FormField";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { AppLogo } from "@/components/layout/AppLogo";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        setIsLoading(false);
        return;
      }

      router.push("/dashboard");
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-subtle px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <AppLogo />
          </Link>
        </div>

        {/* Login Card */}
        <Card>
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl">Welcome back</CardTitle>
            <CardDescription>Sign in to your InterviewPilot account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignIn} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-danger-200 bg-danger-50 p-3">
                  <p className="text-sm font-medium text-danger-800">{error}</p>
                </div>
              )}

              <Field label="Email" htmlFor="email" required>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  disabled={isLoading}
                  required
                />
              </Field>

              <Field label="Password" htmlFor="password" required>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isLoading}
                  required
                />
              </Field>

              <Button type="submit" fullWidth size="lg" isLoading={isLoading} disabled={isLoading}>
                {isLoading ? "Signing in..." : "Sign in"}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-neutral-200" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-white px-2 text-neutral-500">Or</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                fullWidth
                size="lg"
                onClick={() => {
                  // Demo account
                  setEmail("demo@example.com");
                  setPassword("demo-password");
                }}
                disabled={isLoading}
              >
                Use Demo Account
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-neutral-600">
              Don&apos;t have an account?{" "}
              <button
                onClick={() => {
                  // Could add signup logic here
                  alert("Contact support to create an account");
                }}
                className="font-medium text-primary-600 hover:text-primary-700"
              >
                Request access
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-neutral-500">
          <p>© 2024 InterviewPilot by Shivam Tech. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
