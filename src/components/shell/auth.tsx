"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { passwordVerifier } from "@/lib/storage/adapter";
import {
  examiner,
  type Profile,
  student,
  useCourse,
} from "@/lib/storage/store";
import { Brand } from "./chrome";

const email = z.email("Enter a valid email address.").trim();
const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128, "Use at most 128 characters.");
const loginSchema = z.object({ email, password });
const signupSchema = loginSchema.extend({
  name: z.string().trim().min(2, "Enter your full name.").max(80),
  grade: z.enum(["Grade 9", "Grade 10", "Teacher / Examiner"]),
  helper: z.enum(["English only", "English + Sinhala", "English + Tamil"]),
  school: z.string().trim().max(120),
  medium: z.string().trim().max(50),
});
type LoginFields = z.infer<typeof loginSchema>;
type SignupFields = z.infer<typeof signupSchema>;

export function AuthPage({ signup = false }: { signup?: boolean }) {
  return (
    <main id="main-content" className="auth-shell">
      <aside className="auth-aside">
        <Brand />
        <div className="auth-art">
          <svg
            role="img"
            aria-label="Atom shell and particle lattice diagram"
            viewBox="0 0 480 300"
          >
            <defs>
              <pattern
                id="auth-grid"
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
              >
                <path d="M24 0H0V24" stroke="#d4ddd0" fill="none" />
              </pattern>
            </defs>
            <rect width="480" height="300" rx="12" fill="url(#auth-grid)" />
            <g stroke="#0e6b6b" strokeWidth="2" fill="none">
              <circle cx="187" cy="150" r="57" />
              <circle cx="187" cy="150" r="91" />
              <circle cx="187" cy="150" r="123" />
              <path d="M310 150h96m-35-36 36 36-36 36" />
            </g>
            <g fill="#0e6b6b">
              <circle cx="187" cy="150" r="18" />
              <circle cx="187" cy="27" r="7" />
              <circle cx="278" cy="150" r="7" />
              <circle cx="187" cy="207" r="7" />
              <circle cx="64" cy="150" r="7" />
            </g>
            <g fill="#c26d1f">
              <circle cx="187" cy="59" r="7" />
              <circle cx="244" cy="150" r="7" />
              <circle cx="187" cy="273" r="7" />
            </g>
          </svg>
          <h2>A notebook for the science you can’t see.</h2>
          <ul>
            <li>
              <BookOpen size={20} /> Lesson checkpoints
            </li>
            <li>
              <ClipboardCheck size={20} /> Quiz and mastery scores
            </li>
            <li>
              <ShieldCheck size={20} /> Your private reflective journal
            </li>
          </ul>
        </div>
      </aside>
      <section className="auth-main">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <Brand />
          </div>
          <h2>
            {signup ? "Create a learner profile" : "Sign in to Atoms & Matter"}
          </h2>
          <p className="muted">
            Your profile and learning activity are saved in this browser. Use a
            demo profile to explore immediately.
          </p>
          {signup ? <SignupForm /> : <LoginForm />}
          <p className="auth-switch">
            {signup ? "Already have a profile?" : "New to the course?"}{" "}
            <Link href={signup ? "/login" : "/signup"}>
              {signup ? "Log in" : "Create a learner profile"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
function Password({
  input,
  error,
  creating = false,
}: {
  input: ReturnType<ReturnType<typeof useForm<LoginFields>>["register"]>;
  error?: string;
  creating?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label>
      Password
      <span className="password-wrap">
        <input
          {...input}
          type={visible ? "text" : "password"}
          autoComplete={creating ? "new-password" : "current-password"}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "password-error" : undefined}
        />
        <button
          className="icon-button"
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </span>
      {error && (
        <small id="password-error" className="error">
          {error}
        </small>
      )}
    </label>
  );
}
function LoginForm() {
  const router = useRouter();
  const form = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const { errors, isSubmitting } = form.formState;
  const signIn = (profile: Profile) => {
    useCourse.getState().signIn(profile);
    router.push("/course");
  };
  return (
    <>
      <form
        className="form-stack"
        noValidate
        onSubmit={form.handleSubmit(async (fields) => {
          try {
            const account = useCourse
              .getState()
              .accounts.find(
                (a) => a.profile.email === fields.email.toLowerCase(),
              );
            if (
              !account ||
              account.verifier !==
                (await passwordVerifier(fields.password, account.salt))
            ) {
              form.setError("root", {
                message:
                  "Check the email and password for a profile created in this browser.",
              });
              return;
            }
            signIn(account.profile);
          } catch {
            form.setError("root", {
              message:
                "The browser could not unlock this profile. Try localhost or HTTPS, or use a demo profile.",
            });
          }
        })}
      >
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            {...form.register("email")}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && (
            <small className="error">{errors.email.message}</small>
          )}
        </label>
        <Password
          input={form.register("password")}
          error={errors.password?.message}
        />
        {errors.root && (
          <p className="error" role="alert">
            {errors.root.message}
          </p>
        )}
        <button
          className="button primary"
          disabled={isSubmitting}
          type="submit"
        >
          Sign in to Course <ArrowRight size={18} />
        </button>
      </form>
      <div className="form-divider">Or explore immediately</div>
      <div className="demo-actions">
        <button
          className="button secondary"
          type="button"
          onClick={() => signIn(student)}
        >
          Continue as Demo Student (Grade 9)
        </button>
        <button
          className="button secondary"
          type="button"
          onClick={() => signIn(examiner)}
        >
          Examiner Preview (All Units Unlocked)
        </button>
      </div>
    </>
  );
}
function SignupForm() {
  const router = useRouter();
  const form = useForm<SignupFields>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      grade: "Grade 9",
      helper: "English only",
      school: "",
      medium: "",
    },
  });
  const { errors, isSubmitting } = form.formState;
  return (
    <form
      className="form-stack"
      noValidate
      onSubmit={form.handleSubmit(async (fields) => {
        try {
          const salt = crypto.randomUUID();
          const verifier = await passwordVerifier(fields.password, salt);
          const profile = {
            id: crypto.randomUUID(),
            name: fields.name,
            email: fields.email.toLowerCase(),
            grade: fields.grade,
            helper: fields.helper,
            school: fields.school,
            medium: fields.medium,
          };
          if (useCourse.getState().register({ profile, salt, verifier }))
            router.push("/course");
          else
            form.setError("email", {
              message: "This email already has a profile in this browser.",
            });
        } catch {
          form.setError("root", {
            message:
              "The browser could not save the profile. Open the course on localhost or HTTPS, or use a demo profile.",
          });
        }
      })}
    >
      <label>
        Full name
        <input
          autoComplete="name"
          {...form.register("name")}
          aria-invalid={Boolean(errors.name)}
        />
        {errors.name && <small className="error">{errors.name.message}</small>}
      </label>
      <label>
        Email
        <input
          type="email"
          autoComplete="email"
          {...form.register("email")}
          aria-invalid={Boolean(errors.email)}
        />
        {errors.email && (
          <small className="error">{errors.email.message}</small>
        )}
      </label>
      <Password
        input={form.register("password")}
        error={errors.password?.message}
        creating
      />
      <div className="form-row">
        <label>
          Grade
          <select {...form.register("grade")}>
            <option>Grade 9</option>
            <option>Grade 10</option>
            <option>Teacher / Examiner</option>
          </select>
        </label>
        <label>
          Glossary helper
          <select {...form.register("helper")}>
            <option>English only</option>
            <option>English + Sinhala</option>
            <option>English + Tamil</option>
          </select>
        </label>
      </div>
      <div className="form-row">
        <label>
          School (optional)
          <input maxLength={120} {...form.register("school")} />
        </label>
        <label>
          Medium (optional)
          <input maxLength={50} {...form.register("medium")} />
        </label>
      </div>
      {errors.root && (
        <p className="error" role="alert">
          {errors.root.message}
        </p>
      )}
      <button className="button primary" disabled={isSubmitting} type="submit">
        Create Profile <ArrowRight size={18} />
      </button>
    </form>
  );
}
