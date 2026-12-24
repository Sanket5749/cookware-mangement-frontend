import { useState, useEffect, type FormEvent } from "react";
import axios from "axios";

const ADMIN_USERNAME = import.meta.env.VITE_ADMIN_USERNAME;
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD;
const AUTH_STORAGE_KEY = import.meta.env.VITE_AUTH_STORAGE_KEY;
const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

type CookwareItem = {
    id: number;
    name: string;
};

type SelectedCookware = CookwareItem & {
    quantity: number;
};

type ThemeToggleProps = {
    darkMode: boolean;
    onToggle: () => void;
};

const cookware: CookwareItem[] = [
    { id: 1, name: "शेगडी" },
    { id: 2, name: "खुर्प" },
    { id: 3, name: "पातेल" },
    { id: 4, name: "साबळ" },
    { id: 5, name: "चटया" },
    { id: 6, name: "तगारी" },
    { id: 7, name: "कढाई" },
    { id: 8, name: "तावढा" },
    { id: 9, name: "झाकण" },
    { id: 10, name: "रोटी शेगडी" },
    { id: 11, name: "बादली" },
    { id: 12, name: "भात चमचा" },
    { id: 13, name: "वरण काढणी" },
    { id: 14, name: "झारा" },
    { id: 15, name: "जिलेबी कढाई" },
    { id: 16, name: "लहान बोगन" },
    { id: 17, name: "मोठ बोगन" },
    { id: 18, name: "लहान कढाई" },
    { id: 19, name: "मोठी कढाई" }
];

function ThemeToggle({ darkMode, onToggle }: ThemeToggleProps) {
    return (
        <button
            type="button"
            onClick={onToggle}
            aria-label={`Switch to ${darkMode ? "light" : "dark"} theme`}
            aria-pressed={darkMode}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
            {darkMode ? "Light theme" : "Dark theme"}
        </button>
    );
}

