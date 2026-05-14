'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { CaseDetailDialog } from '@/components/case-detail-dialog'
import { History, Clock, User, AlertCircle, CheckCircle2, FileWarning } from 'lucide-react'
import { type CasoRadiografico, TIPO_ESTUDIO_LABELS } from '@/lib/types/database'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import Image from 'next/image'

const fetcher = (url: string) => fetch(url).then(res => res.json())

export function CaseList() {
  const { data, error, isLoading, mutate } = useSWR<{ cases: CasoRadiografico[] }>('/api/cases', fetcher)
  const [selectedCase, setSelectedCase] = useState<CasoRadiografico | null>(null)

  const cases = data?.cases || []

  const getUrgencyBadge = (urgency?: string) => {
    switch (urgency) {
      case 'urgente':
        return <Badge variant="destructive">Urgente</Badge>
      case 'alto':
        return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">Alto</Badge>
      case 'medio':
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Medio</Badge>
      case 'bajo':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Bajo</Badge>
      default:
        return null
    }
  }

  const getCorrectionStatus = (caso: CasoRadiografico) => {
    if (caso.correccion_odontologo) {
      return (
        <div className="flex items-center gap-1 text-xs text-green-400">
          <CheckCircle2 className="h-3 w-3" />
          Validado
        </div>
      )
    }
    return (
      <div className="flex items-center gap-1 text-xs text-yellow-400">
        <FileWarning className="h-3 w-3" />
        Pendiente revisión
      </div>
    )
  }

  if (isLoading) {
    return (
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            Historial de Casos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4 p-4 rounded-lg bg-secondary/30">
                <Skeleton className="h-20 w-20 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="border-border bg-card">
        <CardContent className="py-12">
          <div className="flex flex-col items-center gap-4 text-center">
            <AlertCircle className="h-12 w-12 text-destructive" />
            <div>
              <p className="font-medium">Error al cargar los casos</p>
              <p className="text-sm text-muted-foreground">Por favor, intente nuevamente</p>
            </div>
            <Button variant="outline" onClick={() => mutate()}>
              Reintentar
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (cases.length === 0) {
    return (
      <Card className="border-border bg-card">
        <CardContent className="py-12">
          <div className="flex flex-col items-center gap-4 text-center">
            <History className="h-12 w-12 text-muted-foreground" />
            <div>
              <p className="font-medium">No hay casos registrados</p>
              <p className="text-sm text-muted-foreground">
                Suba una radiografía para comenzar el análisis
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            Historial de Casos
          </CardTitle>
          <CardDescription>
            {cases.length} caso{cases.length !== 1 ? 's' : ''} registrado{cases.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-3">
              {cases.map((caso) => (
                <button
                  key={caso.id}
                  onClick={() => setSelectedCase(caso)}
                  className="w-full text-left p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 border border-transparent hover:border-primary/20 transition-colors"
                >
                  <div className="flex gap-4">
                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-black">
                      <Image
                        src={caso.imagen_url}
                        alt="Radiografía"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium text-sm truncate">
                            {TIPO_ESTUDIO_LABELS[caso.tipo_estudio]}
                          </p>
                          {caso.nombre_paciente && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                              <User className="h-3 w-3" />
                              {caso.nombre_paciente}
                              {caso.edad && ` (${caso.edad} años)`}
                            </div>
                          )}
                        </div>
                        {caso.lectura_ia && getUrgencyBadge(caso.lectura_ia.nivel_urgencia)}
                      </div>
                      
                      {caso.lectura_ia && (
                        <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                          {caso.lectura_ia.diagnostico_presuntivo}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(new Date(caso.created_at), { 
                            addSuffix: true, 
                            locale: es 
                          })}
                        </div>
                        {getCorrectionStatus(caso)}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <CaseDetailDialog 
        caso={selectedCase} 
        onClose={() => setSelectedCase(null)}
        onUpdate={() => mutate()}
      />
    </>
  )
}
