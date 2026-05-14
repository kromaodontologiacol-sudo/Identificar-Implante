'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { Upload, X, FileImage, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { TIPO_ESTUDIO_LABELS, TIPO_ESTUDIO_DESCRIPTIONS, type TipoEstudio } from '@/lib/types/database'
import Image from 'next/image'

interface CaseUploadFormProps {
  onCaseCreated: () => void
}

export function CaseUploadForm({ onCaseCreated }: CaseUploadFormProps) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [formData, setFormData] = useState({
    tipo_estudio: '' as TipoEstudio | '',
    nombre_paciente: '',
    edad: '',
    telefono: '',
    motivo_consulta: '',
    observaciones_clinicas: '',
  })

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0]
    if (selectedFile) {
      setFile(selectedFile)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(selectedFile)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.dicom']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  })

  const removeFile = () => {
    setFile(null)
    setPreview(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!file) {
      toast.error('Por favor, suba una imagen radiográfica')
      return
    }
    
    if (!formData.tipo_estudio) {
      toast.error('Por favor, seleccione el tipo de estudio')
      return
    }

    setIsAnalyzing(true)
    
    try {
      // Convert file to base64
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result as string)
        reader.readAsDataURL(file)
      })

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: base64,
          ...formData,
          edad: formData.edad ? parseInt(formData.edad) : null,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Error al analizar la radiografía')
      }

      toast.success('Análisis completado exitosamente')
      
      // Reset form
      setFile(null)
      setPreview(null)
      setFormData({
        tipo_estudio: '',
        nombre_paciente: '',
        edad: '',
        telefono: '',
        motivo_consulta: '',
        observaciones_clinicas: '',
      })
      
      onCaseCreated()
    } catch (error) {
      console.error('Analysis error:', error)
      toast.error(error instanceof Error ? error.message : 'Error al procesar la solicitud')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const selectedStudyDescription = formData.tipo_estudio 
    ? TIPO_ESTUDIO_DESCRIPTIONS[formData.tipo_estudio] 
    : null

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Image Upload Card */}
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileImage className="h-5 w-5 text-primary" />
              Imagen Radiográfica
            </CardTitle>
            <CardDescription>
              Suba la radiografía para análisis. Formatos: PNG, JPG, WEBP, DICOM (máx. 10MB)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!preview ? (
              <div
                {...getRootProps()}
                className={`
                  border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
                  transition-colors duration-200
                  ${isDragActive 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border hover:border-primary/50 hover:bg-secondary/30'
                  }
                `}
              >
                <input {...getInputProps()} />
                <Upload className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {isDragActive 
                    ? 'Suelte la imagen aquí...' 
                    : 'Arrastre una imagen o haga clic para seleccionar'
                  }
                </p>
              </div>
            ) : (
              <div className="relative">
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-black">
                  <Image
                    src={preview}
                    alt="Vista previa de radiografía"
                    fill
                    className="object-contain"
                  />
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2"
                  onClick={removeFile}
                >
                  <X className="h-4 w-4" />
                </Button>
                <p className="mt-2 text-xs text-muted-foreground text-center truncate">
                  {file?.name}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Patient Info Card */}
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle>Información del Caso</CardTitle>
            <CardDescription>
              Complete los datos del paciente y contexto clínico (opcional pero recomendado)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tipo_estudio" className="text-foreground">
                Tipo de Estudio <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.tipo_estudio}
                onValueChange={(value) => setFormData(prev => ({ ...prev, tipo_estudio: value as TipoEstudio }))}
              >
                <SelectTrigger id="tipo_estudio">
                  <SelectValue placeholder="Seleccione el tipo de radiografía" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TIPO_ESTUDIO_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedStudyDescription && (
                <p className="text-xs text-muted-foreground">{selectedStudyDescription}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="nombre_paciente">Nombre del Paciente</Label>
                <Input
                  id="nombre_paciente"
                  placeholder="Nombre completo"
                  value={formData.nombre_paciente}
                  onChange={(e) => setFormData(prev => ({ ...prev, nombre_paciente: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edad">Edad</Label>
                <Input
                  id="edad"
                  type="number"
                  placeholder="Años"
                  min="0"
                  max="120"
                  value={formData.edad}
                  onChange={(e) => setFormData(prev => ({ ...prev, edad: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefono">Teléfono</Label>
              <Input
                id="telefono"
                type="tel"
                placeholder="+57 300 123 4567"
                value={formData.telefono}
                onChange={(e) => setFormData(prev => ({ ...prev, telefono: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="motivo_consulta">Motivo de Consulta</Label>
              <Input
                id="motivo_consulta"
                placeholder="Ej: Dolor en zona molar inferior derecha"
                value={formData.motivo_consulta}
                onChange={(e) => setFormData(prev => ({ ...prev, motivo_consulta: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="observaciones_clinicas">Observaciones Clínicas</Label>
              <Textarea
                id="observaciones_clinicas"
                placeholder="Información clínica relevante, antecedentes, tratamientos previos..."
                rows={3}
                value={formData.observaciones_clinicas}
                onChange={(e) => setFormData(prev => ({ ...prev, observaciones_clinicas: e.target.value }))}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Submit Button */}
      <Button 
        type="submit" 
        size="lg" 
        className="w-full sm:w-auto"
        disabled={isAnalyzing || !file || !formData.tipo_estudio}
      >
        {isAnalyzing ? (
          <>
            <Spinner className="mr-2 h-4 w-4" />
            Analizando radiografía...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-4 w-4" />
            Analizar con IA
          </>
        )}
      </Button>
    </form>
  )
}
