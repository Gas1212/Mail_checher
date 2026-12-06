'use client';

import { motion } from 'framer-motion';
import { Check, Mail, Shield, Zap, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Hero() {
  const features = [
    { icon: Check, label: 'Syntax Validation' },
    { icon: Mail, label: 'DNS Verification' },
    { icon: Zap, label: 'SMTP Check' },
    { icon: Shield, label: 'Disposable Detection' },
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-sg-teal-soft" />

      {/* Animated background blobs */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sg-teal rounded-full filter blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-sg-teal rounded-full filter blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-flex items-center space-x-2 bg-sg-teal-soft text-sg-teal px-4 py-2 rounded-full mb-8"
          >
            <Check className="w-4 h-4" />
            <span className="text-sm font-medium">4 Validation Checks Included</span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
          >
            <span className="text-sg-ink">
              Validate Emails
            </span>
            <br />
            <span className="text-sg-ink">Instantly & Accurately</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-xl text-sg-muted mb-12 max-w-3xl mx-auto leading-relaxed"
          >
            Verify email syntax, DNS records, SMTP validity, and detect disposable addresses
            with our powerful email validation service. Get instant results.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="mb-12 flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link
              href="/tools/email-checker"
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-sg-teal rounded-lg hover:bg-sg-teal-dark transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Check Email Now
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-sg-teal bg-white rounded-lg border-2 border-sg-line hover:border-sg-line hover:bg-sg-teal-soft transition-all duration-200"
            >
              View All Tools
            </Link>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="flex flex-wrap justify-center gap-6 text-sm text-sg-muted"
          >
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.1, duration: 0.4 }}
                  className="flex items-center space-x-2"
                >
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <Icon className="w-4 h-4 text-green-600" />
                  </div>
                  <span className="font-medium">{feature.label}</span>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
      >
        <div className="w-6 h-10 border-2 border-gray-400 rounded-full flex justify-center">
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2"
          />
        </div>
      </motion.div>
    </section>
  );
}
