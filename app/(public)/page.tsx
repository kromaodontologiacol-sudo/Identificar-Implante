import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Scan, 
  Clock, 
  Shield, 
  Database, 
  FileText, 
  Zap,
  CheckCircle,
  ArrowRight,
  Building2,
  Users
} from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Scan className="w-5 h-5 text-primary" />
            </div>
            <span className="text-lg font-bold">ImplantID</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Caracteristicas
            </Link>
            <Link href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Como Funciona
            </Link>
            <Link href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Precios
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Iniciar Sesion</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/register">Comenzar Gratis</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6">
              Potenciado por IA Claude de Anthropic
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-balance">
              Identifica Implantes Dentales en{' '}
              <span className="text-primary">Segundos</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
              La herramienta de IA mas avanzada para identificar marcas y modelos de implantes 
              dentales a partir de radiografias periapicales. Precisión clinica, resultados instantaneos.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" asChild>
                <Link href="/auth/register">
                  Comenzar Gratis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="#how-it-works">Ver Como Funciona</Link>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Sin tarjeta de credito requerida. 10 identificaciones gratis.
            </p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Todo lo que Necesitas para Identificar Implantes
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Una plataforma completa disenada especificamente para profesionales de la odontologia
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="bg-card border-border/50">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Scan className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Identificacion con IA</h3>
                <p className="text-muted-foreground">
                  Analisis de caracteristicas radiograficas usando Claude para identificar marca, 
                  sistema y modelo del implante.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border/50">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Resultados Instantaneos</h3>
                <p className="text-muted-foreground">
                  Obtén hasta 5 posibles marcas ordenadas por nivel de confianza en menos de 30 segundos.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border/50">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Database className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Biblioteca RAG</h3>
                <p className="text-muted-foreground">
                  Sistema que aprende de casos confirmados para mejorar la precision de futuras identificaciones.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border/50">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Reportes PDF</h3>
                <p className="text-muted-foreground">
                  Genera reportes profesionales con los resultados, caracteristicas detectadas y disclaimer legal.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border/50">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Seguridad HIPAA</h3>
                <p className="text-muted-foreground">
                  Las imagenes se procesan de forma segura y no se almacenan sin tu consentimiento explicito.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border/50">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Historial Completo</h3>
                <p className="text-muted-foreground">
                  Accede a todas tus identificaciones anteriores, filtra por fecha o resultado confirmado.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Como Funciona
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Tres simples pasos para identificar cualquier implante dental
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-lg font-semibold mb-2">Sube la Radiografia</h3>
              <p className="text-muted-foreground">
                Carga una radiografia periapical clara del implante que deseas identificar
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-lg font-semibold mb-2">IA Analiza</h3>
              <p className="text-muted-foreground">
                Nuestra IA examina forma, espiras, conexion y otras caracteristicas radiograficas
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-lg font-semibold mb-2">Recibe Resultados</h3>
              <p className="text-muted-foreground">
                Obtén las 5 marcas mas probables con nivel de confianza y justificacion
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Planes Simples y Transparentes
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Elige el plan que mejor se adapte a tu practica clinica
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="bg-card border-border/50">
              <CardContent className="pt-6">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold mb-2">Gratis</h3>
                  <div className="text-4xl font-bold mb-2">$0</div>
                  <p className="text-muted-foreground">Para probar la plataforma</p>
                </div>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-success" />
                    <span>2 identificaciones</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-success" />
                    <span>Historial basico</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-success" />
                    <span>Soporte por email</span>
                  </li>
                </ul>
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/auth/register">Comenzar Gratis</Link>
                </Button>
              </CardContent>
            </Card>
            <Card className="bg-card border-primary relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge>Mas Popular</Badge>
              </div>
              <CardContent className="pt-6">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold mb-2">PRO</h3>
                  <div className="text-4xl font-bold mb-2">$19<span className="text-lg font-normal">/mes</span></div>
                  <p className="text-muted-foreground">Para profesionales</p>
                </div>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-success" />
                    <span>50 identificaciones al mes</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-success" />
                    <span>Historial completo</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-success" />
                    <span>Exportar PDF</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-success" />
                    <span>Soporte prioritario</span>
                  </li>
                </ul>
                <Button className="w-full" asChild>
                  <Link href="/auth/register">Elegir Plan</Link>
                </Button>
              </CardContent>
            </Card>
            <Card className="bg-card border-border/50">
              <CardContent className="pt-6">
                <div className="text-center mb-6">
                  <h3 className="text-lg font-semibold mb-2">Clinica</h3>
                  <div className="text-4xl font-bold mb-2">$49<span className="text-lg font-normal">/mes</span></div>
                  <p className="text-muted-foreground">Para equipos y clinicas</p>
                </div>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-success" />
                    <span>Identificaciones ilimitadas</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-success" />
                    <span>Hasta 5 usuarios</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-success" />
                    <span>API de integracion</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-success" />
                    <span>Soporte 24/7</span>
                  </li>
                </ul>
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/auth/register">Contactar Ventas</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Confiado por Profesionales
            </h2>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Building2 className="w-8 h-8" />
              <span className="text-lg font-semibold">500+ Clinicas</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="w-8 h-8" />
              <span className="text-lg font-semibold">2,000+ Dentistas</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Scan className="w-8 h-8" />
              <span className="text-lg font-semibold">50,000+ Identificaciones</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary/5">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Comienza a Identificar Implantes Hoy
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
            Unete a miles de profesionales que ya usan ImplantID para agilizar su practica clinica
          </p>
          <Button size="lg" asChild>
            <Link href="/auth/register">
              Crear Cuenta Gratis
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Scan className="w-4 h-4 text-primary" />
              </div>
              <span className="font-semibold">ImplantID</span>
            </div>
            <p className="text-sm text-muted-foreground">
              2024 ImplantID. Todos los derechos reservados. Solo para uso profesional.
            </p>
            <div className="flex items-center gap-6">
              <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">
                Privacidad
              </Link>
              <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">
                Terminos
              </Link>
              <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">
                Contacto
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
