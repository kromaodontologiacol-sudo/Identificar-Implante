import { jsPDF } from 'jspdf'
import { type ImplantAIResult } from '@/lib/types/database'

interface ReportData {
  date: string
  toothPosition?: string
  confirmedBrand: string
  confirmedModel: string
  clinicianNotes?: string
  aiResult: ImplantAIResult
}

export function generateImplantReport(data: ReportData): jsPDF {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const contentWidth = pageWidth - 40 // Margenes de 20 cada lado
  const margin = 20
  let y = 20

  // Helper para agregar nueva pagina si es necesario
  const checkPageBreak = (neededSpace: number) => {
    if (y + neededSpace > 270) {
      doc.addPage()
      y = 20
      return true
    }
    return false
  }

  // Helper para texto largo con word wrap
  const addWrappedText = (text: string, x: number, startY: number, maxWidth: number, lineHeight: number = 5) => {
    const lines = doc.splitTextToSize(text, maxWidth)
    lines.forEach((line: string) => {
      checkPageBreak(lineHeight + 2)
      doc.text(line, x, y)
      y += lineHeight
    })
    return y
  }

  // Header con gradiente simulado
  doc.setFillColor(16, 185, 129) // Emerald-500
  doc.rect(0, 0, pageWidth, 45, 'F')
  doc.setFillColor(5, 150, 105) // Emerald-600
  doc.rect(0, 35, pageWidth, 10, 'F')
  
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(28)
  doc.setFont('helvetica', 'bold')
  doc.text('ImplantID', margin, 28)
  
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text('Reporte de Identificacion de Implante Dental', margin, 40)

  // Fecha a la derecha
  doc.setFontSize(10)
  doc.text(data.date, pageWidth - margin, 28, { align: 'right' })

  y = 60

  // Resultado Principal - Box destacado
  doc.setFillColor(236, 253, 245) // Emerald-50
  doc.roundedRect(margin, y, contentWidth, 50, 4, 4, 'F')
  doc.setDrawColor(16, 185, 129)
  doc.setLineWidth(0.5)
  doc.roundedRect(margin, y, contentWidth, 50, 4, 4, 'S')
  
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(5, 150, 105)
  doc.text('IDENTIFICACION CONFIRMADA', margin + 8, y + 12)
  
  // Confianza badge
  const confidence = Math.round(data.aiResult.confidence_overall * 100)
  const confidenceText = `${confidence}% confianza`
  doc.setFillColor(confidence >= 80 ? 16 : confidence >= 60 ? 234 : 239, 
                   confidence >= 80 ? 185 : confidence >= 60 ? 179 : 68, 
                   confidence >= 80 ? 129 : confidence >= 60 ? 8 : 68)
  doc.roundedRect(pageWidth - margin - 45, y + 6, 40, 10, 2, 2, 'F')
  doc.setFontSize(8)
  doc.setTextColor(255, 255, 255)
  doc.text(confidenceText, pageWidth - margin - 25, y + 13, { align: 'center' })
  
  // Marca y Modelo
  doc.setTextColor(17, 24, 39) // Gray-900
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text(data.confirmedBrand, margin + 8, y + 30)
  
  doc.setFontSize(14)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(16, 185, 129)
  doc.text(data.confirmedModel, margin + 8, y + 42)

  y += 60

  // Posicion Dental si existe
  if (data.toothPosition) {
    doc.setTextColor(107, 114, 128)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text('Posicion Dental:', margin, y)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(17, 24, 39)
    doc.text(data.toothPosition, margin + 42, y)
    y += 15
  }

  // Seccion: Caracteristicas Detectadas
  if (data.aiResult.features_detected && data.aiResult.features_detected.length > 0) {
    checkPageBreak(30)
    
    doc.setFillColor(249, 250, 251) // Gray-50
    doc.roundedRect(margin, y, contentWidth, 10, 2, 2, 'F')
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(16, 185, 129)
    doc.text('CARACTERISTICAS RADIOGRAFICAS DETECTADAS', margin + 5, y + 7)
    y += 18

    data.aiResult.features_detected.forEach(feature => {
      checkPageBreak(15)
      
      // Nombre de caracteristica
      doc.setFontSize(9)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(75, 85, 99) // Gray-600
      doc.text(feature.feature_name + ':', margin + 5, y)
      y += 5
      
      // Valor - con word wrap para texto largo
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(17, 24, 39)
      const valueLines = doc.splitTextToSize(feature.value, contentWidth - 15)
      valueLines.forEach((line: string) => {
        checkPageBreak(5)
        doc.text(line, margin + 10, y)
        y += 5
      })
      y += 3
    })
    
    y += 5
  }

  // Seccion: Otras Coincidencias
  if (data.aiResult.top_matches && data.aiResult.top_matches.length > 1) {
    checkPageBreak(30)
    
    doc.setFillColor(249, 250, 251)
    doc.roundedRect(margin, y, contentWidth, 10, 2, 2, 'F')
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(16, 185, 129)
    doc.text('OTRAS POSIBLES COINCIDENCIAS', margin + 5, y + 7)
    y += 18
    
    data.aiResult.top_matches.slice(1, 5).forEach((match, index) => {
      checkPageBreak(25)
      
      // Numero y marca
      doc.setFontSize(10)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(17, 24, 39)
      doc.text(`${index + 2}. ${match.brand_name}`, margin + 5, y)
      
      // Confianza
      const matchConf = Math.round(match.confidence * 100)
      doc.setFontSize(9)
      doc.setTextColor(107, 114, 128)
      doc.text(`${matchConf}%`, pageWidth - margin - 5, y, { align: 'right' })
      y += 5
      
      // Modelo
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(75, 85, 99)
      doc.text(match.model_name, margin + 10, y)
      y += 5
      
      // Justificacion si existe
      if (match.matching_features && match.matching_features.length > 0 && match.matching_features[0]) {
        doc.setFontSize(8)
        doc.setTextColor(107, 114, 128)
        const justLines = doc.splitTextToSize(match.matching_features[0], contentWidth - 20)
        justLines.slice(0, 3).forEach((line: string) => { // Max 3 lineas
          checkPageBreak(4)
          doc.text(line, margin + 10, y)
          y += 4
        })
      }
      y += 5
    })
  }

  // Notas del Odontologo
  if (data.clinicianNotes && data.clinicianNotes.trim()) {
    checkPageBreak(30)
    
    doc.setFillColor(249, 250, 251)
    doc.roundedRect(margin, y, contentWidth, 10, 2, 2, 'F')
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(16, 185, 129)
    doc.text('NOTAS DEL ODONTOLOGO', margin + 5, y + 7)
    y += 15
    
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(17, 24, 39)
    const noteLines = doc.splitTextToSize(data.clinicianNotes, contentWidth - 10)
    noteLines.forEach((line: string) => {
      checkPageBreak(6)
      doc.text(line, margin + 5, y)
      y += 6
    })
    y += 10
  }

  // Disclaimer - siempre al final
  checkPageBreak(45)
  y = Math.max(y + 10, 230)
  
  doc.setFillColor(254, 252, 232) // Yellow-50
  doc.setDrawColor(234, 179, 8) // Yellow-500
  doc.setLineWidth(0.3)
  doc.roundedRect(margin, y, contentWidth, 40, 3, 3, 'FD')
  
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(180, 83, 9) // Amber-700
  doc.text('AVISO LEGAL IMPORTANTE', margin + 5, y + 10)
  
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(113, 63, 18) // Yellow-900
  const disclaimer = 'Este reporte es generado por inteligencia artificial con propositos de apoyo diagnostico. La identificacion requiere confirmacion clinica por el profesional tratante. Los resultados NO sustituyen el criterio clinico profesional. El diagnostico y tratamiento final son responsabilidad exclusiva del odontologo.'
  const splitDisclaimer = doc.splitTextToSize(disclaimer, contentWidth - 10)
  let disclaimerY = y + 17
  splitDisclaimer.forEach((line: string) => {
    doc.text(line, margin + 5, disclaimerY)
    disclaimerY += 5
  })

  // Footer
  doc.setTextColor(156, 163, 175) // Gray-400
  doc.setFontSize(8)
  doc.text('Generado por ImplantID - Sistema de Identificacion de Implantes Dentales', pageWidth / 2, 287, { align: 'center' })
  doc.text('www.implantid.app', pageWidth / 2, 292, { align: 'center' })

  return doc
}

export function downloadReport(data: ReportData, filename?: string) {
  const doc = generateImplantReport(data)
  const defaultFilename = `implant-report-${data.confirmedBrand.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`
  doc.save(filename || defaultFilename)
}
