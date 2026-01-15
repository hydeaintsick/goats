"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Check, Linkedin, Globe, Shield, Zap, Users, Building2, Award, Sparkles, ArrowRight, Play, Code, Database, Cloud } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { MainHeader } from "@/components/layout/main-header"

export default function Home() {
  const [isVisible, setIsVisible] = useState(false)
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    setIsVisible(true)
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed")
          }
        })
      },
      { threshold: 0.1 }
    )

    // Observe all refs that are set
    const refs = sectionRefs.current.filter(Boolean) as HTMLDivElement[]
    refs.forEach((ref) => observer.observe(ref))

    return () => observer.disconnect()
  }, [])

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 overflow-x-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-green-200/20 rounded-full blur-3xl animate-pulse-glow"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-green-300/20 rounded-full blur-3xl animate-pulse-glow delay-300"></div>
        <div className="grid-pattern absolute inset-0 opacity-30"></div>
      </div>

      {/* Header */}
      <MainHeader />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden min-h-screen flex items-center">
        <div className="container mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className={`space-y-8 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/30 rounded-full text-green-700 dark:text-green-400 text-sm font-medium mb-4 animate-fade-in-up delay-100">
                <Sparkles className="w-4 h-4" />
                Revolutionizing Tech Talent Acquisition
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight animate-fade-in-up delay-200">
                Get Certified.{" "}
                <span className="text-gray-500 dark:text-gray-400">Get Hired.</span>
                <br />
                <span className="bg-gradient-to-r from-green-500 to-green-600 dark:from-green-400 dark:to-green-500 bg-clip-text text-transparent">
                  Become a GOAT.
                </span>
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed animate-fade-in-up delay-300">
                Revolutionize tech talent acquisition with verified skills. Showcase your expertise with AI-verified certifications instead of traditional CVs. Trusted by companies worldwide.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up delay-400">
                <Link href="/register">
                  <Button size="lg" className="w-full sm:w-auto group hover:scale-105 transition-transform shadow-lg hover:shadow-xl">
                    I'm a Talent, I Register
                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Button variant="outline" size="lg" className="w-full sm:w-auto group hover:scale-105 transition-transform">
                  <Play className="mr-2 w-4 h-4" />
                  I'm Looking for Talent
                </Button>
              </div>
            </div>
            
            {/* Floating Cards with Connections */}
            <div className="relative h-[700px] hidden lg:block">
              {/* Connecting Lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
                <defs>
                  <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22c55e" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#22c55e" stopOpacity="0.1" />
                  </linearGradient>
                </defs>
                <path
                  d="M 128 80 Q 200 200 320 350"
                  stroke="url(#lineGradient)"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  fill="none"
                  className="animate-dash"
                  style={{ strokeDashoffset: 100, animation: "dash 3s linear infinite" }}
                />
                <path
                  d="M 576 80 Q 480 200 320 350"
                  stroke="url(#lineGradient)"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  fill="none"
                  className="animate-dash"
                  style={{ strokeDashoffset: 100, animation: "dash 3s linear infinite 0.5s" }}
                />
                <path
                  d="M 128 600 Q 200 500 320 450"
                  stroke="url(#lineGradient)"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  fill="none"
                  className="animate-dash"
                  style={{ strokeDashoffset: 100, animation: "dash 3s linear infinite 1s" }}
                />
                <path
                  d="M 576 600 Q 480 500 320 450"
                  stroke="url(#lineGradient)"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                  fill="none"
                  className="animate-dash"
                  style={{ strokeDashoffset: 100, animation: "dash 3s linear infinite 1.5s" }}
                />
              </svg>

              {/* Main Skill Card */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rotate-3 bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-6 shadow-2xl w-80 z-10 animate-float hover:scale-105 transition-transform cursor-pointer">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                      <Award className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-lg">React Developer</h3>
                      <p className="text-green-100 text-sm">Level V Certified</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-white/20 rounded-full text-white text-xs font-medium backdrop-blur-sm">Full-Time</span>
                    <span className="px-3 py-1 bg-green-500 rounded-full text-white text-xs font-medium">Senior Level</span>
                  </div>
                  <div className="pt-2 border-t border-white/20">
                    <p className="text-white font-bold text-2xl">$120/hour</p>
                    <p className="text-green-100 text-sm flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      Available Worldwide
                    </p>
                  </div>
                </div>
              </div>

              {/* Profile Cards */}
              <div className="absolute top-10 left-0 bg-white dark:bg-gray-800 rounded-xl p-4 shadow-xl w-64 rotate-[-5deg] animate-float-reverse hover:scale-105 transition-transform cursor-pointer border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-600 dark:to-gray-700 rounded-full ring-2 ring-green-100 dark:ring-green-900"></div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 dark:text-white">Maria Angelica M</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Product Designer</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                      <Award className="w-3 h-3 text-green-500" />
                      Certified May 12, 2025
                    </p>
                  </div>
                  <Linkedin className="w-5 h-5 text-blue-600 hover:scale-110 transition-transform" />
                </div>
              </div>

              <div className="absolute top-20 right-0 bg-gradient-to-br from-gray-900 to-gray-800 dark:from-gray-800 dark:to-gray-700 rounded-xl p-4 shadow-xl w-64 rotate-[5deg] animate-float hover:scale-105 transition-transform cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-gray-700 to-gray-600 dark:from-gray-600 dark:to-gray-500 rounded-full ring-2 ring-green-500/30 dark:ring-green-400/30"></div>
                  <div className="flex-1">
                    <p className="font-semibold text-white dark:text-gray-100">Marcus Alexandro</p>
                    <p className="text-sm text-gray-300 dark:text-gray-400">Product Manager</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 flex items-center gap-1">
                      <Award className="w-3 h-3 text-green-400 dark:text-green-500" />
                      Level IV Certified
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-20 left-10 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-xl p-4 shadow-xl w-64 rotate-[3deg] animate-float-reverse hover:scale-105 transition-transform cursor-pointer border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-200 to-green-300 dark:from-green-700 dark:to-green-600 rounded-full ring-2 ring-green-300 dark:ring-green-700"></div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 dark:text-white">Vinco Marconzo</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">Full Stack Developer</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 flex items-center gap-1">
                      <Code className="w-3 h-3 text-green-600 dark:text-green-400" />
                      Level V • React, Node.js
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-10 right-10 bg-white dark:bg-gray-800 rounded-xl p-4 shadow-xl w-64 rotate-[-3deg] animate-float hover:scale-105 transition-transform cursor-pointer border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-600 dark:to-gray-700 rounded-full ring-2 ring-green-100 dark:ring-green-900"></div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 dark:text-white">Robert Williamson</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">DevOps Engineer</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                      <Cloud className="w-3 h-3 text-green-500 dark:text-green-400" />
                      Level V • AWS, Kubernetes
                    </p>
                  </div>
                </div>
              </div>

              {/* Tech Icons Floating */}
              <div className="absolute top-1/4 right-1/4 w-16 h-16 bg-green-100 dark:bg-green-900/50 rounded-xl flex items-center justify-center shadow-lg animate-float delay-200">
                <Code className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <div className="absolute bottom-1/3 left-1/4 w-16 h-16 bg-green-100 dark:bg-green-900/50 rounded-xl flex items-center justify-center shadow-lg animate-float-reverse delay-400">
                <Database className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By Section */}
      <section className="py-12 border-y border-gray-100 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-6">
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mb-8 animate-fade-in-up">Trusted by leading companies worldwide</p>
          <div className="flex items-center justify-center gap-12 flex-wrap opacity-60 hover:opacity-100 transition-opacity">
            {["RCK", "Miro", "Stripe", "Google", "Adobe", "Spotify"].map((company, idx) => (
              <div 
                key={company}
                className="text-2xl font-bold text-gray-400 dark:text-gray-500 hover:text-green-600 dark:hover:text-green-400 transition-colors cursor-pointer"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                {company}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 px-6 gradient-animated relative overflow-hidden">
        <div className="container mx-auto max-w-6xl relative z-10">
          <div className="text-center mb-16 scroll-reveal" ref={(el) => { sectionRefs.current[0] = el }}>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 font-mono">// About Our Platform //</p>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              Transform Your Career With{" "}
              <span className="text-gray-500 dark:text-gray-400">Verified, AI-Powered</span>{" "}
              <span className="text-green-500 dark:text-green-400">Certifications</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              From skill assessment to global recognition, our platform streamlines every step. Get certified confidently with tools built to verify expertise and eliminate fraud.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border-l-4 border-green-500 dark:border-green-400 hover-lift scroll-reveal delay-100" ref={(el) => { sectionRefs.current[1] = el }}>
              <div className="flex items-center gap-4 mb-4">
                <div className="text-5xl font-bold text-gray-900 dark:text-white">120k+</div>
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-1 h-8 bg-green-500 rounded-full animate-pulse" style={{ animationDelay: `${i * 0.1}s` }}></div>
                  ))}
                </div>
              </div>
              <p className="text-gray-600 dark:text-gray-300 text-lg mb-4 font-semibold">Certified Talents</p>
              <p className="text-gray-500 dark:text-gray-400">
                IT professionals trust our platform to showcase their verified skills and unlock global opportunities.
              </p>
            </div>
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border-l-4 border-green-500 dark:border-green-400 hover-lift scroll-reveal delay-200" ref={(el) => { sectionRefs.current[2] = el }}>
              <div className="flex items-center gap-4 mb-4">
                <div className="text-5xl font-bold text-gray-900 dark:text-white">500+</div>
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-1 h-8 bg-green-500 rounded-full animate-pulse" style={{ animationDelay: `${i * 0.1 + 0.2}s` }}></div>
                  ))}
                </div>
              </div>
              <p className="text-gray-600 dark:text-gray-300 text-lg mb-4 font-semibold">Companies Hiring</p>
              <p className="text-gray-500 dark:text-gray-400">
                Join forward-thinking companies building better teams through verified, data-driven talent acquisition.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 bg-white dark:bg-gray-900 relative">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16 scroll-reveal" ref={(el) => { sectionRefs.current[3] = el }}>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 font-mono">// Our Features //</p>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white">
              Streamline Your Career Journey{" "}
              <span className="text-gray-500 dark:text-gray-400">From Certification To Hire</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-2 border-transparent hover:border-green-500 transition-all duration-300 hover-lift scroll-reveal delay-100" ref={(el) => { sectionRefs.current[4] = el }}>
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center mb-4 shadow-lg">
                  <Zap className="w-6 h-6 text-green-600 animate-pulse" />
                </div>
                <CardTitle>Easy Certification Process</CardTitle>
                <CardDescription>
                  Get certified in minutes with our Duolingo-style gamified tests. Cover all tech levels from I to V across every technology.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-xl p-6 text-white shadow-xl">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">React</span>
                      <span className="text-xs bg-white/20 px-2 py-1 rounded backdrop-blur-sm">Level V</span>
                    </div>
                    <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                      <div className="h-full bg-white w-full animate-pulse"></div>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-xs bg-white/20 px-2 py-1 rounded backdrop-blur-sm">Full-Time</span>
                      <span className="text-xs bg-white px-2 py-1 rounded text-green-600 font-semibold">Certified</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-transparent hover:border-green-500 transition-all duration-300 hover-lift scroll-reveal delay-200" ref={(el) => { sectionRefs.current[5] = el }}>
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center mb-4 shadow-lg">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle>Find Verified Talent</CardTitle>
                <CardDescription>
                  Browse and filter certified professionals by skill level, daily rate, and location. Gain full visibility into verified expertise.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700 rounded-full ring-2 ring-gray-200 dark:ring-gray-700"></div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">John Doe</p>
                        <p className="text-xs text-gray-600 dark:text-gray-300">2+ Exp | Full Stack Developer</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-gray-900 dark:text-white">95%</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Match</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-xl p-4 hover:from-green-100 hover:to-green-200 dark:hover:from-green-800/50 dark:hover:to-green-700/50 transition-all cursor-pointer border border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-200 to-green-300 dark:from-green-700 dark:to-green-600 rounded-full ring-2 ring-green-300 dark:ring-green-700"></div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">Jane Smith</p>
                        <p className="text-xs text-gray-700 dark:text-gray-300">5+ Exp | Senior React Dev</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-green-600 dark:text-green-400">98%</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Match</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-transparent hover:border-green-500 transition-all duration-300 hover-lift scroll-reveal delay-300" ref={(el) => { sectionRefs.current[6] = el }}>
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center mb-4 shadow-lg">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle>AI-Powered Verification</CardTitle>
                <CardDescription>
                  Advanced anti-cheat protection with AI verification ensures every certification is legitimate and trustworthy.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-white dark:bg-gray-800 border-2 border-green-200 dark:border-green-800 rounded-xl p-6 shadow-lg">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-green-100 to-green-200 dark:from-green-800 dark:to-green-700 rounded-full flex items-center justify-center animate-pulse">
                        <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">AI Verified</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Anti-cheat protection active</p>
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-lg p-3 border border-green-200 dark:border-green-800">
                      <p className="text-xs text-gray-700 dark:text-gray-300 space-y-1">
                        <span className="flex items-center gap-2"><Check className="w-3 h-3 text-green-600 dark:text-green-400" /> Skills verified by AI</span>
                        <span className="flex items-center gap-2"><Check className="w-3 h-3 text-green-600 dark:text-green-400" /> No fraud guaranteed</span>
                        <span className="flex items-center gap-2"><Check className="w-3 h-3 text-green-600 dark:text-green-400" /> Global recognition</span>
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-6 bg-white dark:bg-gray-900 relative overflow-hidden">
        <div className="container mx-auto max-w-6xl relative z-10">
          <div className="text-center mb-16 scroll-reveal" ref={(el) => { sectionRefs.current[7] = el }}>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 font-mono">// How It Works //</p>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white">
              Get Certified in{" "}
              <span className="text-green-500 dark:text-green-400">Three Simple Steps</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-24 left-1/2 transform -translate-x-1/2 w-2/3 h-0.5 bg-gradient-to-r from-transparent via-green-200 dark:via-green-800 to-transparent"></div>
            
            <div className="text-center scroll-reveal delay-100" ref={(el) => { sectionRefs.current[8] = el }}>
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl font-bold shadow-lg hover:scale-110 transition-transform">
                1
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Take the Test</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Complete our gamified Duolingo-style assessment. Choose your technology and skill level (I-V). Each test is designed to verify real expertise.
              </p>
            </div>
            <div className="text-center scroll-reveal delay-200" ref={(el) => { sectionRefs.current[9] = el }}>
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl font-bold shadow-lg hover:scale-110 transition-transform">
                2
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Get Certified</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Pass the AI-verified assessment and receive your certification badge. Valid for life, recognized globally, and shareable on LinkedIn.
              </p>
            </div>
            <div className="text-center scroll-reveal delay-300" ref={(el) => { sectionRefs.current[10] = el }}>
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl font-bold shadow-lg hover:scale-110 transition-transform">
                3
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Get Hired</h3>
              <p className="text-gray-600 dark:text-gray-300">
                Companies discover your verified profile. Showcase your skill card instead of a CV. Trusted by employers worldwide.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-6 bg-white dark:bg-gray-900 relative">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16 scroll-reveal" ref={(el) => { sectionRefs.current[11] = el }}>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 font-mono">// Our Pricing //</p>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white">
              Flexible Plans That Scale{" "}
              <span className="text-gray-500 dark:text-gray-400">With Your Goals</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Talent Plan */}
            <Card className="border-2 hover-lift scroll-reveal delay-100" ref={(el) => { sectionRefs.current[12] = el }}>
              <CardHeader>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-lg">
                    <Award className="w-5 h-5 text-white" />
                  </div>
                  <span className="px-3 py-1 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 rounded-full text-sm font-medium">
                    For Talents
                  </span>
                </div>
                <CardTitle className="text-4xl mb-2">
                  $20<span className="text-xl text-gray-500 dark:text-gray-400">/Certification</span>
                </CardTitle>
                <CardDescription className="text-base">
                  One-time payment for lifetime certification. Share on LinkedIn, recognized worldwide, valid forever.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {[
                    "Lifetime validity",
                    "Shareable on LinkedIn",
                    "Globally recognized",
                    "AI-verified skills",
                    "All technologies covered",
                    "Levels I-V available"
                  ].map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-3 group">
                      <div className="w-5 h-5 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Check className="w-3 h-3 text-green-600 dark:text-green-400" />
                      </div>
                      <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                    </div>
                  ))}
                </div>
                <Button className="w-full mt-6 group hover:scale-105 transition-transform shadow-lg" size="lg">
                  Get Certified Now
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>

            {/* Company Plan */}
            <Card className="border-2 border-green-500 bg-gradient-to-br from-green-600 to-green-700 text-white shadow-2xl hover-lift scroll-reveal delay-200" ref={(el) => { sectionRefs.current[13] = el }}>
              <CardHeader>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                    <Building2 className="w-5 h-5 text-white" />
                  </div>
                  <span className="px-3 py-1 bg-white/20 text-white rounded-full text-sm font-medium backdrop-blur-sm">
                    For Companies
                  </span>
                </div>
                <CardTitle className="text-4xl mb-2 text-white">
                  10%<span className="text-xl text-green-100">/TJM per hire</span>
                </CardTitle>
                <CardDescription className="text-green-100 text-base">
                  Pay only when you hire. Access verified talent pool worldwide. Trusted third-party guarantee for skills verification.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {[
                    "Access to verified talent pool",
                    "Filter by skill level & budget",
                    "Global talent search",
                    "Skills guarantee",
                    "Fast hiring process",
                    "Trusted third-party verification"
                  ].map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-3 group">
                      <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      <span className="text-white">{feature}</span>
                    </div>
                  ))}
                </div>
                <Button variant="secondary" className="w-full mt-6 bg-white text-green-600 hover:bg-green-50 group hover:scale-105 transition-transform shadow-lg" size="lg">
                  Find Talent Now
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-green-500 via-green-600 to-green-700 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }}></div>
        <div className="container mx-auto max-w-4xl text-center relative z-10 scroll-reveal" ref={(el) => { sectionRefs.current[14] = el }}>
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            Ready to Revolutionize Your Career?
          </h2>
          <p className="text-xl text-green-100 mb-8">
            Join thousands of certified professionals and forward-thinking companies building the future of tech talent.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button variant="secondary" size="lg" className="bg-white text-green-600 hover:bg-green-50 group hover:scale-105 transition-transform shadow-xl">
                I'm a Talent, I Register
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="border-2 border-white text-white hover:bg-white/10 group hover:scale-105 transition-transform backdrop-blur-sm">
              <Play className="mr-2 w-4 h-4" />
              I'm Looking for Talent
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-lg">
                <Award className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900 dark:text-white">GOATS</span>
            </div>
            <div className="flex gap-6 text-sm text-gray-600 dark:text-gray-400">
              <a href="#" className="hover:text-green-600 dark:hover:text-green-400 transition-colors">Privacy</a>
              <a href="#" className="hover:text-green-600 dark:hover:text-green-400 transition-colors">Terms</a>
              <a href="#" className="hover:text-green-600 dark:hover:text-green-400 transition-colors">Contact</a>
            </div>
          </div>
          <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
            © {new Date().getFullYear()} GOATS. All rights reserved. Revolutionizing tech talent acquisition.
          </div>
        </div>
      </footer>
    </div>
  )
}
