'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiMail, FiInstagram, FiLinkedin, FiGithub, FiSend } from 'react-icons/fi'

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    honeypot: '' // Honeypot field to catch bots
  });
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [submissionTime, setSubmissionTime] = useState<number | null>(null);
  const formStartTime = useRef(Date.now());
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Track submission attempts to prevent rapid fire submissions
  const [submissionAttempts, setSubmissionAttempts] = useState(0);
  const lastSubmissionTime = useRef(0);

  useEffect(() => {
    // Reset the form start time when component mounts
    formStartTime.current = Date.now();

    // Track mouse position for dynamic lighting effect
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Reject if honeypot is filled (likely a bot)
    if (formData.honeypot) {
      console.log('Bot detected via honeypot');
      // Fake success to confuse bots
      setFormStatus('success');
      setFormData({ name: '', email: '', message: '', honeypot: '' });
      return;
    }
    
    // Calculate time spent on form
    const timeSpent = Date.now() - formStartTime.current;
    
    // If form was filled too quickly (less than 3 seconds), it's likely a bot
    if (timeSpent < 3000) {
      console.log('Submission too quick, likely a bot');
      setFormStatus('error');
      setErrorMessage('Please take your time to complete the form properly.');
      return;
    }
    
    // Check for multiple rapid submissions
    const now = Date.now();
    const timeSinceLastSubmission = now - lastSubmissionTime.current;
    
    if (timeSinceLastSubmission < 10000) { // 10 seconds
      setSubmissionAttempts(prev => prev + 1);
      
      if (submissionAttempts >= 2) {
        setFormStatus('error');
        setErrorMessage('Too many submission attempts. Please try again later.');
        
        // Reset after 1 minute
        setTimeout(() => {
          setSubmissionAttempts(0);
          setFormStatus('idle');
          setErrorMessage('');
        }, 60000);
        
        return;
      }
    } else {
      // Reset submission attempts if enough time has passed
      setSubmissionAttempts(0);
    }
    
    lastSubmissionTime.current = now;
    setFormStatus('submitting');
    
    try {
      const response = await fetch('/api/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          message: formData.message
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to send message');
      }
      
      setFormStatus('success');
      setFormData({ name: '', email: '', message: '', honeypot: '' });
      formStartTime.current = Date.now(); // Reset the timer
      
      // Reset success message after 5 seconds
      setTimeout(() => {
        setFormStatus('idle');
      }, 5000);
      
    } catch (error) {
      setFormStatus('error');
      setErrorMessage((error as Error).message || 'Something went wrong. Please try again.');
      
      // Reset error message after 5 seconds
      setTimeout(() => {
        setFormStatus('idle');
        setErrorMessage('');
      }, 5000);
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        when: "beforeChildren",
        staggerChildren: 0.2,
      },
    },
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { 
        type: "spring",
        stiffness: 100,
        damping: 10
      }
    },
  };

  const buttonVariants = {
    idle: { scale: 1 },
    hover: { 
      scale: 1.05,
      boxShadow: "0 0 15px rgba(92, 225, 230, 0.7)",
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    },
    tap: { scale: 0.95 }
  };

  const successVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 20
      }
    },
    exit: { 
      opacity: 0,
      y: -20,
      transition: { duration: 0.2 }
    }
  };

  return (
    <section id="contact" className="py-20 bg-primary relative overflow-hidden">
      {/* Dynamic lighting effect */}
      <div 
        className="absolute w-[500px] h-[500px] rounded-full bg-accent/10 blur-[150px] pointer-events-none"
        style={{
          left: `${mousePosition.x - 250}px`,
          top: `${mousePosition.y - 250}px`,
          opacity: 0.5,
          transition: 'left 0.3s ease-out, top 0.3s ease-out',
        }}
      />
      
      {/* Static accent lights */}
      <div className="absolute w-[300px] h-[300px] rounded-full bg-accent/10 blur-[100px] top-20 left-20 pointer-events-none animate-pulse" />
      <div className="absolute w-[350px] h-[350px] rounded-full bg-accent/5 blur-[120px] bottom-20 right-20 pointer-events-none animate-pulse" 
        style={{ animationDelay: '1s' }}
      />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="section-title"
        >
          <span className="inline-block relative">
            Get In Touch
            <motion.span 
              className="absolute -bottom-2 left-0 w-full h-1 bg-accent"
              initial={{ width: 0 }}
              whileInView={{ width: "100%" }}
              transition={{ delay: 0.3, duration: 0.8 }}
              viewport={{ once: true }}
            />
          </span>
        </motion.h2>

        <div className="grid md:grid-cols-2 gap-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-2xl font-semibold mb-4">Contact Us</h3>
            <p className="text-gray-300 mb-6">
              Have questions or want to join our community? Feel free to reach out!
            </p>
            
            <motion.div 
              className="flex items-center mb-4 text-accent"
              whileHover={{ x: 5 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <FiMail size={20} className="animate-pulse" />
              <a href="mailto:computersciencesc16@gmail.com" className="ml-2 hover:underline">
                computersciencesc16@gmail.com
              </a>
            </motion.div>

            <div className="flex space-x-4 text-gray-300">
              {[
                { icon: FiInstagram, href: "https://www.instagram.com/css_club_saida?igsh=NndwdnplZDRmbzJ1" },
                { icon: FiLinkedin, href: "https://www.linkedin.com/in/css-club-saida-a73457335?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app" },
                { icon: FiGithub, href: "https://github.com/css-club" }
              ].map((social, index) => (
                <motion.a
                  key={index}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent transition-colors"
                  whileHover={{ 
                    scale: 1.2,
                    color: "rgb(92, 225, 230)",
                    rotate: [0, -10, 10, -10, 0]
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <social.icon size={24} />
                </motion.a>
              ))}
            </div>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="relative"
          >
            <form className="space-y-4 relative z-10" onSubmit={handleSubmit}>
              <AnimatePresence>
                {formStatus === 'success' && (
                  <motion.div 
                    className="p-3 bg-green-500/20 border border-green-500 rounded-lg text-green-200"
                    variants={successVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    Your message has been sent successfully! We'll get back to you soon.
                  </motion.div>
                )}
              </AnimatePresence>
              
              <AnimatePresence>
                {formStatus === 'error' && (
                  <motion.div 
                    className="p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-200"
                    variants={successVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    {errorMessage}
                  </motion.div>
                )}
              </AnimatePresence>
              
              <motion.div variants={itemVariants}>
                <label htmlFor="name" className="block mb-2 text-sm">
                  Name
                </label>
                <motion.input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-accent focus:outline-none transition-colors"
                  required
                  disabled={formStatus === 'submitting'}
                  whileFocus={{ 
                    boxShadow: "0 0 0 2px rgba(92, 225, 230, 0.3)",
                    borderColor: "rgb(92, 225, 230)"
                  }}
                />
              </motion.div>
              <motion.div variants={itemVariants}>
                <label htmlFor="email" className="block mb-2 text-sm">
                  Email
                </label>
                <motion.input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-accent focus:outline-none transition-colors"
                  required
                  disabled={formStatus === 'submitting'}
                  whileFocus={{ 
                    boxShadow: "0 0 0 2px rgba(92, 225, 230, 0.3)",
                    borderColor: "rgb(92, 225, 230)"
                  }}
                />
              </motion.div>
              <motion.div variants={itemVariants}>
                <label htmlFor="message" className="block mb-2 text-sm">
                  Message
                </label>
                <motion.textarea
                  id="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-accent focus:outline-none transition-colors"
                  required
                  disabled={formStatus === 'submitting'}
                  whileFocus={{ 
                    boxShadow: "0 0 0 2px rgba(92, 225, 230, 0.3)",
                    borderColor: "rgb(92, 225, 230)"
                  }}
                ></motion.textarea>
              </motion.div>
              
              {/* Honeypot field - hidden from humans but bots will fill it */}
              <div className="opacity-0 absolute left-[-9999px] top-[-9999px] h-0">
                <input
                  type="text"
                  id="honeypot"
                  name="honeypot"
                  value={formData.honeypot}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              
              <motion.button 
                type="submit" 
                className={`btn btn-primary w-full flex items-center justify-center gap-2 ${formStatus === 'submitting' ? 'opacity-70 cursor-not-allowed' : ''}`}
                disabled={formStatus === 'submitting'}
                variants={buttonVariants}
                initial="idle"
                whileHover="hover"
                whileTap="tap"
              >
                {formStatus === 'submitting' ? (
                  <>
                    <div className="h-4 w-4 rounded-full border-2 border-transparent border-t-white animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message
                    <FiSend className="ml-1" />
                  </>
                )}
              </motion.button>
            </form>
            
            {/* Decorative element */}
            <motion.div 
              className="absolute -bottom-10 right-0 w-32 h-32 bg-accent/5 rounded-full blur-xl"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.5, 0.3],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                repeatType: "reverse",
              }}
            />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
