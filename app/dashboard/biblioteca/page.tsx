'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  Database, 
  Search, 
  Plus,
  Building2,
  Cylinder,
  CircleDot,
  Info
} from 'lucide-react'
import { toast } from 'sonner'
import { type ImplantBrand } from '@/lib/types/database'

export default function BibliotecaPage() {
  const [brands, setBrands] = useState<ImplantBrand[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [selectedBrand, setSelectedBrand] = useState<ImplantBrand | null>(null)

  // Form state for adding new brand
  const [newBrand, setNewBrand] = useState({
    brand_name: '',
    model_name: '',
    connection_type: '',
    platform: '',
    implant_body_shape: '',
    thread_pattern: '',
    apex_shape: '',
    collar_design: '',
    notes: ''
  })

  useEffect(() => {
    fetchBrands()
  }, [])

  const fetchBrands = async () => {
    try {
      // For now, we'll use mock data since the API might not be set up
      // In production, this would fetch from /api/implant-brands
      const mockBrands: ImplantBrand[] = [
        {
          id: '1',
          brand_name: 'Nobel Biocare',
          model_name: 'Nobel Active',
          connection_type: 'Conica interna',
          platform: '3.5mm, 4.3mm, 5.0mm',
          implant_body_shape: 'Conico agresivo',
          thread_pattern: 'Espiras profundas variables',
          apex_shape: 'Autoroscante',
          collar_design: 'Microroscas cervicales',
          internal_geometry: 'Tri-canal',
          radiographic_features: ['Forma conica distintiva', 'Espiras profundas', 'Apice autoroscante'],
          reference_image_url: null,
          notes: 'Implante premium para hueso blando y extraccion inmediata',
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          brand_name: 'Straumann',
          model_name: 'BLT (Bone Level Tapered)',
          connection_type: 'CrossFit',
          platform: '3.3mm, 4.1mm, 4.8mm',
          implant_body_shape: 'Conico',
          thread_pattern: 'Rosca tipo V',
          apex_shape: 'Autoroscante redondeado',
          collar_design: 'Bone Level festoneado',
          internal_geometry: 'CrossFit conexion',
          radiographic_features: ['Cuerpo conico', 'Conexion CrossFit visible', 'Sin cuello pulido'],
          reference_image_url: null,
          notes: 'Sistema Bone Level con diseno conico para estabilidad primaria',
          created_at: new Date().toISOString()
        },
        {
          id: '3',
          brand_name: 'Zimmer Biomet',
          model_name: 'Tapered Screw-Vent',
          connection_type: 'Hexagono interno',
          platform: '3.7mm, 4.7mm, 5.7mm',
          implant_body_shape: 'Conico',
          thread_pattern: 'Espiras profundas tipo buttress',
          apex_shape: 'Autoroscante',
          collar_design: 'Microroscas MTX',
          internal_geometry: 'Hexagono interno 2.5mm',
          radiographic_features: ['Forma conica', 'Espiras profundas caracteristicas', 'Hexagono interno'],
          reference_image_url: null,
          notes: 'Implante conico con superficie MTX para oseointegración mejorada',
          created_at: new Date().toISOString()
        },
        {
          id: '4',
          brand_name: 'Dentsply Sirona',
          model_name: 'Astra Tech OsseoSpeed EV',
          connection_type: 'Conica 11 grados',
          platform: '3.0mm, 3.6mm, 4.2mm, 4.8mm',
          implant_body_shape: 'Cilindrico-conico',
          thread_pattern: 'Microroscas cervicales + rosca principal',
          apex_shape: 'Redondeado',
          collar_design: 'Microroscas MicroThread',
          internal_geometry: 'Conexion conica One Position',
          radiographic_features: ['Microroscas cervicales distintivas', 'Conexion conica', 'Cuerpo cilindrico-conico'],
          reference_image_url: null,
          notes: 'Sistema con microroscas MicroThread patentadas para preservacion osea marginal',
          created_at: new Date().toISOString()
        },
        {
          id: '5',
          brand_name: 'BioHorizons',
          model_name: 'Tapered Internal',
          connection_type: 'Hexagono interno 3.0mm',
          platform: '3.5mm, 4.0mm, 4.5mm, 5.0mm',
          implant_body_shape: 'Conico',
          thread_pattern: 'Espiras espaciadas',
          apex_shape: 'Autoroscante',
          collar_design: 'Laser-Lok microcanales',
          internal_geometry: 'Hexagono interno',
          radiographic_features: ['Forma conica', 'Cuello con microcanales', 'Hexagono interno'],
          reference_image_url: null,
          notes: 'Tecnologia Laser-Lok para adhesion de tejido conectivo',
          created_at: new Date().toISOString()
        }
      ]
      setBrands(mockBrands)
    } catch (error) {
      console.error('Error fetching brands:', error)
      toast.error('Error al cargar la biblioteca')
    } finally {
      setIsLoading(false)
    }
  }

  const filteredBrands = brands.filter(b =>
    b.brand_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.model_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.connection_type?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAddBrand = async () => {
    // In production, this would POST to /api/implant-brands
    toast.success('Implante agregado a la biblioteca')
    setIsAddDialogOpen(false)
    setNewBrand({
      brand_name: '',
      model_name: '',
      connection_type: '',
      platform: '',
      implant_body_shape: '',
      thread_pattern: '',
      apex_shape: '',
      collar_design: '',
      notes: ''
    })
  }

  // Group brands by manufacturer
  const groupedBrands = filteredBrands.reduce((acc, brand) => {
    if (!acc[brand.brand_name]) {
      acc[brand.brand_name] = []
    }
    acc[brand.brand_name].push(brand)
    return acc
  }, {} as Record<string, ImplantBrand[]>)

  return (
    <div className="p-4 lg:p-6 lg:ml-0 mt-14 lg:mt-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Database className="h-6 w-6 text-primary" />
            Biblioteca de Implantes
          </h1>
          <p className="text-muted-foreground mt-1">
            Base de datos de implantes confirmados para referencia RAG
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Implante
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Agregar Implante a la Biblioteca</DialogTitle>
              <DialogDescription>
                Agrega un nuevo implante confirmado para mejorar futuras identificaciones
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Marca</Label>
                  <Input
                    value={newBrand.brand_name}
                    onChange={(e) => setNewBrand({...newBrand, brand_name: e.target.value})}
                    placeholder="Ej: Nobel Biocare"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Modelo/Sistema</Label>
                  <Input
                    value={newBrand.model_name}
                    onChange={(e) => setNewBrand({...newBrand, model_name: e.target.value})}
                    placeholder="Ej: Nobel Active"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Tipo de Conexion</Label>
                  <Input
                    value={newBrand.connection_type}
                    onChange={(e) => setNewBrand({...newBrand, connection_type: e.target.value})}
                    placeholder="Ej: Conica interna"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Plataformas</Label>
                  <Input
                    value={newBrand.platform}
                    onChange={(e) => setNewBrand({...newBrand, platform: e.target.value})}
                    placeholder="Ej: 3.5mm, 4.3mm, 5.0mm"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Forma del Cuerpo</Label>
                  <Input
                    value={newBrand.implant_body_shape}
                    onChange={(e) => setNewBrand({...newBrand, implant_body_shape: e.target.value})}
                    placeholder="Ej: Conico, Cilindrico"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Patron de Espiras</Label>
                  <Input
                    value={newBrand.thread_pattern}
                    onChange={(e) => setNewBrand({...newBrand, thread_pattern: e.target.value})}
                    placeholder="Ej: Espiras profundas variables"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Forma del Apice</Label>
                  <Input
                    value={newBrand.apex_shape}
                    onChange={(e) => setNewBrand({...newBrand, apex_shape: e.target.value})}
                    placeholder="Ej: Autoroscante"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Diseno del Cuello</Label>
                  <Input
                    value={newBrand.collar_design}
                    onChange={(e) => setNewBrand({...newBrand, collar_design: e.target.value})}
                    placeholder="Ej: Microroscas cervicales"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notas Adicionales</Label>
                <Textarea
                  value={newBrand.notes}
                  onChange={(e) => setNewBrand({...newBrand, notes: e.target.value})}
                  placeholder="Caracteristicas distintivas, indicaciones, etc."
                  rows={3}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleAddBrand} disabled={!newBrand.brand_name || !newBrand.model_name}>
                Agregar Implante
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por marca, modelo o tipo de conexion..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{Object.keys(groupedBrands).length}</p>
                <p className="text-sm text-muted-foreground">Marcas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Cylinder className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{filteredBrands.length}</p>
                <p className="text-sm text-muted-foreground">Modelos</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <CircleDot className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {new Set(filteredBrands.map(b => b.connection_type).filter(Boolean)).size}
                </p>
                <p className="text-sm text-muted-foreground">Tipos de Conexion</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Brands List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <Skeleton className="h-6 w-40 mb-4" />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {[...Array(2)].map((_, j) => (
                    <Skeleton key={j} className="h-32 w-full" />
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : Object.keys(groupedBrands).length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Database className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Biblioteca vacia</h3>
            <p className="text-muted-foreground">
              {searchQuery 
                ? 'No se encontraron resultados'
                : 'Agrega tu primer implante para comenzar'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedBrands).map(([brandName, models]) => (
            <Card key={brandName}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  {brandName}
                </CardTitle>
                <CardDescription>
                  {models.length} modelo{models.length > 1 ? 's' : ''} registrado{models.length > 1 ? 's' : ''}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {models.map((model) => (
                    <Card 
                      key={model.id} 
                      className="cursor-pointer hover:border-primary/50 transition-colors"
                      onClick={() => setSelectedBrand(model)}
                    >
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-3">
                          <h4 className="font-semibold">{model.model_name}</h4>
                          <Button variant="ghost" size="icon" className="h-6 w-6">
                            <Info className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="space-y-2 text-sm">
                          {model.connection_type && (
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">Conexion:</span>
                              <Badge variant="secondary">{model.connection_type}</Badge>
                            </div>
                          )}
                          {model.implant_body_shape && (
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">Forma:</span>
                              <Badge variant="outline">{model.implant_body_shape}</Badge>
                            </div>
                          )}
                        </div>
                        {model.radiographic_features && model.radiographic_features.length > 0 && (
                          <div className="mt-3 pt-3 border-t">
                            <p className="text-xs text-muted-foreground mb-2">Caracteristicas Rx:</p>
                            <div className="flex flex-wrap gap-1">
                              {model.radiographic_features.slice(0, 2).map((f, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {f}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog open={!!selectedBrand} onOpenChange={() => setSelectedBrand(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedBrand?.brand_name} - {selectedBrand?.model_name}
            </DialogTitle>
            <DialogDescription>
              Detalles del implante para referencia
            </DialogDescription>
          </DialogHeader>
          
          {selectedBrand && (
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-4 pr-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="p-3 rounded-lg bg-secondary/30">
                    <p className="text-xs text-muted-foreground mb-1">Tipo de Conexion</p>
                    <p className="font-medium">{selectedBrand.connection_type || 'No especificado'}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary/30">
                    <p className="text-xs text-muted-foreground mb-1">Plataformas</p>
                    <p className="font-medium">{selectedBrand.platform || 'No especificado'}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary/30">
                    <p className="text-xs text-muted-foreground mb-1">Forma del Cuerpo</p>
                    <p className="font-medium">{selectedBrand.implant_body_shape || 'No especificado'}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary/30">
                    <p className="text-xs text-muted-foreground mb-1">Patron de Espiras</p>
                    <p className="font-medium">{selectedBrand.thread_pattern || 'No especificado'}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary/30">
                    <p className="text-xs text-muted-foreground mb-1">Forma del Apice</p>
                    <p className="font-medium">{selectedBrand.apex_shape || 'No especificado'}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary/30">
                    <p className="text-xs text-muted-foreground mb-1">Diseno del Cuello</p>
                    <p className="font-medium">{selectedBrand.collar_design || 'No especificado'}</p>
                  </div>
                </div>

                {selectedBrand.radiographic_features && selectedBrand.radiographic_features.length > 0 && (
                  <div className="p-3 rounded-lg bg-primary/10">
                    <p className="text-xs text-muted-foreground mb-2">Caracteristicas Radiograficas</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedBrand.radiographic_features.map((f, i) => (
                        <Badge key={i} variant="secondary">{f}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {selectedBrand.notes && (
                  <div className="p-3 rounded-lg bg-secondary/30">
                    <p className="text-xs text-muted-foreground mb-1">Notas</p>
                    <p className="text-sm">{selectedBrand.notes}</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
