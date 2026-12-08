
import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f5ed] px-5 py-12 text-[#29382d]">
      <div className="w-full max-w-md rounded-3xl border border-[#e2dacb] bg-[#faf8f2] p-8 shadow-lg sm:p-10">
        <Link
          href="/login"
          className="text-sm font-semibold text-[#b77b52] hover:underline"
        >
          ← Back to Sign In
        </Link>

        <div className="mt-8 text-center">
          <p className="font-serif text-lg font-bold text-[#b77b52]">
            Saffron & Sage
          </p>

          <h1 className="mt-3 font-serif text-3xl font-bold">
            Forgot Password?
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#687267]">
            Don't worry! You can recover access to your account
            with help from our restaurant administrator.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-[#e2dacb] bg-white p-5">
          <h2 className="font-semibold">How to recover your account</h2>

          <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-[#687267]">
            <li>Contact the Saffron & Sage restaurant administrator.</li>
            <li>Provide the email address registered with your account.</li>
            <li>Complete the identity verification process.</li>
            <li>The administrator will assist you with password recovery.</li>
          </ol>
        </div>

        <Link
          href="/"
          className="mt-6 block w-full rounded-xl bg-[#314638] px-5 py-4 text-center font-bold text-white transition hover:bg-[#b77b52]"
        >
          Back to Home
        </Link>

        <p className="mt-7 text-center text-sm text-[#687267]">
          Remember your password?{" "}
          <Link
            href="/login"
            className="font-bold text-[#b77b52] hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}
