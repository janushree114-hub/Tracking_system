import { useState, FormEvent, ChangeEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register } from "../api/resources";

export default function Register() {
  const [form, setForm] = useState({
    username: "", email: "", first_name: "", last_name: "",
    password: "", password2: "", role: "VIEWER", department: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const update = (field: string) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await register(form);
      navigate("/login");
    } catch (err: any) {
      const data = err?.response?.data?.errors;
      setError(data ? JSON.stringify(data) : "Registration failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <div className="w-full max-w-md">
        <h1 className="text-xl font-bold text-gray-900 text-center mb-6">Create an account</h1>
        <form onSubmit={handleSubmit} className="card space-y-4">
          {error && <div className="bg-red-50 text-red-700 text-xs rounded-lg px-3 py-2 break-words">{error}</div>}

          <div className="grid grid-cols-2 gap-3">
            <input className="input" placeholder="First name" value={form.first_name} onChange={update("first_name")} />
            <input className="input" placeholder="Last name" value={form.last_name} onChange={update("last_name")} />
          </div>
          <input className="input" placeholder="Username" value={form.username} onChange={update("username")} required />
          <input className="input" type="email" placeholder="Email" value={form.email} onChange={update("email")} required />
          <input className="input" placeholder="Department" value={form.department} onChange={update("department")} />
          <select className="input" value={form.role} onChange={update("role")}>
            <option value="VIEWER">Viewer</option>
            <option value="ANALYST">Security Analyst</option>
            <option value="ADMIN">Administrator</option>
          </select>
          <input className="input" type="password" placeholder="Password" value={form.password} onChange={update("password")} required />
          <input className="input" type="password" placeholder="Confirm password" value={form.password2} onChange={update("password2")} required />

          <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
            {isSubmitting ? "Creating account..." : "Register"}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-brand-600 font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
