import { Activity } from 'lucide-react'

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 flex h-16 items-center justify-between max-w-7xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
            <Activity className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Lector de Radiografías</h1>
            <p className="text-xs text-muted-foreground">Asistente IA para Diagnóstico Dental</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground px-3 py-1.5 rounded-full bg-secondary border border-border">
            <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
            Sistema Activo
          </span>
        </div>
      </div>
    </header>
  )
}
