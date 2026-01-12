import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-8">Welcome to Todo App</h1>
      <p className="mb-8 text-xl">Manage your tasks efficiently.</p>
      <div className="flex gap-4">
        <Link href="/login" className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700">
          Login
        </Link>
        <Link href="/register" className="px-6 py-3 bg-green-600 text-white rounded hover:bg-green-700">
          Register
        </Link>
      </div>
    </main>
  );
}