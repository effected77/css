'use client'

import { FiGithub, FiLinkedin, FiMail } from 'react-icons/fi'
import { motion } from 'framer-motion'

export default function Footer() {
  const socialLinks = [
    { icon: FiGithub, href: 'https://github.com/cssc' },
    { icon: FiLinkedin, href: 'https://linkedin.com/company/cssc' },
    { icon: FiMail, href: 'mailto:contact@cssc.org' },
  ]

  return (
    <footer className="bg-primary py-8 border-t border-accent/20">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex justify-center space-x-6 mb-4">
            {socialLinks.map((link, index) => (
              <motion.a
                key={index}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-accent transition-colors duration-300"
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
              >
                <link.icon size={20} />
              </motion.a>
            ))}
          </div>
          <p className="text-gray-400 text-sm md:text-base"> {new Date().getFullYear()} Computer Science Students Club. All rights reserved.</p>
        </motion.div>
      </div>
    </footer>
  )
}
