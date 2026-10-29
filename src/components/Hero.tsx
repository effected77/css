'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, useScroll, useTransform, useAnimationControls, useMotionValue, useSpring } from 'framer-motion'
import Image from 'next/image'
import logo from '@/assets/logo.png'
import { fadeInLeft, fadeInRight, characterAnimation, letterContainerAnimation, letterAnimation, buttonAnimation } from '@/utils/animations'

// Particle component
const Particle = ({ size, color, initialX, initialY }: {
  size: number;
  color: string;
  initialX: number;
  initialY: number;
}) => {
  const x = useMotionValue(initialX);
  const y = useMotionValue(initialY);
  
  const xSpring = useSpring(x, { damping: 20, stiffness: 300 });
  const ySpring = useSpring(y, { damping: 20, stiffness: 300 });
  
  useEffect(() => {
    const interval = setInterval(() => {
      // Random movements
      x.set(initialX + (Math.random() - 0.5) * 40);
      y.set(initialY + (Math.random() - 0.5) * 40);
    }, 2000 + Math.random() * 2000);
    
    return () => clearInterval(interval);
  }, [initialX, initialY, x, y]);
  
  return (
    <motion.div
      className={`absolute rounded-full ${color}`}
      style={{
        x: xSpring,
        y: ySpring,
        width: size,
        height: size,
        opacity: Math.random() * 0.5 + 0.2
      }}
      animate={{
        opacity: [0.2, 0.5, 0.2],
      }}
      transition={{
        duration: 2 + Math.random() * 3,
        repeat: Infinity,
        repeatType: "reverse",
      }}
    />
  );
};

