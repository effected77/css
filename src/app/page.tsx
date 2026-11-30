import Hero from '@/components/Hero'
import UpcomingEvent from '@/components/UpcomingEvent'
import About from '@/components/About'
import TestimonialsCarousel from '@/components/TestimonialsCarousel'
import Events from '@/components/Events'
import HowToJoin from '@/components/HowToJoin'
import Members from '@/components/Members'
import Contact from '@/components/Contact'

export const dynamic = 'force-dynamic'

export default function Home() {
  return (
    <>
      <Hero />
      <UpcomingEvent />
      <About />
      <TestimonialsCarousel />
      <Events />
      <HowToJoin />
      <Members />
      <Contact />
    </>
  )
}
