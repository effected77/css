'use client'

import { motion } from 'framer-motion'
import { FiMail } from 'react-icons/fi'
import membresData from '../membres.json'
import Image from 'next/image'

// Filter out members with empty names
const validMembers = membresData.filter(member => member.name.trim() !== '')

export default function Members() {
  return (
    <section id="members" className="py-20 bg-primary">
      <div className="container mx-auto px-4">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="section-title"
        >
          Meet Our Team
        </motion.h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {validMembers.map((member, index) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="card text-center group"
            >
              <div className="w-32 h-32 mx-auto mb-4 rounded-full overflow-hidden bg-accent/10">
                <Image 
                  src={`/images/members/${member.id}.jpg`} 
                  alt={member.name}
                  width={128}
                  height={128}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback to initial if image fails to load
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    target.parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center bg-accent/20 text-white font-bold text-xl">${member.name.charAt(0)}</div>`;
                  }}
                />
              </div>
              <h3 className="text-xl font-semibold mb-1 group-hover:text-accent transition-colors">
                {member.name}
              </h3>
              <div className="text-accent mb-2">{member.position}</div>
              <p className="text-gray-300 mb-4">{member.description}</p>
              <div className="flex justify-center space-x-4">
                <a
                  href={`mailto:${member.email}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-accent transition-colors"
                >
                  <FiMail size={20} />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
