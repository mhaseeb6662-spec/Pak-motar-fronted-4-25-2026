import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Logo from "../../components/Logo";
import { useRegister } from "../../hooks/auth";

const signupSchema = Yup.object({
  name: Yup.string().min(1, "Name is required").required("Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),
});

export default function Signup() {
  console.log("🔵 Signup component rendered");

  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [devCode, setDevCode] = useState<string | null>(null);
  const registerMutation = useRegister();

  useEffect(() => {
    console.log("🟢 Signup component mounted");
    console.log("🔗 API URL from env:", import.meta.env.VITE_API_URL);

    // Test backend connection on mount
    const testBackendConnection = async () => {
      const apiUrl = import.meta.env.VITE_API_URL;
      if (!apiUrl) {
        console.error("❌ VITE_API_URL not configured");
        return;
      }

      try {
        console.log("🔍 Testing backend connection to:", apiUrl);
        const response = await fetch(`${apiUrl}/`, {
          method: "GET",
          signal: AbortSignal.timeout(5000), // 5 second timeout
        });
        console.log("✅ Backend is reachable! Status:", response.status);
        const data = await response.json();
        console.log("✅ Backend response:", data);
      } catch (err) {
        console.error("❌ Backend connection test failed:", err);
        console.error(
          "❌ This means the backend is NOT running or NOT accessible"
        );
        console.error("❌ Please check:");
        console.error("   1. Is MongoDB running?");
        console.error("   2. Is the backend server started?");
        console.error("   3. Is it running on the correct port?");
        console.error("   4. Try opening", apiUrl, "in your browser");
      }
    };

    testBackendConnection();

    return () => {
      console.log("🔴 Signup component unmounted");
    };
  }, []);

  const handleSignup = async (
    values: { name: string; email: string; password: string },
    formikHelpers?: unknown
  ) => {
    console.log("🚀 FORM SUBMITTED!", values);
    console.log("📝 Form values:", {
      name: values.name,
      email: values.email,
      password: "***",
    });
    console.log("🔄 Formik helpers:", formikHelpers);

    setError(null);
    setDevCode(null);

    try {
      console.log("📡 Starting registration API call...");
      console.log("🔗 API URL:", import.meta.env.VITE_API_URL);
      console.log("📦 Mutation state:", {
        isPending: registerMutation.isPending,
        isError: registerMutation.isError,
      });

      const response = await registerMutation.mutateAsync(values);
      console.log("✅ Registration response received:", response);

      if (response.success) {
        console.log("✅ Registration successful");
        if (response.data?.emailSent === false) {
          setError(
            "Failed to send OTP email. Please check backend logs or try again."
          );
          return;
        }
        // Store devCode if available (development mode)
        const payload = response.data;
        if (payload?.devCode) {
          console.log("🔑 Dev code received:", payload.devCode);
          setDevCode(payload.devCode);
          // In development mode, show the code for a few seconds before redirecting
          console.log(
            "⏳ Waiting 5 seconds to show dev code before redirecting..."
          );
          setTimeout(() => {
            console.log("🔄 Redirecting to OTP verification...");
            navigate(`/verify-otp?email=${encodeURIComponent(values.email)}`);
          }, 5000); // Wait 5 seconds to show the dev code
        } else {
          // Production mode - redirect immediately
          console.log("🔄 Redirecting to OTP verification...");
          navigate(`/verify-otp?email=${encodeURIComponent(values.email)}`);
        }
      } else {
        console.warn("⚠️ Registration response indicates failure:", response);
        const responseError =
          response.message || "Registration failed. Please try again.";
        setError(responseError);
      }
    } catch (err: unknown) {
      console.error("❌ Registration error caught:", err);

      // Handle network errors
      const errorObj = err as {
        code?: string;
        message?: string;
        response?: { status?: number };
      };
      if (
        errorObj &&
        typeof errorObj === "object" &&
        "code" in errorObj &&
        (errorObj.code === "ERR_NETWORK" ||
          errorObj.code === "ECONNREFUSED" ||
          errorObj.code === "ERR_CONNECTION_REFUSED")
      ) {
        const apiUrl = import.meta.env.VITE_API_URL || "not configured";
        const errorCode = errorObj.code || "UNKNOWN";
        console.error("🔴 Connection Error Details:", {
          code: errorCode,
          message: errorObj.message,
          apiUrl: apiUrl,
          fullEndpoint: `${apiUrl}/api/auth/register`,
        });
        setError(`❌ Cannot connect to backend server!
        
🔗 Trying to reach: ${apiUrl}/api/auth/register
🔴 Error Code: ${errorCode}

✅ Please check:
1. Is your backend server running? (Check your backend terminal)
2. Is it running on port 3000? (Maybe it's on a different port?)
3. Try opening ${apiUrl} in your browser - does it respond?
4. Check the browser console (F12) for detailed error info`);
        return;
      }

      // Handle missing API URL
      if (!import.meta.env.VITE_API_URL) {
        setError(
          "Configuration error: API URL is not configured. Please set VITE_API_URL in your environment variables."
        );
        return;
      }

      // Handle API response errors
      const error = err as {
        response?: { data?: { message?: string; data?: string } };
        message?: string;
      };
      const errorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.data ||
        error?.message ||
        "Registration failed. Please try again.";
      setError(errorMessage);
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-2xl p-8 max-w-md mx-auto border border-gray-100">
      <div className="mb-8 flex flex-col items-center">
        <Logo size="lg" showText={true} className="mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Create account
        </h2>
        <p className="text-sm text-gray-600 text-center">
          Join Pak Motors today
        </p>
      </div>
      <Formik
        initialValues={{ name: "", email: "", password: "" }}
        validationSchema={signupSchema}
        onSubmit={handleSignup}
      >
        {({
          isSubmitting,
          handleSubmit,
          values,
          errors,
          touched,
          isValid,
          dirty,
        }) => {
          // Log form state on every render to debug
          console.log("📊 Formik render:", {
            isSubmitting,
            isValid,
            dirty,
            values,
            errors,
            touched,
            hasErrors: Object.keys(errors).length > 0,
            errorCount: Object.keys(errors).length,
          });

          return (
            <Form
              className="space-y-4"
              onSubmit={(e) => {
                console.log("🎯 Form onSubmit event triggered");
                console.log("📋 Form values at submit:", values);
                console.log("❌ Form errors at submit:", errors);
                console.log("✅ Form isValid:", isValid);
                console.log("🔄 Form isSubmitting:", isSubmitting);

                e.preventDefault(); // Explicitly prevent default
                console.log("🛑 Event default prevented");

                // Check if form is valid before submitting
                if (!isValid) {
                  console.error(
                    "❌ Form is NOT valid, Formik will block submission"
                  );
                  console.error("❌ Validation errors:", errors);
                  return;
                }

                console.log("✅ Form is valid, calling handleSubmit");
                handleSubmit(e);
              }}
            >
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name
                </label>
                <Field
                  name="name"
                  type="text"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors duration-200"
                  placeholder="Enter your full name"
                />
                <ErrorMessage
                  name="name"
                  component="div"
                  className="mt-2 text-sm text-red-600"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email
                </label>
                <Field
                  name="email"
                  type="email"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors duration-200"
                  placeholder="Enter your email"
                />
                <ErrorMessage
                  name="email"
                  component="div"
                  className="mt-2 text-sm text-red-600"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>
                <Field
                  name="password"
                  type="password"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors duration-200"
                  placeholder="Create a password"
                />
                <ErrorMessage
                  name="password"
                  component="div"
                  className="mt-2 text-sm text-red-600"
                />
              </div>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}
              {devCode && (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-400 text-blue-900 px-6 py-4 rounded-lg text-center shadow-lg">
                  <div className="text-lg font-bold mb-2">
                    🔑 Development Mode - OTP Code
                  </div>
                  <div className="text-3xl font-mono font-bold text-blue-700 mb-2 tracking-wider">
                    {devCode}
                  </div>
                  <div className="text-sm text-blue-600">
                    ⚠️ In development mode, emails are not sent. Use this code
                    to verify your account.
                    <br />
                    Redirecting to verification page in 5 seconds...
                  </div>
                </div>
              )}
              <button
                type="submit"
                disabled={isSubmitting || registerMutation.isPending}
                onClick={(e) => {
                  console.log("🖱️ Submit button clicked");
                  console.log("🔒 Button disabled state:", {
                    isSubmitting,
                    isPending: registerMutation.isPending,
                    disabled: isSubmitting || registerMutation.isPending,
                  });
                  console.log("📋 Current form values:", values);
                  console.log("❌ Form validation errors:", errors);
                  console.log("✅ Form touched fields:", touched);
                  console.log("✅ Form isValid:", isValid);
                  console.log("🔄 Form dirty:", dirty);

                  if (Object.keys(errors).length > 0) {
                    console.error(
                      "❌ Form has validation errors, submission will be blocked"
                    );
                    console.error("❌ Errors:", errors);
                    e.preventDefault(); // Prevent submission if there are errors
                    const errorMessages = Object.entries(errors)
                      .map(([key, value]) => `${key}: ${value}`)
                      .join(", ");
                    setError(
                      `Please fix the following errors: ${errorMessages}`
                    );
                  } else {
                    console.log("✅ No validation errors, form should submit");
                  }
                }}
                className="w-full inline-flex justify-center items-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-3 text-white font-semibold hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                {registerMutation.isPending ? (
                  <div className="flex items-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Creating account...
                  </div>
                ) : (
                  "Create account"
                )}
              </button>
              <p className="text-sm text-gray-600 text-center">
                Already have an account?{" "}
                <Link to="/login" className="text-gray-900 hover:underline">
                  Log in
                </Link>
              </p>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}
