import Hero from '@/components/Hero'
import About from '@/components/About'
import UpcomingEvent from '@/components/UpcomingEvent'
import Events from '@/components/Events'
import Gallery from '@/components/Gallery'
import TestimonialsCarousel from '@/components/TestimonialsCarousel'
import Members from '@/components/Members'
import Contact from '@/components/Contact'

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <UpcomingEvent />
      <Events />
      <Gallery />
      <TestimonialsCarousel />
      <Members />
      <Contact />
    </>
  )
}
