import { useState } from 'react'
import { ShowreelModal } from '../components/ShowreelModal'
import { About } from '../sections/About'
import { Contact } from '../sections/Contact'
import { Hero } from '../sections/Hero'
import { Process } from '../sections/Process'
import { Projects } from '../sections/Projects'
import { Showreel } from '../sections/Showreel'
import { Skills } from '../sections/Skills'
import { type Project } from '../data/projects'

interface HomeProps {
  onNavigate: (target: string) => void
}

export function Home({ onNavigate }: HomeProps) {
  const [showreelOpen, setShowreelOpen] = useState(false)

  const scrollTo = (id: string) => onNavigate(`#${id}`)

  return (
    <>
      <Hero onExplore={() => scrollTo('work')} onShowreel={() => setShowreelOpen(true)} />
      <About />
      <Projects onOpenProject={(project: Project) => onNavigate(`#/project/${project.id}`)} />
      <Showreel onPlay={() => setShowreelOpen(true)} />
      <Skills />
      <Process />
      <Contact />

      <ShowreelModal open={showreelOpen} onClose={() => setShowreelOpen(false)} />
    </>
  )
}
