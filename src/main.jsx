import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import DfmCalibration from './dfm/DfmCalibration.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DfmCalibration />
  </StrictMode>,
)
