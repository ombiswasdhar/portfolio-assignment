import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ProjectCaseStudyModal from '../components/ProjectCaseStudyModal'
import { projectsData } from '../components/ContentsSection'

export default function AureusPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const aureusProject = projectsData.find((p) => p.id === 'aureaus') || projectsData[2]

  const handleClose = () => {
    if (location.state && typeof location.state === 'object' && location.state.fromPortfolio) {
      navigate(-1)
    } else {
      navigate('/#work', { replace: true })
    }
  }

  return (
    <ProjectCaseStudyModal
      project={aureusProject}
      onClose={handleClose}
      allProjects={projectsData}
      onSelectProject={(p) => {
        if (p.id !== 'aureaus') {
          navigate(`/?project=${p.id}#work`, { replace: true })
        }
      }}
    />
  )
}
