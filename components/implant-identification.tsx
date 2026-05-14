'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Upload, 
  X, 
  Search, 
  CheckCircle2, 
  AlertCircle,
  Cpu,
  Save
} from 'lucide-react'
import { toast } from 'sonner'
import { type ImplantAIResult, type ImplantMatch } from '@/lib/types/database'
import Image from 'next/image'

export function ImplantIdentification() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<ImplantAIResult | null>(null)
  const [toothPosition, setToothPosition] = useState('')
  const [marcasSospechadas, setMarcasSospechadas] = useState('')
  const [informacionAdicional, setInformacionAdicional] = useState('')
  const [confirmedBrand, setConfirmedBrand] = useState('')
  const [confirmedModel, setConfirmedModel] = useState('')
  const [clinicianNotes, setClinicianNotes] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0]
    if (selectedFile) {
      setFile(selectedFile)
      setResult(null)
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
  }

  const handleAnalyze = async () => {
    if (!file || !preview) return

    setIsAnalyzing(true)
    try {
      // Extraer base64 y mime type del data URL
      const base64Match = preview.match(/^data:(.+);base64,(.+)$/)
      if (!base64Match) {
        throw new Error('Formato de imagen inválido')
      }
      const imageMimeType = base64Match[1]
      const imageBase64 = base64Match[2]

      // Llamar exclusivamente al endpoint de identificación de implantes
      const response = await fetch('/api/identificar-implante', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          imageMimeType,
          tipoImagen: 'Radiografía periapical',
          zonaImplante: toothPosition || 'No especificado',
          situacionClinica: 'Identificación de implante para tratamiento protésico',
          informacionAdicional: informacionAdicional || 'Ninguna',
          marcasSospechadas: marcasSospechadas || 'No especificadas - analizar sin sesgo',
          componenteVisible: 'Implante completo',
        }),
      })

      if (!response.ok) {
        throw new Error('Error al identificar implante')
      }

      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error || 'Error en el análisis')
      }

      // Parsear el resultado JSON del modelo
      let parsedResult
      try {
        const cleanedResult = data.result.replace(/```json\n?|\n?```/g, '').trim()
        parsedResult = JSON.parse(cleanedResult)
      } catch {
        parsedResult = { resumen: data.result, identificacion: { posibles_marcas: [] } }
      }

      // La API devuelve: parsedResult.identificacion.posibles_marcas[].{ marca, modelo, confianza, justificacion, caracteristicas_coincidentes }
      const posiblesMarcas = parsedResult.identificacion?.posibles_marcas ?? parsedResult.posibles_marcas ?? []

      const convertedResult: ImplantAIResult = {
        confidence_overall: typeof posiblesMarcas[0]?.confianza === 'number'
          ? posiblesMarcas[0].confianza / 100
          : 0.5,
        features_detected: parsedResult.caracteristicas_detectadas
          ? Object.entries(parsedResult.caracteristicas_detectadas)
              .filter(([, value]) => value && value !== '' && value !== 'No visible')
              .map(([key, value]) => ({
                feature_name: key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
                value: String(value),
                confidence: 1,
              }))
          : [],
        top_matches: posiblesMarcas.map((marca: {
          marca: string
          modelo: string
          confianza: number
          justificacion: string
          caracteristicas_coincidentes?: string[]
          caracteristicas_no_coincidentes?: string[]
        }) => ({
          brand_name: marca.marca || 'No determinable',
          model_name: marca.modelo || 'No determinable',
          confidence: typeof marca.confianza === 'number' ? marca.confianza / 100 : 0.5,
          matching_features: marca.caracteristicas_coincidentes ?? (marca.justificacion ? [marca.justificacion] : []),
          differentiating_features: marca.caracteristicas_no_coincidentes ?? [],
        })),
        analysis_notes: parsedResult.resumen ?? parsedResult.observaciones_clinicas?.hallazgos_relevantes?.join(', ') ?? '',
      }

      setResult(convertedResult)
      
      // Pre-fill with top match
      if (convertedResult.top_matches?.length > 0) {
        setConfirmedBrand(convertedResult.top_matches[0].brand_name)
        setConfirmedModel(convertedResult.top_matches[0].model_name)
      }
      
      toast.success('Análisis completado')
    } catch (error) {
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
      
      // Reset
      setFile(null)
      setPreview(null)
      setResult(null)
      setToothPosition('')
      setConfirmedBrand('')
      setConfirmedModel('')
      setClinicianNotes('')
    } catch (error) {
      toast.error('Error al guardar el caso')
    } finally {
      setIsSaving(false)
    }
  }

  const selectMatch = (match: ImplantMatch) => {
    setConfirmedBrand(match.brand_name)
    setConfirmedModel(match.model_name)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Upload Section */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5 text-primary" />
            Identificación de Implante
          </CardTitle>
          <CardDescription>
            Suba una radiografía periapical de implante para identificar marca y modelo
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
              <Upload className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                {isDragActive 
                  ? 'Suelte la imagen aquí...' 
                  : 'Arrastre una radiografía periapical de implante'
                }
              </p>
            </div>
          ) : (
            <div className="relative">
              <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-black">
                <Image
                  src={preview}
                  alt="Radiografía de implante"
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
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="tooth_position">Posición Dental</Label>
            <Input
              id="tooth_position"
              placeholder="Ej: 36, 11, etc."
              value={toothPosition}
              onChange={(e) => setToothPosition(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="marcas_sospechadas">Marcas Sospechadas (opcional)</Label>
            <Input
              id="marcas_sospechadas"
              placeholder="Ej: Straumann, Nobel Biocare..."
              value={marcasSospechadas}
              onChange={(e) => setMarcasSospechadas(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="info_adicional">Información Adicional (opcional)</Label>
            <Textarea
              id="info_adicional"
              placeholder="Año aprox. del implante, país de procedencia, información del paciente..."
              value={informacionAdicional}
              onChange={(e) => setInformacionAdicional(e.target.value)}
              rows={2}
            />
          </div>

          <Button
            onClick={handleAnalyze} 
            disabled={!file || isAnalyzing}
            className="w-full"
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
        </CardContent>
      </Card>

      {/* Results Section */}
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-primary" />
            Resultados de Identificación
          </CardTitle>
          <CardDescription>
            Top 5 coincidencias basadas en características radiográficas
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!result ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Search className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Suba una imagen y ejecute el análisis para ver resultados
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-4">
                {/* Overall confidence */}
                <div className="p-3 rounded-lg bg-secondary/30 border border-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Confianza General</span>
                    <span className="text-sm text-primary">
                      {Math.round(result.confidence_overall * 100)}%
                    </span>
                  </div>
                  <Progress value={result.confidence_overall * 100} className="h-2" />
                </div>

                {/* Resumen del análisis */}
                {result.analysis_notes && (
                  <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <p className="text-xs font-medium text-blue-400 mb-1">Resumen del análisis</p>
                    <p className="text-xs text-muted-foreground">{result.analysis_notes}</p>
                  </div>
                )}

                {/* Detected features */}
                {result.features_detected && result.features_detected.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Características Detectadas</Label>
                    <div className="flex flex-wrap gap-1">
                      {result.features_detected.map((feature, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {feature.feature_name}: {feature.value}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Top matches */}
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Posibles Coincidencias</Label>
                  {result.top_matches.map((match, index) => (
                    <button
                      key={index}
                      onClick={() => selectMatch(match)}
                      className={`
                        w-full text-left p-3 rounded-lg border transition-colors
                        ${confirmedBrand === match.brand_name && confirmedModel === match.model_name
                          ? 'bg-primary/10 border-primary'
                          : 'bg-background/50 border-border hover:border-primary/30'
                        }
                      `}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium text-sm">
                            #{index + 1} {match.brand_name}
                          </p>
                          <p className="text-xs text-muted-foreground">{match.model_name}</p>
                        </div>
                        <Badge 
                          className={
                            match.confidence > 0.7 
                              ? 'bg-green-500/20 text-green-400' 
                              : match.confidence > 0.4 
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-red-500/20 text-red-400'
                          }
                        >
                          {Math.round(match.confidence * 100)}%
                        </Badge>
                      </div>
                      {match.matching_features && match.matching_features.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {match.matching_features.slice(0, 3).map((f, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {f}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                {/* Clinician confirmation */}
                <div className="space-y-3 pt-4 border-t border-border">
                  <Label className="text-sm font-medium">Confirmación del Odontólogo</Label>
                  
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Marca Confirmada</Label>
                      <Input
                        value={confirmedBrand}
                        onChange={(e) => setConfirmedBrand(e.target.value)}
                        placeholder="Marca del implante"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Modelo Confirmado</Label>
                      <Input
                        value={confirmedModel}
                        onChange={(e) => setConfirmedModel(e.target.value)}
                        placeholder="Modelo del implante"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Notas del Odontólogo</Label>
                    <Textarea
                      value={clinicianNotes}
                      onChange={(e) => setClinicianNotes(e.target.value)}
                      placeholder="Observaciones adicionales..."
                      rows={2}
                    />
                  </div>

                  <Button 
                    onClick={handleSaveCase} 
                    disabled={isSaving || !confirmedBrand}
                    className="w-full"
                  >
                    {isSaving ? (
                      <>
                        <Spinner className="mr-2 h-4 w-4" />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Guardar Identificación
                      </>
                    )}
                  </Button>
                </div>

                {/* Disclaimer */}
                <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <p className="text-xs text-yellow-400">
                    <AlertCircle className="h-3 w-3 inline mr-1" />
                    La identificación de implantes requiere confirmación clínica. 
                    Verifique con documentación del paciente cuando esté disponible.
                  </p>
                </div>
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
