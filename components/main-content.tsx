import { Card } from "@/components/ui/card"

export function MainContent() {
  const newsItems = [
    {
      title: "Fundos para passaportes",
      description:
        "Aqui você pode ver todos os fundos disponíveis para criar passaportes. Escolha o número de fundos que você gosta e use-o ao criar imagens.",
      image: "/passport-backgrounds.jpg",
    },
    {
      title: "Antecedentes para Cartões de Identidade, Carteiras de Habilitação e Autorizações de Residência",
      description: "Contexto nº 1\nContexto nº 2\nContexto nº 3",
      image: "/id-card-backgrounds.jpg",
    },
    {
      title: "Como obter comprovante de endereço falso sem faturas",
      description:
        "Precisa de um comprovante de endereço para uma finalidade específica, mas não possui nenhuma conta ou documento of",
      image: "/proof-of-address.png",
    },
    {
      title: "Como criar um documento no Verif Tools?",
      description:
        "Então, este é um guia rápido que lhe dirá como usar nosso serviço. Primeiro, vamos ver como nosso serviço pode ser útil.",
      image: "/document-creation-tutorial.jpg",
    },
    {
      title: "Como recarregar o saldo no Verif Tools",
      description:
        "Passo 1: Primeiro, para recarregar seu saldo, você precisa se registrar ou fazer login em nosso site. É muito fácil – basta fazer login e inserir sua senha!",
      image: "/payment-balance-recharge.jpg",
    },
    {
      title: "Como fazer assinatura?",
      description:
        "Passo 1: Primeiro de tudo, você precisa desenhar uma assinatura no papel. IMPORTANTE: a folha deve ser branca, e a assinatura deve ser criada em caneta preta.",
      image: "/signature-creation.jpg",
    },
    {
      title: "Como imprimir e fazer selfie?",
      description:
        "Um pequeno tutorial sobre como imprimir um documento e criar uma selfie com um documento usando nosso serviço.",
      image: "/document-selfie-tutorial.jpg",
    },
    {
      title: "Algo deu errado! Como posso resolver este problema?",
      description:
        "Como faço para obter uma foto sem marca d'água? Como usar o site, você pode descobrir neste artigo.",
      image: "/troubleshooting-guide.jpg",
    },
    {
      title: "Como remover os vestígios do Photoshop e limpar os metadados?",
      description:
        "Para limpar o EXIF na sua foto gerada em nosso site, oferecemos uma recomendação da nossa equipe. Isso requer o Facebook.",
      image: "/exif-metadata-removal.jpg",
    },
    {
      title: "Como ganhar dinheiro com o Verif Tools? Guia do programa de referência.",
      description:
        "Lançamos um sistema de indicação muito aguardado. Agora você não só pode usar nosso serviço para criar imagens de alta qualidade, como também pode ganhar dinheiro",
      image: "/referral-program-money.jpg",
    },
    {
      title: "Documentos de identificação falsos OnlyFake ignoram a verificação KYC",
      description:
        'Supostamente, um site chamado "OnlyFake" e "VerifTools" está supostamente produzindo identidades falsas com aparência altamente autêntica',
      image: "/kyc-verification-bypass.jpg",
    },
    {
      title: "OnlyFake",
      description:
        'Como acessar o site? Como experimentar? Um desenvolvimento notável surgiu em um site que está utilizando "redes neurais" para fabricar identidades digitais falsas',
      image: "/onlyfake-neural-networks.jpg",
    },
    {
      title: "Como gerar passaporte falso de qualquer país. Verif Tools é uma revolução no cenário KYC",
      description:
        "Em nosso mundo cada vez mais digitalizado, os avanços tecnológicos têm inegavelmente melhorado muitos aspectos de nossas vidas diárias.",
      image: "/passport-generator-revolution.jpg",
    },
    {
      title: "Gerador de carteira de motorista dos EUA. Como criar carteira de motorista falsa.",
      description:
        "No mundo digital de hoje, onde a identificação e a verificação de identidade online estão se tornando cada vez mais vitais",
      image: "/usa-drivers-license-generator.jpg",
    },
    {
      title: "Gerador de passaporte dos EUA. Passaporte falso dos EUA online",
      description:
        "Na era atual, em que a tecnologia desempenha um papel fundamental em nossas vidas diárias, surgiu uma nova e significativa ameaça à segurança",
      image: "/usa-passport-generator.jpg",
    },
    {
      title: "IDGod ID falso",
      description:
        "Com o surgimento do Verif Tools, criar documentos de alta qualidade se tornou ainda mais fácil. Rápido, confiável, eficiente",
      image: "/idgod-fake-id.jpg",
    },
    {
      title: "Como criar uma boa identidade falsa. Serviço de criação de documentos na era digital",
      description:
        "O Verif Tools é um serviço online revolucionário que oferece recursos avançados para gerar imagens de alta qualidade de diversos documentos",
      image: "/placeholder.svg?height=200&width=300",
    },
    {
      title: "Gerador de carteira de motorista - crie dl falso online - Verif Tools",
      description:
        "Em uma era de constante inovação digital, o mundo digital frequentemente oferece soluções para desafios da vida real",
      image: "/placeholder.svg?height=200&width=300",
    },
    {
      title: "Geração de documentos em massa usando Excel",
      description:
        "Temos o prazer de apresentar uma nova maneira de gerar documentos em massa usando o Excel. Esta é uma maneira fácil de usar nossa API",
      image: "/placeholder.svg?height=200&width=300",
    },
  ]

  const faqItems = [
    "Como criar um documento no Verif Tools?",
    "Problemas típicos na geração de imagens",
    "Como recarregar o saldo da Verif Tools?",
    "Como criar uma assinatura?",
    "Como remover os vestígios do Photoshop das fotografias?",
    "Guia do programa de referência",
    "Como imprimir um documento e tirar uma selfie?",
    "Verif Tools API",
    "Outra questão? Escreva para o apoio!",
  ]

  return (
    <main className="flex-1 p-8 bg-white">
      <section className="mb-12">
        <h2 className="mb-4 text-2xl font-bold text-brand-orange">O que é a Verif Tools?</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          Verif Tools é um serviço para criar fotografias de alta qualidade de documentos de identificação.
        </p>
        <p className="text-gray-700 leading-relaxed mb-4">
          Pode criar passaportes, cartões de identificação, cartas de condução, facturas e extractos bancários de
          diferentes países em apenas 2 minutos.
        </p>
        <p className="text-gray-700 leading-relaxed text-sm italic">
          A utilização legal do serviço é da responsabilidade do utilizador. Ao utilizar o serviço, o utilizador deve
          ter conhecimento das leis locais, estatais e federais da sua jurisdição e assumir a responsabilidade exclusiva
          pelas suas acções.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="mb-4 text-2xl font-bold text-gray-900">Contactar-nos</h2>
        <p className="text-gray-700 mb-4">
          Precisa de ajuda? Escreva para{" "}
          <a href="#" className="text-brand-orange hover:underline">
            apoio
          </a>
          . Junte-se a nós{" "}
          <a href="#" className="text-brand-orange hover:underline">
            Canal Telegram
          </a>
          . Há sempre as últimas informações e notícias. Para além disso, realizamos frequentemente sorteios!
          Subscrever!
        </p>
      </section>

      <section className="mb-12">
        <h2 className="mb-4 text-2xl font-bold text-gray-900">F.A.Q.</h2>
        <ul className="space-y-2">
          {faqItems.map((item, index) => (
            <li key={index} className="flex items-start gap-2">
              <span className="text-brand-orange">•</span>
              <a href="#" className="text-brand-orange hover:underline">
                {item}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-12">
        <h2 className="mb-6 text-2xl font-bold text-brand-orange">As nossas notícias</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {newsItems.map((item, index) => (
            <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
              <img src={item.image || "/placeholder.svg"} alt={item.title} className="w-full h-48 object-cover" />
              <div className="p-4">
                <h3 className="mb-2 font-semibold text-gray-900 line-clamp-2">{item.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-3">{item.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t border-gray-200 pt-6 text-center text-sm text-gray-500">
        Verif Tools © 2020 - 2025
      </footer>
    </main>
  )
}
