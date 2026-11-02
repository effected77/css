import Hero from '@/components/Hero'
import About from '@/components/About'
import TestimonialsCarousel from '@/components/TestimonialsCarousel'
import Events from '@/components/Events'
import HowToJoin from '@/components/HowToJoin'
import Members from '@/components/Members'
import Gallery from '@/components/Gallery'
import Contact from '@/components/Contact'

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <TestimonialsCarousel />
      <Events />
      <HowToJoin />
      <Members />
      <Gallery />
      <Contact />
    </>
  )
}
