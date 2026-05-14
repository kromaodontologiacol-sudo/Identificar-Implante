'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  FileImage, 
  ArrowRight,
  Scan,
  AlertTriangle
} from 'lucide-react'

export default function LecturaRadiograficaPage() {
  return (
    <div className="p-4 lg:p-6 lg:ml-0 mt-14 lg:mt-0">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileImage className="h-6 w-6 text-primary" />
          Lectura Radiografica
        </h1>
        <p className="text-muted-foreground mt-1">
          Analisis general de radiografias dentales (funcion secundaria)
        </p>
      </div>

      {/* Info Banner */}
      <div className="mb-6 p-4 rounded-lg bg-info/10 border border-info/20">
        <p className="text-sm text-info flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>
            Esta seccion es para analisis general de radiografias. 
            Para <strong>identificacion de implantes</strong>, usa la herramienta principal.
          </span>
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <Card className="border-primary bg-primary/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Scan className="h-5 w-5 text-primary" />
                Identificar Implante
              </CardTitle>
              <Badge>Principal</Badge>
            </div>
            <CardDescription>
              Herramienta especializada con IA para identificar marca y modelo de implantes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/dashboard/identificar-implante">
                Ir a Identificacion
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileImage className="h-5 w-5" />
              Lectura General
            </CardTitle>
            <CardDescription>
              Analisis de radiografias panoramicas, periapicales y bitewing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full" disabled>
              Proximamente
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Placeholder */}
      <Card>
        <CardContent className="py-16 text-center">
          <FileImage className="h-20 w-20 text-muted-foreground/20 mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Lectura Radiografica General</h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            Esta funcion estara disponible proximamente. Por ahora, utiliza la herramienta principal 
            de identificacion de implantes que esta optimizada con IA avanzada.
          </p>
          <Button asChild variant="outline">
            <Link href="/dashboard/identificar-implante">
              <Scan className="mr-2 h-4 w-4" />
              Ir a Identificar Implante
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
