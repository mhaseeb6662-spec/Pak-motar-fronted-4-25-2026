import { Formik, Form, Field, ErrorMessage } from 'formik'
import * as Yup from 'yup'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Logo from '../../components/Logo'
import { useVerifyOtp } from '../../hooks/auth'

const otpSchema = Yup.object({
  otp: Yup.string()
    .required('OTP is required')
    .matches(/^\d{6}$/, 'OTP must be exactly 6 digits'),
})

export default function VerifyOtp() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const email = searchParams.get('email') || ''
  const [error, setError] = useState<string | null>(null)

  const verifyOtpMutation = useVerifyOtp()

  useEffect(() => {
    if (!email) {
      navigate('/signup')
    }
  }, [email, navigate])

  const handleVerifyOtp = async (values: { otp: string }) => {
    if (!email) {
      setError('Email is missing. Please register again.')
      return
    }

    setError(null)
    try {
      await verifyOtpMutation.mutateAsync({
        email,
        otp: values.otp,
      })
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.response?.data?.data || 'OTP verification failed. Please try again.'
      setError(errorMessage)
    }
  }

  return (
    <div className="bg-white shadow-lg rounded-2xl p-8 max-w-md mx-auto border border-gray-100">
      <div className="mb-8 flex flex-col items-center">
        <Logo size="lg" showText={true} className="mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Verify your email</h2>
        <p className="text-sm text-gray-600 text-center">
          We've sent a 6-digit code to <strong>{email}</strong>
        </p>
        <p className="text-xs text-gray-500 text-center mt-2">
          Please check your email and enter the code below
        </p>
      </div>
      <Formik
        initialValues={{ otp: '' }}
        validationSchema={otpSchema}
        onSubmit={handleVerifyOtp}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Enter OTP</label>
              <Field 
                name="otp" 
                type="text" 
                maxLength={6}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors duration-200 text-center text-2xl tracking-widest font-mono" 
                placeholder="000000"
                onInput={(e: any) => {
                  // Only allow numbers
                  e.target.value = e.target.value.replace(/[^0-9]/g, '')
                }}
              />
              <ErrorMessage name="otp" component="div" className="mt-2 text-sm text-red-600" />
            </div>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            <button 
              type="submit" 
              disabled={isSubmitting || verifyOtpMutation.isPending} 
              className="w-full inline-flex justify-center items-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-3 text-white font-semibold hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              {verifyOtpMutation.isPending ? (
                <div className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Verifying...
                </div>
              ) : (
                'Verify OTP'
              )}
            </button>
            <p className="text-sm text-gray-600 text-center">
              Didn't receive the code? <Link to="/signup" className="text-gray-900 hover:underline">Register again</Link>
            </p>
            <p className="text-xs text-gray-500 text-center">
              OTP expires in 10 minutes. Maximum 5 attempts allowed.
            </p>
          </Form>
        )}
      </Formik>
    </div>
  )
}

