'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { FiMenu, FiX, FiChevronDown } from 'react-icons/fi'
import logo from '@/assets/logo.png'
import { motion, AnimatePresence } from 'framer-motion'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeItem, setActiveItem] = useState('/')
  
  useEffect(() => {
    const handleScroll = () => {
      const offset = window.scrollY
      if (offset > 50) {
        setScrolled(true)
      } else {
        setScrolled(false)
      }
    }
    
    // Update active menu item based on pathname
    const path = window.location.pathname
    setActiveItem(path)
    
    window.addEventListener('scroll', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const menuItems = [
    { href: '/', label: 'Home' },
    { href: '/events', label: 'Events' },
    { href: '/members', label: 'Members' },
    { href: '/contact', label: 'Contact' },
  ]

  const navbarVariants = {
    hidden: { y: -100, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { 
        type: "spring",
        stiffness: 100,
        damping: 20,
        staggerChildren: 0.1
      }
    }
  }

  const linkVariants = {
    hidden: { y: -20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { type: "spring", stiffness: 300, damping: 20 }
    },
    hover: { 
      y: -3,
      color: "#5ce1e6",
      transition: { duration: 0.2 }
    },
    tap: { 
      y: 0,
      scale: 0.95
    }
  }

  return (
    <motion.nav 
      className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-primary/95 backdrop-blur-md py-2 shadow-lg' : 'bg-primary/80 backdrop-blur-sm py-2'}`}
      variants={navbarVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center">
          <Link href="/" className="flex items-center">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative overflow-hidden"
            >
              <Image
                src={logo}
                alt="CSSC Logo"
                width={140}
                height={140}
                className="w-auto h-12 md:h-14"
                priority
              />
              <motion.div 
                className="absolute inset-0 bg-accent/20 rounded-full"
                initial={{ scale: 0, opacity: 0 }}
                whileHover={{ 
                  scale: 1.5, 
                  opacity: 0.4,
                  transition: { duration: 0.5 }
                }}
              />
            </motion.div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-1">
            {menuItems.map((item, index) => {
              const isActive = activeItem === item.href;
              return (
                <motion.div
                  key={item.href}
                  variants={linkVariants}
                  whileHover="hover"
                  whileTap="tap"
                  className="relative px-3 py-2"
                >
                  <Link
                    href={item.href}
                    className={`text-sm font-medium transition-colors ${isActive ? 'text-accent' : 'text-white hover:text-accent'}`}
                    onClick={() => setActiveItem(item.href)}
                  >
                    {item.label}
                  </Link>
                  {isActive && (
                    <motion.div 
                      className="absolute bottom-0 left-0 w-full h-0.5 bg-accent"
                      layoutId="navbar-underline"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </motion.div>
              );
            })}
            {/* Join Us Button */}
            <motion.a
              href="https://docs.google.com/forms/d/e/1FAIpQLSd2JB1OztqhZwcmgAgoIq86eYSCr-njZRh2uiLf9UAF8qFKgA/viewform?usp=sharing&ouid=102924203214461623036"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 px-4 py-2 bg-accent text-black text-sm font-bold rounded-md hover:bg-accent/90 transition-all duration-300"
              whileHover={{ scale: 1.05, boxShadow: "0px 5px 15px rgba(92, 225, 230, 0.4)" }}
              whileTap={{ scale: 0.95 }}
            >
              Join Us
            </motion.a>
          </div>

          {/* Mobile Menu Button */}
          <motion.button
            className="md:hidden text-white p-1 rounded-md bg-accent/10"
            onClick={() => setIsOpen(!isOpen)}
            whileHover={{ scale: 1.05, backgroundColor: "rgba(92, 225, 230, 0.2)" }}
            whileTap={{ scale: 0.95 }}
          >
            <AnimatePresence mode="wait">
              {isOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <FiX size={22} />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <FiMenu size={22} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div 
              className="md:hidden mt-2 overflow-hidden rounded-md bg-primary/90 backdrop-blur-lg"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <div className="py-2 px-3 border-t border-white/10">
                {menuItems.map((item, index) => {
                  const isActive = activeItem === item.href;
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className="relative"
                    >
                      <Link
                        href={item.href}
                        className={`block py-2 px-2 text-sm font-medium rounded-md transition-colors ${isActive ? 'text-accent bg-accent/10' : 'text-white hover:text-accent hover:bg-white/5'}`}
                        onClick={() => {
                          setIsOpen(false);
                          setActiveItem(item.href);
                        }}
                      >
                        {item.label}
                      </Link>
                    </motion.div>
                  );
                })}
                {/* Join Us Button for Mobile */}
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: menuItems.length * 0.1 }}
                  className="mt-2 pt-2 border-t border-white/10"
                >
                  <a
                    href="https://docs.google.com/forms/d/e/1FAIpQLSd2JB1OztqhZwcmgAgoIq86eYSCr-njZRh2uiLf9UAF8qFKgA/viewform?usp=sharing&ouid=102924203214461623036"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block py-2 px-2 text-sm font-bold text-center rounded-md bg-accent text-black hover:bg-accent/90 transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    Join Us
                  </a>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  )
}
