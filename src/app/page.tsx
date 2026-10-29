import Hero from '@/components/Hero'
import About from '@/components/About'
import UpcomingEvent from '@/components/UpcomingEvent'
import TestimonialsCarousel from '@/components/TestimonialsCarousel'

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <TestimonialsCarousel />
      <UpcomingEvent />
    </>
  )
}
