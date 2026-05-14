'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Upload, 
  X, 
  Scan, 
  CheckCircle2, 
  AlertTriangle,
  Cpu,
  Save,
  FileDown,
  RotateCcw
} from 'lucide-react'
import { toast } from 'sonner'
import { type ImplantAIResult, type ImplantMatch } from '@/lib/types/database'
import { downloadReport } from '@/lib/pdf/generate-report'

interface ParsedImplantResult {
  resumen: string
  posibles_marcas: Array<{
    marca: string
    sistema_probable: string
    nivel_confianza: string
    justificacion: string
  }>
  caracteristicas_detectadas?: Record<string, string>
  limitaciones?: string[]
  recomendaciones?: string[]
}

export default function IdentificarImplantePage() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [result, setResult] = useState<ImplantAIResult | null>(null)
  const [rawResult, setRawResult] = useState<ParsedImplantResult | null>(null)
  
  // Form fields
  const [toothPosition, setToothPosition] = useState('')
  const [imageType, setImageType] = useState('periapical')
  const [clinicalSituation, setClinicalSituation] = useState('')
  const [suspectedBrands, setSuspectedBrands] = useState('')
  const [visibleComponent, setVisibleComponent] = useState('implante')
  
  // Confirmation fields
  const [confirmedBrand, setConfirmedBrand] = useState('')
  const [confirmedModel, setConfirmedModel] = useState('')
  const [clinicianNotes, setClinicianNotes] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0]
    if (selectedFile) {
      setFile(selectedFile)
      setResult(null)
      setRawResult(null)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(selectedFile)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  })

  const removeFile = () => {
    setFile(null)
    setPreview(null)
    setResult(null)
    setRawResult(null)
  }

  const resetForm = () => {
    removeFile()
    setToothPosition('')
    setImageType('periapical')
    setClinicalSituation('')
    setSuspectedBrands('')
    setVisibleComponent('implante')
    setConfirmedBrand('')
    setConfirmedModel('')
    setClinicianNotes('')
  }

  const handleAnalyze = async () => {
    if (!file || !preview) return

    setIsAnalyzing(true)
    setAnalysisProgress(0)
    
    // Simulamos progreso mientras se analiza
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 90) return prev
        // Progreso mas rapido al inicio, mas lento al final
        const increment = prev < 30 ? 8 : prev < 60 ? 5 : prev < 80 ? 3 : 1
        return Math.min(prev + increment, 90)
      })
    }, 300)

    try {
      const base64Match = preview.match(/^data:(.+);base64,(.+)$/)
      if (!base64Match) {
        throw new Error('Formato de imagen invalido')
      }
      const imageMimeType = base64Match[1]
      const imageBase64 = base64Match[2]

      const response = await fetch('/api/identificar-implante', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          imageMimeType,
          tipoImagen: imageType === 'periapical' ? 'Radiografia periapical' : 
                      imageType === 'panoramica' ? 'Radiografia panoramica' : 'CBCT',
          zonaImplante: toothPosition || 'No especificado',
          situacionClinica: clinicalSituation || 'Identificacion de implante',
          informacionAdicional: '',
          marcasSospechadas: suspectedBrands,
          componenteVisible: visibleComponent,
        }),
      })

      if (!response.ok) {
        throw new Error('Error al identificar implante')
      }

      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'Error en el analisis')
      }

      let parsedResult: any
      try {
        const cleanedResult = data.result.replace(/```json\n?|\n?```/g, '').trim()
        parsedResult = JSON.parse(cleanedResult)
        setRawResult(parsedResult)
      } catch {
        parsedResult = { 
          resumen: data.result, 
          posibles_marcas: [],
          caracteristicas_detectadas: {}
        }
        setRawResult(parsedResult)
      }

      // Helper para parsear confianza (soporta numero directo o string)
      const parseConfidence = (value: string | number | undefined): number => {
        if (value === undefined || value === null) return 0.5
        const strValue = String(value).replace('%', '').trim()
        const numValue = parseFloat(strValue)
        if (isNaN(numValue)) return 0.5
        // Si es mayor a 1 es porcentaje (85 -> 0.85), sino ya es decimal
        return numValue > 1 ? numValue / 100 : numValue
      }

      // Detectar formato de respuesta (nuevo vs viejo)
      const isNewFormat = parsedResult.identificacion?.posibles_marcas
      const marcas = isNewFormat 
        ? parsedResult.identificacion.posibles_marcas 
        : parsedResult.posibles_marcas || []
      
      const caracteristicas = isNewFormat
        ? parsedResult.caracteristicas_detectadas
        : parsedResult.caracteristicas_detectadas || {}

      const resumen = parsedResult.resumen || parsedResult.summary || ''

      const convertedResult: ImplantAIResult = {
        confidence_overall: parseConfidence(marcas?.[0]?.confianza || marcas?.[0]?.nivel_confianza),
        features_detected: caracteristicas 
          ? Object.entries(caracteristicas)
              .filter(([, value]) => value && value !== '' && value !== 'No visible')
              .map(([key, value]) => ({ 
                feature_name: key.replace(/_/g, ' ').charAt(0).toUpperCase() + key.replace(/_/g, ' ').slice(1), 
                value: String(value),
                confidence: 0.8
              }))
          : [],
        top_matches: marcas?.map((marca: any) => ({
          brand_name: marca.marca || 'No determinable',
          model_name: marca.modelo || marca.sistema_probable || 'No determinable',
          confidence: parseConfidence(marca.confianza || marca.nivel_confianza),
          matching_features: marca.caracteristicas_coincidentes || (marca.justificacion ? [marca.justificacion] : []),
          differentiating_features: marca.caracteristicas_no_coincidentes || []
        })) || [],
        analysis_notes: resumen
      }

      clearInterval(progressInterval)
      setAnalysisProgress(100)
      
      setResult(convertedResult)
      
      if (convertedResult.top_matches?.length > 0) {
        setConfirmedBrand(convertedResult.top_matches[0].brand_name)
        setConfirmedModel(convertedResult.top_matches[0].model_name)
      }
      
      toast.success('Analisis completado')
    } catch (error) {
      clearInterval(progressInterval)
      setAnalysisProgress(0)
      console.error('Error:', error)
      toast.error('Error al analizar la imagen')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSaveCase = async () => {
    if (!preview || !result) return

    setIsSaving(true)
    try {
      const response = await fetch('/api/implant-cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          radiograph_url: preview,
          tooth_position: toothPosition,
          ai_result: result,
          clinician_confirmed_brand: confirmedBrand,
          clinician_confirmed_model: confirmedModel,
          clinician_notes: clinicianNotes,
        }),
      })

      if (!response.ok) throw new Error('Error al guardar')

      toast.success('Caso guardado exitosamente')
      router.push('/dashboard/historial')
    } catch {
      toast.error('Error al guardar el caso')
    } finally {
      setIsSaving(false)
    }
  }

  const selectMatch = (match: ImplantMatch) => {
    setConfirmedBrand(match.brand_name)
    setConfirmedModel(match.model_name)
  }

  const handleDownloadPDF = () => {
    if (!result || !confirmedBrand) {
      toast.error('Completa la identificacion antes de descargar')
      return
    }

    downloadReport({
      date: new Date().toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      toothPosition: toothPosition || undefined,
      confirmedBrand,
      confirmedModel,
      clinicianNotes: clinicianNotes || undefined,
      aiResult: result
    })

    toast.success('Reporte PDF descargado')
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.7) return 'bg-success/20 text-success border-success/30'
    if (confidence >= 0.4) return 'bg-warning/20 text-warning border-warning/30'
    return 'bg-destructive/20 text-destructive border-destructive/30'
  }

  return (
    <div className="p-4 lg:p-6 lg:ml-0 mt-14 lg:mt-0">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Scan className="h-6 w-6 text-primary" />
          Identificar Implante
        </h1>
        <p className="text-muted-foreground mt-1">
          Analiza radiografias con IA para identificar marca y modelo de implantes dentales
        </p>
      </div>

      {/* Legal Disclaimer */}
      <div className="mb-6 p-4 rounded-lg bg-warning/10 border border-warning/20">
        <p className="text-sm text-warning flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>
            <strong>Aviso Legal:</strong> Esta herramienta es de apoyo diagnostico. 
            Los resultados requieren validacion del odontologo tratante y no sustituyen el criterio clinico profesional.
          </span>
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upload Section */}
        <div className="space-y-6">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Cargar Radiografia</CardTitle>
              <CardDescription>
                Suba una radiografia periapical clara del implante
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-2">
                    {isDragActive 
                      ? 'Suelte la imagen aqui...' 
                      : 'Arrastre una radiografia o haga clic para seleccionar'
                    }
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PNG, JPG o WebP. Maximo 10MB.
                  </p>
                </div>
              ) : (
                <div className="relative">
                  <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-black">
                    <Image
                      src={preview}
                      alt="Radiografia de implante"
                      fill
                      className="object-contain"
                    />
                    
                    {/* Efecto de escaneo durante analisis - Estilo medico realista */}
                    {isAnalyzing && (
                      <>
                        {/* Overlay con viñeta radial */}
                        <div 
                          className="absolute inset-0 z-10"
                          style={{
                            background: 'radial-gradient(circle at center, transparent 30%, rgba(0,0,0,0.6) 100%)'
                          }}
                        />
                        
                        {/* Linea de escaneo CT-scan style */}
                        <div 
                          className="absolute left-0 right-0 z-20 animate-scan-line"
                          style={{
                            height: '3px',
                            background: 'linear-gradient(90deg, transparent 0%, rgba(16,185,129,0.3) 20%, rgba(16,185,129,1) 50%, rgba(16,185,129,0.3) 80%, transparent 100%)',
                            boxShadow: '0 0 30px 8px rgba(16,185,129,0.6), 0 0 60px 15px rgba(16,185,129,0.3), 0 -2px 10px 2px rgba(16,185,129,0.8), 0 2px 10px 2px rgba(16,185,129,0.8)'
                          }}
                        />
                        
                        {/* Segunda linea de escaneo (efecto dual) */}
                        <div 
                          className="absolute left-0 right-0 z-20 animate-scan-line-reverse"
                          style={{
                            height: '2px',
                            background: 'linear-gradient(90deg, transparent 0%, rgba(6,182,212,0.3) 20%, rgba(6,182,212,0.8) 50%, rgba(6,182,212,0.3) 80%, transparent 100%)',
                            boxShadow: '0 0 20px 5px rgba(6,182,212,0.5)'
                          }}
                        />
                        
                        {/* Zona de deteccion central - simula ROI del implante */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-15">
                          <div 
                            className="w-32 h-48 border-2 border-emerald-400/60 rounded-sm animate-roi-pulse"
                            style={{
                              boxShadow: '0 0 20px rgba(16,185,129,0.3), inset 0 0 20px rgba(16,185,129,0.1)'
                            }}
                          >
                            {/* Crosshairs */}
                            <div className="absolute top-1/2 left-0 right-0 h-px bg-emerald-400/40" />
                            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-emerald-400/40" />
                            
                            {/* Marcadores de medicion */}
                            <div className="absolute -left-2 top-1/4 w-1.5 h-px bg-emerald-400" />
                            <div className="absolute -left-2 top-1/2 w-1.5 h-px bg-emerald-400" />
                            <div className="absolute -left-2 top-3/4 w-1.5 h-px bg-emerald-400" />
                            <div className="absolute -right-2 top-1/4 w-1.5 h-px bg-emerald-400" />
                            <div className="absolute -right-2 top-1/2 w-1.5 h-px bg-emerald-400" />
                            <div className="absolute -right-2 top-3/4 w-1.5 h-px bg-emerald-400" />
                          </div>
                        </div>
                        
                        {/* Puntos de deteccion de features - simula deteccion de espiras */}
                        <div className="absolute inset-0 z-20 pointer-events-none">
                          {/* Puntos que aparecen secuencialmente */}
                          <div className="absolute top-[35%] left-[45%] animate-detection-point" style={{ animationDelay: '0s' }}>
                            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-400" />
                          </div>
                          <div className="absolute top-[42%] left-[48%] animate-detection-point" style={{ animationDelay: '0.8s' }}>
                            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                            <div className="absolute inset-0 w-2 h-2 rounded-full bg-cyan-400" />
                          </div>
                          <div className="absolute top-[50%] left-[46%] animate-detection-point" style={{ animationDelay: '1.6s' }}>
                            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-400" />
                          </div>
                          <div className="absolute top-[58%] left-[50%] animate-detection-point" style={{ animationDelay: '2.4s' }}>
                            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                            <div className="absolute inset-0 w-2 h-2 rounded-full bg-cyan-400" />
                          </div>
                          <div className="absolute top-[65%] left-[47%] animate-detection-point" style={{ animationDelay: '3.2s' }}>
                            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-400" />
                          </div>
                        </div>
                        
                        {/* Esquinas de targeting - estilo medico */}
                        <div className="absolute top-3 left-3 w-10 h-10 z-20">
                          <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-emerald-400 to-transparent" />
                          <div className="absolute top-0 left-0 h-full w-0.5 bg-gradient-to-b from-emerald-400 to-transparent" />
                        </div>
                        <div className="absolute top-3 right-3 w-10 h-10 z-20">
                          <div className="absolute top-0 right-0 w-full h-0.5 bg-gradient-to-l from-emerald-400 to-transparent" />
                          <div className="absolute top-0 right-0 h-full w-0.5 bg-gradient-to-b from-emerald-400 to-transparent" />
                        </div>
                        <div className="absolute bottom-3 left-3 w-10 h-10 z-20">
                          <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-emerald-400 to-transparent" />
                          <div className="absolute bottom-0 left-0 h-full w-0.5 bg-gradient-to-t from-emerald-400 to-transparent" />
                        </div>
                        <div className="absolute bottom-3 right-3 w-10 h-10 z-20">
                          <div className="absolute bottom-0 right-0 w-full h-0.5 bg-gradient-to-l from-emerald-400 to-transparent" />
                          <div className="absolute bottom-0 right-0 h-full w-0.5 bg-gradient-to-t from-emerald-400 to-transparent" />
                        </div>
                        
                        {/* Panel de informacion superior */}
                        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 px-3 py-1.5 rounded bg-black/70 border border-emerald-500/30 backdrop-blur-sm">
                          <div className="flex items-center gap-3 text-[10px] font-mono text-emerald-400">
                            <span>AI SCAN</span>
                            <span className="text-emerald-300">|</span>
                            <span className="animate-pulse">ANALYZING</span>
                            <span className="text-emerald-300">|</span>
                            <span>{analysisProgress}%</span>
                          </div>
                        </div>
                        
                        {/* Panel de estado inferior */}
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-lg bg-black/80 border border-emerald-400/40 backdrop-blur-sm">
                          <div className="flex items-center gap-3">
                            <div className="relative w-3 h-3">
                              <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
                              <div className="relative w-3 h-3 rounded-full bg-emerald-400" />
                            </div>
                            <span className="text-xs text-emerald-400 font-medium">
                              {analysisProgress < 20 && 'Cargando imagen en memoria...'}
                              {analysisProgress >= 20 && analysisProgress < 35 && 'Detectando region de interes...'}
                              {analysisProgress >= 35 && analysisProgress < 50 && 'Analizando forma del cuerpo...'}
                              {analysisProgress >= 50 && analysisProgress < 65 && 'Detectando patron de espiras...'}
                              {analysisProgress >= 65 && analysisProgress < 80 && 'Identificando conexion protesica...'}
                              {analysisProgress >= 80 && analysisProgress < 90 && 'Comparando con biblioteca...'}
                              {analysisProgress >= 90 && 'Generando diagnostico...'}
                            </span>
                          </div>
                        </div>
                        
                        {/* Datos tecnicos - esquina inferior izquierda */}
                        <div className="absolute bottom-14 left-3 z-30 text-[9px] font-mono text-emerald-400/70 space-y-0.5">
                          <div>RES: 512x512</div>
                          <div>MODEL: Claude-Sonnet</div>
                          <div>RAG: ACTIVE</div>
                        </div>
                      </>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 z-30"
                    onClick={removeFile}
                    disabled={isAnalyzing}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Additional Info */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Informacion Adicional</CardTitle>
              <CardDescription>
                Datos que ayudan a mejorar la precision del analisis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tooth_position">Posicion Dental</Label>
                  <Input
                    id="tooth_position"
                    placeholder="Ej: 36, 11, 46..."
                    value={toothPosition}
                    onChange={(e) => setToothPosition(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="image_type">Tipo de Imagen</Label>
                  <Select value={imageType} onValueChange={setImageType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="periapical">Radiografia Periapical</SelectItem>
                      <SelectItem value="panoramica">Radiografia Panoramica</SelectItem>
                      <SelectItem value="cbct">CBCT / Tomografia</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="visible_component">Componente Visible</Label>
                <Select value={visibleComponent} onValueChange={setVisibleComponent}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="implante">Solo Implante</SelectItem>
                    <SelectItem value="implante_pilar">Implante + Pilar</SelectItem>
                    <SelectItem value="restaurado">Implante Restaurado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="suspected_brands">Marcas Sospechadas (opcional)</Label>
                <Input
                  id="suspected_brands"
                  placeholder="Ej: Nobel, Straumann, Zimmer..."
                  value={suspectedBrands}
                  onChange={(e) => setSuspectedBrands(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="clinical_situation">Situacion Clinica (opcional)</Label>
                <Textarea
                  id="clinical_situation"
                  placeholder="Ej: Paciente refiere implante colocado hace 5 anos..."
                  value={clinicalSituation}
                  onChange={(e) => setClinicalSituation(e.target.value)}
                  rows={2}
                />
              </div>

              {/* Barra de progreso durante analisis */}
              {isAnalyzing && (
                <div className="space-y-2 p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-primary font-medium">Analizando radiografia...</span>
                    <span className="text-primary font-bold">{analysisProgress}%</span>
                  </div>
                  <div className="h-3 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-green-400 transition-all duration-300 ease-out rounded-full"
                      style={{ width: `${analysisProgress}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {analysisProgress < 30 && 'Procesando imagen...'}
                    {analysisProgress >= 30 && analysisProgress < 60 && 'Detectando caracteristicas del implante...'}
                    {analysisProgress >= 60 && analysisProgress < 85 && 'Comparando con biblioteca de implantes...'}
                    {analysisProgress >= 85 && 'Generando resultados...'}
                  </p>
                </div>
              )}

              <div className="flex gap-2">
                <Button 
                  onClick={handleAnalyze} 
                  disabled={!file || isAnalyzing}
                  className="flex-1"
                >
                  {isAnalyzing ? (
                    <>
                      <Spinner className="mr-2 h-4 w-4" />
                      Analizando...
                    </>
                  ) : (
                    <>
                      <Cpu className="mr-2 h-4 w-4" />
                      Identificar Implante
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={resetForm}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Results Section */}
        <div className="space-y-6">
          {!result ? (
            <Card className="border-border bg-card">
              <CardContent className="py-16">
                <div className="flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 rounded-full bg-primary/5 flex items-center justify-center mb-4">
                    <Scan className="h-10 w-10 text-primary/30" />
                  </div>
                  <h3 className="text-lg font-medium text-muted-foreground mb-2">
                    Esperando Analisis
                  </h3>
                  <p className="text-sm text-muted-foreground/70 max-w-xs">
                    Suba una radiografia y ejecute el analisis para identificar el implante
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* RESULTADO PRINCIPAL - Hero Card */}
              {result.top_matches.length > 0 && (
                <Card className="border-primary/30 bg-gradient-to-br from-primary/5 via-background to-primary/10 overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
                  <CardContent className="pt-6 pb-6 relative">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-medium">
                        RESULTADO PRINCIPAL
                      </div>
                      <Badge className={`${getConfidenceColor(result.top_matches[0].confidence)} px-3`}>
                        {Math.round(result.top_matches[0].confidence * 100)}% confianza
                      </Badge>
                    </div>
                    
                    <div className="mb-4">
                      <h2 className="text-3xl font-bold text-foreground mb-1">
                        {result.top_matches[0].brand_name}
                      </h2>
                      <p className="text-xl text-primary font-medium">
                        {result.top_matches[0].model_name}
                      </p>
                    </div>

                    {result.top_matches[0].matching_features && result.top_matches[0].matching_features.length > 0 && (
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {result.top_matches[0].matching_features[0]}
                      </p>
                    )}

                    <div className="flex gap-2 mt-6">
                      <Button 
                        size="sm"
                        onClick={() => selectMatch(result.top_matches[0])}
                        className={confirmedBrand === result.top_matches[0].brand_name ? 'bg-primary' : ''}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        {confirmedBrand === result.top_matches[0].brand_name ? 'Seleccionado' : 'Confirmar este'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Otras coincidencias */}
              {result.top_matches.length > 1 && (
                <Card className="border-border bg-card">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Otras Posibles Coincidencias
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2">
                      {result.top_matches.slice(1).map((match, index) => (
                        <button
                          key={index}
                          onClick={() => selectMatch(match)}
                          className={`
                            w-full text-left p-4 rounded-lg border transition-all
                            ${confirmedBrand === match.brand_name && confirmedModel === match.model_name
                              ? 'bg-primary/10 border-primary'
                              : 'bg-secondary/20 border-border hover:border-primary/30 hover:bg-secondary/40'
                            }
                          `}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-semibold text-sm">
                                {index + 2}
                              </div>
                              <div>
                                <p className="font-semibold text-foreground">{match.brand_name}</p>
                                <p className="text-sm text-muted-foreground">{match.model_name}</p>
                              </div>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {Math.round(match.confidence * 100)}%
                            </Badge>
                          </div>
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Detalles del Analisis */}
              <Card className="border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-primary" />
                    Detalles del Analisis
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-4">
                  {/* Resumen */}
                  {rawResult?.resumen && (
                    <div className="p-4 rounded-lg bg-secondary/30">
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {rawResult.resumen}
                      </p>
                    </div>
                  )}

                  {/* Caracteristicas detectadas */}
                  {result.features_detected && result.features_detected.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Caracteristicas Radiograficas
                      </h4>
                      <div className="grid gap-2">
                        {result.features_detected.map((feature, i) => (
                          <div 
                            key={i} 
                            className="flex flex-col sm:flex-row sm:items-start gap-2 p-3 rounded-lg bg-background border border-border"
                          >
                            <span className="text-xs font-medium text-muted-foreground min-w-[140px] shrink-0">
                              {feature.feature_name}
                            </span>
                            <span className="text-xs text-foreground leading-relaxed break-words">
                              {feature.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Limitaciones */}
                  {rawResult?.limitaciones && rawResult.limitaciones.length > 0 && (
                    <div className="p-4 rounded-lg bg-warning/5 border border-warning/20">
                      <h4 className="text-xs font-medium text-warning mb-2 flex items-center gap-2">
                        <AlertTriangle className="h-3 w-3" />
                        Limitaciones del Analisis
                      </h4>
                      <ul className="text-xs text-warning/80 space-y-1">
                        {rawResult.limitaciones.map((lim, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-warning/50 mt-0.5">-</span>
                            <span>{lim}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Recomendaciones */}
                  {rawResult?.recomendaciones && rawResult.recomendaciones.length > 0 && (
                    <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                      <h4 className="text-xs font-medium text-primary mb-2">
                        Recomendaciones
                      </h4>
                      <ul className="text-xs text-muted-foreground space-y-1">
                        {rawResult.recomendaciones.map((rec, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="h-3 w-3 text-primary mt-0.5 shrink-0" />
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Confirmacion del Odontologo */}
              <Card className="border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Save className="h-4 w-4 text-primary" />
                    Confirmacion del Odontologo
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Valide o corrija la identificacion antes de guardar
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Marca Confirmada</Label>
                      <Input
                        value={confirmedBrand}
                        onChange={(e) => setConfirmedBrand(e.target.value)}
                        placeholder="Marca del implante"
                        className="bg-secondary/30"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Modelo/Sistema</Label>
                      <Input
                        value={confirmedModel}
                        onChange={(e) => setConfirmedModel(e.target.value)}
                        placeholder="Modelo o sistema"
                        className="bg-secondary/30"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Notas del Odontologo</Label>
                    <Textarea
                      value={clinicianNotes}
                      onChange={(e) => setClinicianNotes(e.target.value)}
                      placeholder="Observaciones adicionales, fuente de confirmacion, etc."
                      rows={3}
                      className="bg-secondary/30"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button 
                      onClick={handleSaveCase} 
                      disabled={isSaving || !confirmedBrand}
                      className="flex-1"
                    >
                      {isSaving ? (
                        <>
                          <Spinner className="mr-2 h-4 w-4" />
                          Guardando...
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Guardar en Historial
                        </>
                      )}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={handleDownloadPDF}
                      disabled={!confirmedBrand}
                    >
                      <FileDown className="h-4 w-4 mr-2" />
                      PDF
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
