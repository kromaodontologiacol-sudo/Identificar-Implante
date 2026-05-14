'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { 
  FileImage, 
  Brain, 
  Stethoscope, 
  AlertTriangle, 
  CheckCircle2, 
  Plus, 
  Trash2,
  Save,
  User,
  Phone,
  Calendar,
  Target
} from 'lucide-react'
import { toast } from 'sonner'
import { type CasoRadiografico, type Hallazgo, TIPO_ESTUDIO_LABELS } from '@/lib/types/database'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import Image from 'next/image'

interface CaseDetailDialogProps {
  caso: CasoRadiografico | null
  onClose: () => void
  onUpdate: () => void
}

export function CaseDetailDialog({ caso, onClose, onUpdate }: CaseDetailDialogProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [correctionData, setCorrectionData] = useState({
    diagnostico_corregido: '',
    notas_correccion: '',
    hallazgos_agregados: [] as Hallazgo[],
    hallazgos_eliminados: [] as string[],
  })
  const [newHallazgo, setNewHallazgo] = useState({
    ubicacion: '',
    descripcion: '',
    severidad: 'leve' as 'leve' | 'moderado' | 'severo',
    tipo: '',
  })

  if (!caso) return null

  const lecturaIA = caso.lectura_ia
  const hasCorrection = !!caso.correccion_odontologo

  const getUrgencyColor = (urgency?: string) => {
    switch (urgency) {
      case 'urgente': return 'text-red-400 bg-red-500/20 border-red-500/30'
      case 'alto': return 'text-orange-400 bg-orange-500/20 border-orange-500/30'
      case 'medio': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30'
      case 'bajo': return 'text-green-400 bg-green-500/20 border-green-500/30'
      default: return ''
    }
  }

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'severo': return <Badge variant="destructive">Severo</Badge>
      case 'moderado': return <Badge className="bg-yellow-500/20 text-yellow-400">Moderado</Badge>
      case 'leve': return <Badge className="bg-green-500/20 text-green-400">Leve</Badge>
      default: return null
    }
  }

  const addHallazgo = () => {
    if (!newHallazgo.ubicacion || !newHallazgo.descripcion) {
      toast.error('Complete ubicación y descripción del hallazgo')
      return
    }
    setCorrectionData(prev => ({
      ...prev,
      hallazgos_agregados: [...prev.hallazgos_agregados, { ...newHallazgo }]
    }))
    setNewHallazgo({ ubicacion: '', descripcion: '', severidad: 'leve', tipo: '' })
  }

  const removeAddedHallazgo = (index: number) => {
    setCorrectionData(prev => ({
      ...prev,
      hallazgos_agregados: prev.hallazgos_agregados.filter((_, i) => i !== index)
    }))
  }

  const toggleHallazgoElimination = (descripcion: string) => {
    setCorrectionData(prev => ({
      ...prev,
      hallazgos_eliminados: prev.hallazgos_eliminados.includes(descripcion)
        ? prev.hallazgos_eliminados.filter(d => d !== descripcion)
        : [...prev.hallazgos_eliminados, descripcion]
    }))
  }

  const handleSaveCorrection = async () => {
    setIsSaving(true)
    try {
      const response = await fetch(`/api/cases/${caso.id}/correction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...correctionData,
          hallazgos_corregidos: lecturaIA?.hallazgos.filter(
            h => !correctionData.hallazgos_eliminados.includes(h.descripcion)
          ) || [],
        }),
      })

      if (!response.ok) throw new Error('Error al guardar corrección')
      
      toast.success('Corrección guardada exitosamente')
      onUpdate()
      onClose()
    } catch (error) {
      toast.error('Error al guardar la corrección')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={!!caso} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileImage className="h-5 w-5 text-primary" />
            {TIPO_ESTUDIO_LABELS[caso.tipo_estudio]}
          </DialogTitle>
          <DialogDescription>
            {format(new Date(caso.created_at), "d 'de' MMMM, yyyy 'a las' HH:mm", { locale: es })}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <Tabs defaultValue="imagen" className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="imagen" className="flex items-center gap-2">
                <FileImage className="h-4 w-4" />
                <span className="hidden sm:inline">Imagen</span>
              </TabsTrigger>
              <TabsTrigger value="analisis" className="flex items-center gap-2">
                <Brain className="h-4 w-4" />
                <span className="hidden sm:inline">Análisis IA</span>
              </TabsTrigger>
              <TabsTrigger value="correccion" className="flex items-center gap-2">
                <Stethoscope className="h-4 w-4" />
                <span className="hidden sm:inline">Corrección</span>
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1 mt-4">
              <TabsContent value="imagen" className="mt-0 space-y-4">
                <div className="grid gap-4 lg:grid-cols-3">
                  <div className="lg:col-span-2">
                    <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-black border border-border">
                      <Image
                        src={caso.imagen_url}
                        alt="Radiografía"
                        fill
                        className="object-contain"
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <Card className="bg-secondary/30">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Datos del Paciente</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        {caso.nombre_paciente && (
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span>{caso.nombre_paciente}</span>
                          </div>
                        )}
                        {caso.edad && (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>{caso.edad} años</span>
                          </div>
                        )}
                        {caso.telefono && (
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span>{caso.telefono}</span>
                          </div>
                        )}
                        {!caso.nombre_paciente && !caso.edad && !caso.telefono && (
                          <p className="text-muted-foreground">Sin datos del paciente</p>
                        )}
                      </CardContent>
                    </Card>
                    
                    {caso.motivo_consulta && (
                      <Card className="bg-secondary/30">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm">Motivo de Consulta</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground">{caso.motivo_consulta}</p>
                        </CardContent>
                      </Card>
                    )}
                    
                    {caso.observaciones_clinicas && (
                      <Card className="bg-secondary/30">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm">Observaciones Clínicas</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground">{caso.observaciones_clinicas}</p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="analisis" className="mt-0 space-y-4">
                {lecturaIA ? (
                  <>
                    {/* Urgency and Diagnosis */}
                    <div className="flex items-start justify-between gap-4 p-4 rounded-lg bg-secondary/30 border border-border">
                      <div className="flex-1">
                        <h4 className="font-medium mb-2">Diagnóstico Presuntivo</h4>
                        <p className="text-sm text-muted-foreground">{lecturaIA.diagnostico_presuntivo}</p>
                      </div>
                      {lecturaIA.nivel_urgencia && (
                        <Badge className={getUrgencyColor(lecturaIA.nivel_urgencia)}>
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          {lecturaIA.nivel_urgencia.charAt(0).toUpperCase() + lecturaIA.nivel_urgencia.slice(1)}
                        </Badge>
                      )}
                    </div>

                    {/* Findings */}
                    <Card className="bg-secondary/30">
                      <CardHeader>
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Target className="h-4 w-4 text-primary" />
                          Hallazgos Identificados ({lecturaIA.hallazgos.length})
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {lecturaIA.hallazgos.map((hallazgo, index) => (
                          <div 
                            key={index} 
                            className="p-3 rounded-lg bg-background/50 border border-border"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-medium text-sm">{hallazgo.ubicacion}</p>
                                <p className="text-sm text-muted-foreground mt-1">{hallazgo.descripcion}</p>
                              </div>
                              {getSeverityBadge(hallazgo.severidad)}
                            </div>
                            {hallazgo.tipo && (
                              <Badge variant="outline" className="mt-2 text-xs">
                                {hallazgo.tipo}
                              </Badge>
                            )}
                          </div>
                        ))}
                      </CardContent>
                    </Card>

                    {/* Recommendations */}
                    {lecturaIA.recomendaciones && lecturaIA.recomendaciones.length > 0 && (
                      <Card className="bg-secondary/30">
                        <CardHeader>
                          <CardTitle className="text-sm">Recomendaciones</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {lecturaIA.recomendaciones.map((rec, index) => (
                              <li key={index} className="flex items-start gap-2 text-sm">
                                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                                <span className="text-muted-foreground">{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    )}

                    {/* AI Disclaimer */}
                    <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                      <p className="text-xs text-yellow-400">
                        <strong>Nota:</strong> Este análisis es generado por IA y requiere validación del odontólogo.
                        Proceda a la pestaña de Corrección para validar o modificar los hallazgos.
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Brain className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No hay análisis de IA disponible</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="correccion" className="mt-0 space-y-4">
                {hasCorrection ? (
                  <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="h-5 w-5 text-green-400" />
                      <span className="font-medium text-green-400">Caso Validado</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Diagnóstico final: {caso.diagnostico_final || caso.correccion_odontologo?.diagnostico_corregido}
                    </p>
                    {caso.correccion_odontologo?.notas_correccion && (
                      <p className="text-sm text-muted-foreground mt-2">
                        Notas: {caso.correccion_odontologo.notas_correccion}
                      </p>
                    )}
                  </div>
                ) : lecturaIA ? (
                  <>
                    <Card className="bg-secondary/30">
                      <CardHeader>
                        <CardTitle className="text-sm">Panel de Corrección del Odontólogo</CardTitle>
                        <CardDescription>
                          Revise los hallazgos de la IA. Puede eliminar hallazgos incorrectos, agregar nuevos, 
                          y modificar el diagnóstico.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Existing findings with delete option */}
                        <div className="space-y-2">
                          <Label>Hallazgos de la IA (marque para eliminar)</Label>
                          <div className="space-y-2">
                            {lecturaIA.hallazgos.map((hallazgo, index) => (
                              <div 
                                key={index}
                                onClick={() => toggleHallazgoElimination(hallazgo.descripcion)}
                                className={`
                                  p-3 rounded-lg border cursor-pointer transition-colors
                                  ${correctionData.hallazgos_eliminados.includes(hallazgo.descripcion)
                                    ? 'bg-destructive/10 border-destructive/30 opacity-60 line-through'
                                    : 'bg-background/50 border-border hover:border-primary/30'
                                  }
                                `}
                              >
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-sm font-medium">{hallazgo.ubicacion}</p>
                                    <p className="text-xs text-muted-foreground">{hallazgo.descripcion}</p>
                                  </div>
                                  {correctionData.hallazgos_eliminados.includes(hallazgo.descripcion) && (
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <Separator />

                        {/* Add new findings */}
                        <div className="space-y-2">
                          <Label>Agregar Nuevo Hallazgo</Label>
                          <div className="grid gap-2 sm:grid-cols-2">
                            <input
                              placeholder="Ubicación (ej: Molar 36)"
                              className="px-3 py-2 rounded-md bg-background border border-input text-sm"
                              value={newHallazgo.ubicacion}
                              onChange={(e) => setNewHallazgo(prev => ({ ...prev, ubicacion: e.target.value }))}
                            />
                            <select
                              className="px-3 py-2 rounded-md bg-background border border-input text-sm"
                              value={newHallazgo.severidad}
                              onChange={(e) => setNewHallazgo(prev => ({ ...prev, severidad: e.target.value as 'leve' | 'moderado' | 'severo' }))}
                            >
                              <option value="leve">Leve</option>
                              <option value="moderado">Moderado</option>
                              <option value="severo">Severo</option>
                            </select>
                          </div>
                          <Textarea
                            placeholder="Descripción del hallazgo"
                            value={newHallazgo.descripcion}
                            onChange={(e) => setNewHallazgo(prev => ({ ...prev, descripcion: e.target.value }))}
                          />
                          <Button type="button" variant="outline" size="sm" onClick={addHallazgo}>
                            <Plus className="h-4 w-4 mr-1" />
                            Agregar Hallazgo
                          </Button>

                          {/* Added findings list */}
                          {correctionData.hallazgos_agregados.length > 0 && (
                            <div className="space-y-2 mt-2">
                              {correctionData.hallazgos_agregados.map((h, i) => (
                                <div key={i} className="flex items-center justify-between p-2 rounded bg-primary/10 border border-primary/20">
                                  <div>
                                    <p className="text-sm font-medium">{h.ubicacion}</p>
                                    <p className="text-xs text-muted-foreground">{h.descripcion}</p>
                                  </div>
                                  <Button 
                                    type="button" 
                                    variant="ghost" 
                                    size="icon"
                                    onClick={() => removeAddedHallazgo(i)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <Separator />

                        {/* Corrected diagnosis */}
                        <div className="space-y-2">
                          <Label htmlFor="diagnostico_corregido">Diagnóstico Corregido/Final</Label>
                          <Textarea
                            id="diagnostico_corregido"
                            placeholder={lecturaIA.diagnostico_presuntivo}
                            value={correctionData.diagnostico_corregido}
                            onChange={(e) => setCorrectionData(prev => ({ ...prev, diagnostico_corregido: e.target.value }))}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="notas_correccion">Notas de Corrección</Label>
                          <Textarea
                            id="notas_correccion"
                            placeholder="Observaciones adicionales del odontólogo..."
                            value={correctionData.notas_correccion}
                            onChange={(e) => setCorrectionData(prev => ({ ...prev, notas_correccion: e.target.value }))}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    <Button onClick={handleSaveCorrection} disabled={isSaving} className="w-full">
                      {isSaving ? (
                        <>
                          <Spinner className="mr-2 h-4 w-4" />
                          Guardando...
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Guardar Corrección y Validar Caso
                        </>
                      )}
                    </Button>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Stethoscope className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      No hay análisis de IA para corregir. Primero debe existir un análisis.
                    </p>
                  </div>
                )}
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  )
}
