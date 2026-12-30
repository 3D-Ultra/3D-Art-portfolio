import { useState } from 'react'
import { ProjectModal } from '../components/ProjectModal'
import { ShowreelModal } from '../components/ShowreelModal'
import { projects, type Project } from '../data/projects'
import { About } from '../sections/About'
import { Contact } from '../sections/Contact'
import { Hero } from '../sections/Hero'
import { Process } from '../sections/Process'
import { Projects } from '../sections/Projects'
import { Showreel } from '../sections/Showreel'
import { Skills } from '../sections/Skills'

export function Home() {
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const [showreelOpen, setShowreelOpen] = useState(false)

  return (
    <>
      <Hero />
      <About />
      <Projects onOpenProject={setActiveProject} />
      <Showreel onPlay={() => setShowreelOpen(true)} />
      <Skills />
      <Process />
      <Contact />

      <ProjectModal
        project={activeProject}
        projects={projects}
        onClose={() => setActiveProject(null)}
        onSelect={setActiveProject}
      />
      <ShowreelModal open={showreelOpen} onClose={() => setShowreelOpen(false)} />
    </>
  )
}