export default function Hero() {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);
  const y = useTransform(scrollY, [0, 300], [0, -50]);
  const controls = useAnimationControls();
  const [particles, setParticles] = useState<React.ReactNode[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Mouse follow animation
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const glowX = useMotionValue(0);
  const glowY = useMotionValue(0);
  const glowXSpring = useSpring(glowX, { damping: 40, stiffness: 100 });
  const glowYSpring = useSpring(glowY, { damping: 40, stiffness: 100 });
  
  useEffect(() => {
    controls.start("visible");
    
    // Generate particles
    if (containerRef.current) {
      const containerWidth = containerRef.current.offsetWidth;
      const containerHeight = containerRef.current.offsetHeight;
      
      const newParticles = [];
      const colors = [
        "bg-accent/20", 
        "bg-blue-500/20", 
        "bg-purple-500/20", 
        "bg-indigo-500/20"
      ];
      
      for (let i = 0; i < 30; i++) {
        const size = Math.random() * 8 + 2;
        const x = Math.random() * containerWidth;
        const y = Math.random() * containerHeight;
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        newParticles.push(
          <Particle 
            key={i} 
            size={size} 
            color={color} 
            initialX={x} 
            initialY={y} 
          />
        );
      }
      
      setParticles(newParticles);
    }
    
    // Mouse move handler
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setMousePosition({ x, y });
        glowX.set(x);
        glowY.set(y);
      }
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [controls, glowX, glowY]);
  
  const titleVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.03
      }
    }
  };
  
  const letterVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100, damping: 10 }
    }
  };
  
  return (
    <section id="home" className="min-h-screen flex items-center pt-16 pb-8 bg-primary overflow-hidden relative" ref={containerRef}>
      {/* Particles background */}
      <div className="absolute inset-0 pointer-events-none">
        {particles}
      </div>
      
      {/* Mouse follow glow effect */}
      <motion.div 
        className="absolute w-[300px] h-[300px] rounded-full bg-accent/10 blur-[80px] pointer-events-none"
        style={{ 
          x: glowXSpring, 
          y: glowYSpring,
          translateX: "-50%",
          translateY: "-50%"
        }}
      />
      
      {/* Background gradient */}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-accent/5 to-transparent pointer-events-none" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
          <motion.div
            variants={fadeInLeft}
            initial="hidden"
            animate={controls}
            style={{ opacity, y }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <motion.h1 
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6 relative"
              variants={titleVariants}
              initial="hidden"
              animate="visible"
            >
              <span className="relative inline-block mr-2">
                {"Welcome to".split("").map((char, index) => (
                  <motion.span key={index} variants={letterVariants} className="inline-block">
                    {char === " " ? "\u00A0" : char}
                </motion.span>
              ))}
                <motion.span 
                  className="absolute -bottom-2 left-0 h-1 bg-accent"
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ delay: 1.2, duration: 0.8 }}
                />
              </span>
              <br />
              <span className="text-accent relative inline-block">
                {"Computer Science Students Club".split("").map((char, index) => (
                  <motion.span key={`club-${index}`} variants={letterVariants} className="inline-block">
                    {char === " " ? "\u00A0" : char}
                  </motion.span>
                ))}
                <motion.span 
                  className="absolute -bottom-2 left-0 h-1 bg-white/30"
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ delay: 2.2, duration: 0.8 }}
                />
              </span>
            </motion.h1>
            
            <motion.p 
              className="text-base sm:text-lg md:text-xl mb-6 md:mb-8 text-gray-300 relative max-w-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.5 }}
            >
              Building the future of tech, one student at a time. Join us in our
              journey of learning, innovation, and growth.
              <motion.span 
                className="absolute -left-4 top-0 w-1 h-full bg-accent/40"
                initial={{ height: 0 }}
                animate={{ height: "100%" }}
                transition={{ delay: 1, duration: 0.5 }}
              />
            </motion.p>
            
            <div className="flex flex-wrap gap-3 md:gap-4">
              <motion.a 
                href="#events" 
                className="btn btn-primary text-sm md:text-base relative overflow-hidden group"
                variants={buttonAnimation}
                initial="rest"
                whileHover="hover"
                whileTap="tap"
              >
                <span className="relative z-10">View Events</span>
                <motion.span 
                  className="absolute inset-0 bg-white"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: 0 }}
                  transition={{ duration: 0.3 }}
                />
              </motion.a>
            </div>
            
            {/* Floating shape decorations */}
            <motion.div 
              className="absolute -left-10 -bottom-20 w-32 h-32 rounded-full border border-accent/20 pointer-events-none"
              animate={{ 
                rotate: 360,
                scale: [1, 1.1, 1],
              }}
              transition={{ 
                rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                scale: { duration: 3, repeat: Infinity, repeatType: "reverse" }
              }}
            />
            
            <motion.div 
              className="absolute right-0 top-0 w-20 h-20 rounded-full bg-accent/5 blur-xl pointer-events-none"
              animate={{ 
                scale: [1, 1.3, 1],
                opacity: [0.3, 0.5, 0.3]
              }}
              transition={{ 
                duration: 4,
                repeat: Infinity,
                repeatType: "reverse"
              }}
            />
          </motion.div>

          <motion.div
            variants={fadeInRight}
            initial="hidden"
            animate={controls}
            className="relative"
          >
            <motion.div 
              className="aspect-square rounded-full bg-accent/20 backdrop-blur-3xl absolute inset-0"
              animate={{ 
                scale: [1, 1.05, 1],
                opacity: [0.7, 0.9, 0.7],
                rotate: [0, 5, 0],
                filter: ["blur(20px)", "blur(30px)", "blur(20px)"]
              }}
              transition={{ 
                duration: 4, 
                repeat: Infinity,
                ease: "easeInOut",
                repeatType: "reverse"  
              }}
            />
            
            <motion.div 
              className="absolute inset-0 rounded-full border-2 border-accent/30"
              animate={{ 
                rotate: 360,
                scale: [0.8, 0.9, 0.8]
              }}
              transition={{ 
                rotate: { duration: 30, repeat: Infinity, ease: "linear" },
                scale: { duration: 4, repeat: Infinity, repeatType: "reverse" }
              }}
            />
            
            <div className="relative z-10 px-6 sm:px-10 md:px-0">
              <motion.div
                animate={{ 
                  y: [0, -10, 0],
                  rotateZ: [0, 2, 0, -2, 0]
                }}
                transition={{ 
                  duration: 5,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              >
              <Image
                src={logo}
                alt="CSSC Logo"
                width={400}
                height={400}
                  className="w-full max-w-[250px] sm:max-w-[300px] md:max-w-full mx-auto h-auto rounded-full drop-shadow-lg"
                priority
              />
              </motion.div>
            </div>
            
            {/* Orbiting dots */}
            {[...Array(8)].map((_, i) => (
              <motion.div 
                key={i}
                className="absolute w-2 h-2 rounded-full bg-accent"
                style={{ 
                  left: '50%', 
                  top: '50%',
                  opacity: 0.7,
                }}
                animate={{
                  x: Math.cos(i * (Math.PI / 4)) * 140,
                  y: Math.sin(i * (Math.PI / 4)) * 140,
                  scale: [1, 1.5, 1],
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{
                  x: { duration: 6, repeat: Infinity, repeatType: "reverse", delay: i * 0.2 },
                  y: { duration: 6, repeat: Infinity, repeatType: "reverse", delay: i * 0.2 },
                  scale: { duration: 2, repeat: Infinity, repeatType: "reverse", delay: i * 0.1 },
                  opacity: { duration: 2, repeat: Infinity, repeatType: "reverse", delay: i * 0.1 }
                }}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
