"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ImageCropper } from "@/components/auth/image-cropper"
import { RegistrationStepper } from "@/components/auth/registration-stepper"
import { Turnstile } from "next-turnstile"
import { Upload, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { z } from "zod"

const registerStep1Schema = z.object({
  title: z.enum(["Mr", "Mrs"]),
  firstName: z.string(),
  lastName: z.string(),
  dateOfBirth: z.string(),
  email: z.string().email(),
  password: z.string(),
  location: z.string(),
})

export default function RegisterPhotoPage() {
  const router = useRouter()
  const [step1Data, setStep1Data] = useState<any>(null)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [croppedImage, setCroppedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>("")
  const [showCropper, setShowCropper] = useState(false)
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string>("")
  const [turnstileToken, setTurnstileToken] = useState<string>("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Retrieve step 1 data
    const stored = sessionStorage.getItem("registerStep1")
    if (!stored) {
      router.push("/register")
      return
    }

    try {
      const data = registerStep1Schema.parse(JSON.parse(stored))
      setStep1Data(data)
    } catch {
      router.push("/register")
    }
  }, [router])

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Image is too large (max 5MB)")
        return
      }
      setSelectedImage(file)
      setShowCropper(true)
      const reader = new FileReader()
      reader.onload = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleCropComplete = (file: File) => {
    setCroppedImage(file)
    setShowCropper(false)
    const reader = new FileReader()
    reader.onload = () => {
      setImagePreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleUpload = async () => {
    if (!croppedImage) {
      setError("Please select and adjust a photo")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      const formData = new FormData()
      formData.append("file", croppedImage)

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!uploadResponse.ok) {
        throw new Error("Error uploading file")
      }

      const uploadData = await uploadResponse.json()
      setUploadedPhotoUrl(uploadData.url)
    } catch (error) {
      setError("Error uploading photo")
      setIsLoading(false)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    e.stopPropagation()

    console.log("Form submission started", {
      hasTurnstileToken: !!turnstileToken,
      turnstileTokenLength: turnstileToken?.length || 0,
      hasUploadedPhoto: !!uploadedPhotoUrl,
      hasStep1Data: !!step1Data
    })

    // Validation checks
    if (!turnstileToken || turnstileToken.trim() === "") {
      setError("Please complete the Turnstile verification")
      console.error("Validation failed: No Turnstile token")
      return
    }

    if (!uploadedPhotoUrl || uploadedPhotoUrl.trim() === "") {
      setError("Please upload your photo")
      console.error("Validation failed: No uploaded photo")
      return
    }

    if (!step1Data) {
      setError("Session expired. Please start over.")
      router.push("/register")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...step1Data,
          profilePhoto: uploadedPhotoUrl,
          turnstileToken,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Error during registration")
      }

      // Automatic login
      const result = await signIn("credentials", {
        email: step1Data.email,
        password: step1Data.password,
        redirect: false,
      })

      if (result?.error) {
        router.push("/login")
      } else {
        sessionStorage.removeItem("registerStep1")
        router.push("/dashboard")
        router.refresh()
      }
    } catch (error: any) {
      setError(error.message || "Error during registration")
    } finally {
      setIsLoading(false)
    }
  }

  if (!step1Data) {
    return null
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-2xl"
    >
      <RegistrationStepper currentStep={2} />

      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-2xl dark:text-white">Sign Up - Step 2</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Add a beautiful profile photo
          </CardDescription>
        </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                {!imagePreview ? (
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-12 text-center hover:border-green-500 dark:hover:border-green-400 transition-colors">
                    <Upload className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
                    <Label htmlFor="photo-upload" className="cursor-pointer">
                      <span className="text-green-600 dark:text-green-400 font-medium hover:text-green-700 dark:hover:text-green-500">
                        Click to upload
                      </span>
                      <span className="text-gray-600 dark:text-gray-400"> or drag and drop</span>
                    </Label>
                    <Input
                      id="photo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                      disabled={isLoading}
                    />
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                      PNG, JPG up to 5MB
                    </p>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="w-48 h-48 mx-auto rounded-full overflow-hidden border-4 border-green-500 shadow-lg">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {!uploadedPhotoUrl && (
                      <div className="flex gap-2 justify-center mt-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowCropper(true)}
                          disabled={isLoading}
                        >
                          Adjust
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setSelectedImage(null)
                            setCroppedImage(null)
                            setImagePreview("")
                            setUploadedPhotoUrl("")
                          }}
                          disabled={isLoading}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Change
                        </Button>
                        <Button
                          type="button"
                          onClick={handleUpload}
                          disabled={isLoading || !!uploadedPhotoUrl}
                        >
                          {isLoading ? "Uploading..." : "Upload"}
                        </Button>
                      </div>
                    )}
                    {uploadedPhotoUrl && (
                      <p className="text-center text-sm text-green-600 dark:text-green-400 mt-2">
                        ✓ Photo uploaded successfully
                      </p>
                    )}
                  </div>
                )}
              </div>

              {uploadedPhotoUrl && (
                <div className="space-y-4">
                  <div>
                    <Label>Security Verification</Label>
                    <Turnstile
                      siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                      onVerify={(token) => {
                        console.log("Turnstile onVerify called with token:", token)
                        if (token && typeof token === "string" && token.length > 0) {
                          console.log("Turnstile verification success, token received, length:", token.length)
                          setTurnstileToken(token)
                          setError("")
                        } else {
                          console.error("Turnstile token invalid:", token)
                          setError("Security verification failed. Please try again.")
                        }
                      }}
                      onError={() => {
                        console.error("Turnstile error")
                        setTurnstileToken("")
                        setError("Security verification failed. Please try again.")
                      }}
                      onExpire={() => {
                        console.warn("Turnstile expired")
                        setTurnstileToken("")
                        setError("Security verification expired. Please verify again.")
                      }}
                    />
                    {turnstileToken && (
                      <p className="text-sm text-green-600 dark:text-green-400 mt-2">
                        ✓ Security verification complete
                      </p>
                    )}
                  </div>

                  <div className="flex gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => router.push("/register")}
                      disabled={isLoading}
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1"
                      disabled={isLoading || !turnstileToken || !uploadedPhotoUrl}
                    >
                      {isLoading ? "Registering..." : "Complete Registration"}
                    </Button>
                  </div>
                  {(!turnstileToken || !uploadedPhotoUrl) && (
                    <div className="text-xs text-gray-500 dark:text-gray-400 text-center space-y-1">
                      {!uploadedPhotoUrl && (
                        <p className="text-red-600 dark:text-red-400">⚠ Please upload your photo</p>
                      )}
                      {!turnstileToken && (
                        <p className="text-red-600 dark:text-red-400">⚠ Please complete the security verification</p>
                      )}
                    </div>
                  )}
                  {/* Debug info - remove in production */}
                  {process.env.NODE_ENV === "development" && (
                    <div className="text-xs text-gray-400 dark:text-gray-600 mt-2 p-2 bg-gray-100 dark:bg-gray-800 rounded">
                      Debug: Token={turnstileToken ? "✓" : "✗"}, Photo={uploadedPhotoUrl ? "✓" : "✗"}, Loading={isLoading ? "yes" : "no"}
                    </div>
                  )}
                </div>
              )}
            </form>
          </CardContent>
        </Card>

      {showCropper && selectedImage && (
        <ImageCropper
          image={selectedImage}
          onCropComplete={handleCropComplete}
          onCancel={() => setShowCropper(false)}
        />
      )}
    </motion.div>
  )
}
