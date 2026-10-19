import { Head, Link, useForm } from "@inertiajs/react";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { FieldError } from "../../components/shared";
export default function Login() {
    const [show, setShow] = useState(false);
    const f = useForm({ email: "", password: "", remember: false });
    return (
        <>
            <Head title="Sign in" />
            <main className="login-page">
                <div className="login-shell">
                    <section className="login-photo">
                        <img
                            className="brand-emblem login-department-logo"
                            src="/assets/images/ccslogo.png"
                            alt="MinSU Information Technology department logo"
                            width="1080"
                            height="1080"
                        />
                        <div className="login-identity">
                            <h2>
                                College of
                                <br />
                                <em>Computer Studies</em>
                            </h2>
                            <p>Student and administrator portal</p>
                        </div>
                        <div className="login-university">
                            <img
                                className="brand-emblem login-school-logo"
                                src="/assets/images/school%20logo.webp"
                                alt="Mindoro State University seal"
                                width="734"
                                height="734"
                            />
                            <span>Mindoro State University</span>
                        </div>
                    </section>
                    <section className="login-form-side">
                        <Link className="back-link" href="/">
                            Back to college website
                        </Link>
                        <div className="login-form-wrap">
                            <span className="eyebrow">CCS PORTAL</span>
                            <h1>Sign in</h1>
                            <p>Enter your account email and password.</p>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    f.post("/login", {
                                        onFinish: () => f.reset("password"),
                                    });
                                }}
                            >
                                <label>
                                    Email address
                                    <input
                                        type="email"
                                        autoComplete="username"
                                        placeholder="Your account email"
                                        required
                                        value={f.data.email}
                                        onChange={(e) =>
                                            f.setData("email", e.target.value)
                                        }
                                    />
                                    <FieldError message={f.errors.email} />
                                </label>
                                <label>
                                    Password
                                    <div className="password-input">
                                        <input
                                            type={show ? "text" : "password"}
                                            autoComplete="current-password"
                                            placeholder="Enter your password"
                                            required
                                            value={f.data.password}
                                            onChange={(e) =>
                                                f.setData(
                                                    "password",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <button
                                            type="button"
                                            aria-label={
                                                show
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                            onClick={() => setShow(!show)}
                                        >
                                            {show ? (
                                                <EyeOff size={19} />
                                            ) : (
                                                <Eye size={19} />
                                            )}
                                        </button>
                                    </div>
                                    <FieldError message={f.errors.password} />
                                </label>
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={f.data.remember}
                                        onChange={(e) =>
                                            f.setData(
                                                "remember",
                                                e.target.checked,
                                            )
                                        }
                                    />
                                    Remember me on this device
                                </label>
                                <button
                                    className="btn btn-green login-submit"
                                    disabled={f.processing}
                                >
                                    {f.processing ? "Signing in…" : "Sign in"}
                                </button>
                            </form>
                            <p className="login-help">
                                Need an account or help signing in?
                                <br />
                                Contact your authorized college administrator.
                            </p>
                        </div>
                        <p className="login-privacy">
                            Your portal is for authorized college access.
                            <br />
                            Department website development preview.
                        </p>
                    </section>
                </div>
            </main>
        </>
    );
}