function App() {
    const [darkMode, setDarkMode] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(
        () => localStorage.getItem(AUTH_STORAGE_KEY) === "true"
    );
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loginError, setLoginError] = useState("");
    const [selected, setSelected] = useState<SelectedCookware[]>([]);
    const [receipt, setReceipt] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        document.documentElement.classList.toggle("dark", darkMode);
    }, [darkMode]);

    const handleLogin = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (username.trim() === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
            setIsAuthenticated(true);
            localStorage.setItem(AUTH_STORAGE_KEY, "true");
            setLoginError("");
            setPassword("");
            return;
        }

        setLoginError("Invalid username or password.");
    };

    const handleLogout = () => {
        setIsAuthenticated(false);
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setSelected([]);
        setReceipt(null);
    };

    // Select or remove cookware
    const handleSelect = (item: CookwareItem) => {
        setSelected((prev) => {
            const exists = prev.find((i) => i.id === item.id);

            if (exists) {
                return prev.filter((i) => i.id !== item.id);
            }

            return [...prev, { ...item, quantity: 1 }];
        });
    };

    // Update quantity
    const handleQuantity = (id: number, quantity: string) => {
        setSelected((prev) =>
            prev.map((item) =>
                item.id === id
                    ? {
                        ...item,
                        quantity: Math.max(
                            1,
                            Math.min(1000, Number(quantity) || 1)
                        )
                    }
                    : item
            )
        );
    };

    // Generate PDF receipt
    const generateReceipt = async () => {
        try {
            setLoading(true);

            const response = await axios.post(
                `${API_BASE_URL}/generate-receipt`,
                { items: selected },
                { responseType: "blob" }
            );

            const contentType = response.headers["content-type"];
            if (
                typeof contentType !== "string" ||
                !contentType.includes("application/pdf")
            ) {
                throw new Error("Receipt endpoint did not return a PDF");
            }

            setReceipt(URL.createObjectURL(response.data));

        } catch (error) {
            console.error("Receipt generation failed:", error);
            alert("पावती तयार करताना त्रुटी आली!");
        } finally {
            setLoading(false);
        }
    };

    // Clean up PDF URL
    useEffect(() => {
        return () => {
            if (receipt) {
                URL.revokeObjectURL(receipt);
            }
        };
    }, [receipt]);

    if (!isAuthenticated) {
        return (
            <main className="min-h-screen bg-slate-100 px-4 py-10 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
                <section className="mx-auto mt-12 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                    <header className="mb-8 flex items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                                Cookware
                            </p>
                            <h1 className="mt-2 text-2xl font-bold tracking-tight">
                                Admin Login
                            </h1>
                        </div>
                        <ThemeToggle
                            darkMode={darkMode}
                            onToggle={() => setDarkMode((current) => !current)}
                        />
                    </header>

                    <form className="space-y-5" onSubmit={handleLogin}>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="username">
                        Username
                    </label>
                    <input
                        id="username"
                        type="text"
                        autoComplete="username"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        required
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />

                    <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="password">
                        Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                    </div>

                    {loginError && (
                        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
                            {loginError}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/30"
                    >
                        Log in
                    </button>
                    </form>
                </section>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 sm:py-12">
            <section className="mx-auto max-w-3xl">
                <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <h1 className="text-3xl font-bold tracking-tight">
                        भांडी निवड फॉर्म
                    </h1>
                    <div className="flex items-center gap-3">
                        <ThemeToggle
                            darkMode={darkMode}
                            onToggle={() => setDarkMode((current) => !current)}
                        />
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-white"
                        >
                            Log out
                        </button>
                    </div>
                </header>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                    <h2 className="mb-5 text-lg font-semibold text-slate-700 dark:text-slate-300">
                        उपलब्ध भांडी निवडा
                    </h2>

                    <div className="space-y-3">
                        {cookware.map((item) => (
                            <div
                                key={item.id}
                                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 px-4 py-3 transition hover:border-indigo-300 dark:border-slate-800 dark:hover:border-indigo-700"
                            >
                                <label className="flex cursor-pointer items-center gap-3">
                                    <input
                                        type="checkbox"
                                        checked={selected.some((i) => i.id === item.id)}
                                        onChange={() => handleSelect(item)}
                                        className="size-4 accent-indigo-600"
                                    />
                                    <span className="font-medium">{item.name}</span>
                                </label>

                                {selected.some((i) => i.id === item.id) && (
                                    <input
                                        type="number"
                                        min="1"
                                        max="1000"
                                        aria-label={`Quantity for ${item.name}`}
                                        value={selected.find((i) => i.id === item.id)?.quantity ?? 1}
                                        onChange={(event) => handleQuantity(item.id, event.target.value)}
                                        className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                                    />
                                )}
                            </div>
                        ))}
                    </div>

                    <hr className="my-7 border-slate-200 dark:border-slate-800" />

                    <h2 className="mb-3 text-xl font-bold">निवडलेली भांडी</h2>
                    {selected.length === 0 ? (
                        <p className="text-slate-500 dark:text-slate-400">
                            कृपया भांडी निवडा.
                        </p>
                    ) : (
                        <ul className="space-y-2">
                            {selected.map((item) => (
                                <li key={item.id} className="flex justify-between rounded-lg bg-slate-50 px-4 py-3 dark:bg-slate-800/70">
                                    <span>{item.name}</span>
                                    <span className="text-slate-600 dark:text-slate-300">
                                        प्रमाण: {item.quantity}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}

                    <hr className="my-7 border-slate-200 dark:border-slate-800" />

                    <button
                        onClick={generateReceipt}
                        disabled={selected.length === 0 || loading}
                        className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading
                            ? "पावती तयार होत आहे..."
                            : "पावती तयार करा"}
                    </button>

                    {receipt && (
                        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/40">
                            <h3 className="mb-3 font-semibold text-emerald-800 dark:text-emerald-300">
                                पावती तयार झाली!
                            </h3>
                            <a
                                href={receipt}
                                download="cookware-receipt.pdf"
                                className="inline-flex rounded-lg bg-emerald-700 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-600"
                            >
                                पावती डाउनलोड करा
                            </a>
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}
export default App;
