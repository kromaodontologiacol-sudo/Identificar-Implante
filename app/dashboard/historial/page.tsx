'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { 
  History, 
  Search, 
  Calendar,
  CheckCircle,
  XCircle,
  Eye,
  Filter
} from 'lucide-react'
import { type ImplantIdentificationCase } from '@/lib/types/database'

export default function HistorialPage() {
  const [cases, setCases] = useState<ImplantIdentificationCase[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterConfirmed, setFilterConfirmed] = useState<'all' | 'confirmed' | 'pending'>('all')
  const [selectedCase, setSelectedCase] = useState<ImplantIdentificationCase | null>(null)

  useEffect(() => {
    fetchCases()
  }, [])

  const fetchCases = async () => {
    try {
      const response = await fetch('/api/implant-cases')
      if (response.ok) {
        const data = await response.json()
        setCases(data.cases || [])
      }
    } catch (error) {
      console.error('Error fetching cases:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredCases = cases.filter(c => {
    const matchesSearch = 
      c.clinician_confirmed_brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.clinician_confirmed_model?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.tooth_position?.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesFilter = 
      filterConfirmed === 'all' ||
      (filterConfirmed === 'confirmed' && c.clinician_confirmed_brand) ||
      (filterConfirmed === 'pending' && !c.clinician_confirmed_brand)

    return matchesSearch && matchesFilter
  })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="p-4 lg:p-6 lg:ml-0 mt-14 lg:mt-0">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <History className="h-6 w-6 text-primary" />
          Historial de Identificaciones
        </h1>
        <p className="text-muted-foreground mt-1">
          Todas tus identificaciones de implantes anteriores
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por marca, modelo o posicion..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterConfirmed === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterConfirmed('all')}
              >
                Todos
              </Button>
              <Button
                variant={filterConfirmed === 'confirmed' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterConfirmed('confirmed')}
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Confirmados
              </Button>
              <Button
                variant={filterConfirmed === 'pending' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterConfirmed('pending')}
              >
                <Filter className="h-4 w-4 mr-1" />
                Pendientes
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cases List */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <Skeleton className="h-40 w-full mb-4" />
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredCases.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <History className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No hay identificaciones</h3>
            <p className="text-muted-foreground">
              {searchQuery || filterConfirmed !== 'all' 
                ? 'No se encontraron resultados con los filtros aplicados'
                : 'Comienza identificando tu primer implante'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredCases.map((c) => (
            <Card 
              key={c.id} 
              className="cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => setSelectedCase(c)}
            >
              <CardContent className="pt-6">
                <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black mb-4">
                  {c.radiograph_url && (
                    <Image
                      src={c.radiograph_url}
                      alt="Radiografia"
                      fill
                      className="object-contain"
                    />
                  )}
                </div>
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {c.clinician_confirmed_brand || 'Sin confirmar'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {c.clinician_confirmed_model || 'Modelo no especificado'}
                      </p>
                    </div>
                    {c.clinician_confirmed_brand ? (
                      <Badge className="bg-success/20 text-success border-success/30">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Confirmado
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        <XCircle className="h-3 w-3 mr-1" />
                        Pendiente
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    {c.tooth_position && (
                      <span>Posicion: {c.tooth_position}</span>
                    )}
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(c.created_at)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selectedCase} onOpenChange={() => setSelectedCase(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Detalle de Identificacion
            </DialogTitle>
            <DialogDescription>
              {selectedCase && formatDate(selectedCase.created_at)}
            </DialogDescription>
          </DialogHeader>
          
          {selectedCase && (
            <div className="space-y-6">
              {/* Image */}
              <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
                {selectedCase.radiograph_url && (
                  <Image
                    src={selectedCase.radiograph_url}
                    alt="Radiografia"
                    fill
                    className="object-contain"
                  />
                )}
              </div>

              {/* Confirmed Info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Marca Confirmada</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-semibold">
                      {selectedCase.clinician_confirmed_brand || 'Sin confirmar'}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Modelo/Sistema</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-semibold">
                      {selectedCase.clinician_confirmed_model || 'Sin especificar'}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* AI Results */}
              {selectedCase.ai_result && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Resultados de IA</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {selectedCase.ai_result.top_matches?.slice(0, 3).map((match, i) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded bg-secondary/30">
                          <span className="text-sm">
                            {match.brand_name} - {match.model_name}
                          </span>
                          <Badge variant="outline">
                            {Math.round(match.confidence * 100)}%
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Clinician Notes */}
              {selectedCase.clinician_notes && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Notas del Odontologo</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {selectedCase.clinician_notes}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
